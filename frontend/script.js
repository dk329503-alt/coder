const taskInfo = {
  generate: {title:"Build something<br><em>brilliant.</em>", subtitle:"Describe what you want to create. Your AI assistant will help turn the idea into understandable code.", button:"Generate code", placeholder:"Example: Create a Python program that manages student marks, calculates the average, and displays the grade…", label:"YOUR INSTRUCTIONS", showCode:false},
  debug: {title:"Find it. Fix it.<br><em>Understand it.</em>", subtitle:"Paste code and describe the issue. Get a suggested correction with an explanation.", button:"Debug my code", placeholder:"Describe the error or what is not working…", label:"WHAT IS THE PROBLEM?", showCode:true},
  explain: {title:"Understand every<br><em>line.</em>", subtitle:"Turn unfamiliar code into clear, beginner-friendly explanations.", button:"Explain code", placeholder:"What would you like to understand about this code?", label:"WHAT SHOULD I FOCUS ON?", showCode:true},
  optimize: {title:"Make your code<br><em>better.</em>", subtitle:"Improve readability and efficiency while keeping the intended behaviour.", button:"Optimize code", placeholder:"Any goals? For example: improve readability or reduce repeated logic.", label:"OPTIMIZATION GOAL", showCode:true},
  practice: {title:"Practise. Improve.<br><em>Repeat.</em>", subtitle:"Create programming exercises matched to your current skill level.", button:"Create practice task", placeholder:"Example: Give me a practice problem about Python lists and loops.", label:"PRACTICE TOPIC", showCode:false}
};
let activeTask = "generate";
let lastAnswer = "";

const $ = (id) => document.getElementById(id);
const navButtons = [...document.querySelectorAll(".nav-item")];

function setTask(task) {
  activeTask = task;
  const info = taskInfo[task];
  navButtons.forEach(button => button.classList.toggle("active", button.dataset.task === task));
  $("pageTitle").innerHTML = info.title;
  $("pageSubtitle").textContent = info.subtitle;
  $("runText").textContent = info.button;
  $("prompt").placeholder = info.placeholder;
  $("promptLabel").textContent = info.label;
  $("code").classList.toggle("hidden", !info.showCode);
  $("difficultyWrap").classList.toggle("hidden", task !== "practice");
  $("loadExample").classList.toggle("hidden", !info.showCode);
  $("responseMeta").textContent = "READY WHEN YOU ARE";
}
navButtons.forEach(button => button.addEventListener("click", () => setTask(button.dataset.task)));

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function renderMarkdownLite(markdown) {
  // Escape first, then format only a small safe Markdown subset.
  let safe = escapeHTML(markdown);
  safe = safe.replace(/```([\w+#.-]*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code>${code.trimEnd()}</code></pre>`);
  safe = safe.replace(/^### (.*)$/gm, "<h3>$1</h3>").replace(/^## (.*)$/gm, "<h2>$1</h2>").replace(/^# (.*)$/gm, "<h1>$1</h1>");
  safe = safe.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  safe = safe.replace(/^\s*[-*] (.*)$/gm, "• $1");
  return safe.split(/\n{2,}/).map(part => part.startsWith("<pre>") || /^<h[1-3]>/.test(part) ? part : `<p>${part.replace(/\n/g,"<br>")}</p>`).join("");
}

async function submitTask() {
  const prompt = $("prompt").value.trim();
  const code = $("code").value.trim();
  if (!prompt && !code) {
    $("output").innerHTML = '<div class="error-box">Please enter your instructions or paste code before continuing.</div>';
    return;
  }
  $("runBtn").disabled = true;
  $("runText").textContent = "Working…";
  $("output").innerHTML = '<div class="loading"><span class="spinner"></span> Thinking through your request…</div>';
  $("copyBtn").disabled = true;
  $("responseMeta").textContent = "GENERATING RESPONSE";
  try {
    const response = await fetch("/api/assist", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({task:activeTask, language:$("language").value, difficulty:$("difficulty").value, prompt, code})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    lastAnswer = data.answer;
    $("output").innerHTML = `<div class="output-text">${renderMarkdownLite(data.answer)}</div>`;
    $("copyBtn").disabled = false;
    $("responseMeta").textContent = `MODEL: ${data.model || "GEMINI"} · COMPLETE`;
  } catch (error) {
    $("output").innerHTML = `<div class="error-box">${escapeHTML(error.message || "Something went wrong.")}</div>`;
    $("responseMeta").textContent = "REQUEST NEEDS ATTENTION";
  } finally {
    $("runBtn").disabled = false;
    $("runText").textContent = taskInfo[activeTask].button;
  }
}
$("runBtn").addEventListener("click", submitTask);
$("prompt").addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") submitTask(); });
$("clearBtn").addEventListener("click", () => {
  $("prompt").value = ""; $("code").value = ""; lastAnswer = "";
  $("output").innerHTML = '<div class="empty-state"><div class="empty-icon">✳</div><h3>Your next idea starts here.</h3><p>Choose a tool, describe your task, and your AI-generated result will appear in this space.</p><div class="empty-hint"><span>TIP</span> Be specific about what your program should do.</div></div>';
  $("copyBtn").disabled = true; $("responseMeta").textContent = "READY WHEN YOU ARE";
});
$("copyBtn").addEventListener("click", async () => {
  if (!lastAnswer) return;
  try { await navigator.clipboard.writeText(lastAnswer); $("copyBtn").textContent = "✓ Copied"; setTimeout(()=>$("copyBtn").textContent="▢ Copy",1400); }
  catch { $("copyBtn").textContent = "Copy unavailable"; }
});
$("loadExample").addEventListener("click", () => {
  $("code").value = `def average(numbers):\n    total = 0\n    for number in numbers:\n        total += number\n    return total / len(numbers)\n\nmarks = [78, 85, 92]\nprint("Average:", average(marks))`;
  if (!$("prompt").value.trim()) $("prompt").value = "Please review this code and explain how it works.";
});

async function checkHealth() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    $("connectionText").textContent = data.configured ? "AI connection configured" : "API key required";
  } catch { $("connectionText").textContent = "Server not connected"; }
}
setTask("generate");
checkHealth();
