# Interactive Learning Platform — Coding Concepts (Frontend Developer, 2025)

This is a minimal interactive frontend demo built with React and Vite. It demonstrates:

- Real-time code editor with HTML/CSS/JS and live preview (iframe sandboxed)
- Short quizzes
- A visual demo (DOM manipulation)
- Session save/history (localStorage)
- Feedback form (localStorage)

Quick start (PowerShell on Windows):

```powershell
# from project root
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173) in your browser.

Notes:
- Sessions and feedback are stored in localStorage for this demo.
- The editor uses a simple textarea + iframe preview to avoid heavy dependencies. Replace with CodeMirror/Monaco for production.
