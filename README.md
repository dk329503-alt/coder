# CodePilot — AI Coding Assistant

A student-focused AI coding assistant built with Flask, vanilla HTML/CSS/JavaScript, and Google's Gemini API.

## Features
- Code generation
- Debugging assistance
- Beginner-friendly code explanations
- Code optimization suggestions
- Programming practice generation
- Python, Java, C, C++, JavaScript, and HTML/CSS selection
- Responsive dark dashboard

## Requirements
- Python 3.10 or newer
- Internet connection for Gemini API
- Gemini API key from https://aistudio.google.com/apikey

## Windows PowerShell setup

Open PowerShell in the `ai-coding-assistant` project folder.

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

In `.env`, replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with your own key. Save the file. Keep `.env` private and never upload it to GitHub.

Start the server:

```powershell
.\.venv\Scripts\python.exe app.py
```

Open this URL in your browser:

http://127.0.0.1:8000

## Test the application
1. Open Code Generator and request a simple Python calculator.
2. Open Debug Code, click Load sample code, and ask it to review the code.
3. Open Explain Code and paste a short program.
4. Open Optimize Code and request readability improvements.
5. Open Coding Practice and request beginner Python loop exercises.

## API
- `GET /api/health` — server and key configuration status
- `POST /api/assist` — sends a coding task to Gemini

Example request body:

```json
{
  "task": "generate",
  "language": "Python",
  "prompt": "Create a calculator using functions",
  "code": "",
  "difficulty": "Beginner"
}
```

## Security and limitations
- Do not paste passwords, API keys, personal records, or confidential code.
- The Gemini API key is read only by the backend from `.env`; it is not sent to browser JavaScript.
- This starter project does not execute submitted code. It asks the AI to review or generate code.
- AI output may be incorrect. Review and test generated code in a safe development environment.
- Add authentication, rate limiting, persistent history, and deployment configuration before public or multi-user production use.

## Git
The `.gitignore` excludes `.env`, virtual environments, and Python cache files.
