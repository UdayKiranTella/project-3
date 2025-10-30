import React, { useState } from 'react'
import Editor from './components/Editor'
import Quiz from './components/Quiz'
import VisualDemo from './components/VisualDemo'
import SessionHistory from './components/SessionHistory'
import Feedback from './components/Feedback'
import { ToastProvider } from './contexts/ToastContext'

export default function App(){
  const [active, setActive] = useState('editor')

  return (
    <div className="app">
      <header className="topbar">
        <h1>Interactive Coding Platform</h1>
        <nav>
          <button onClick={()=>setActive('editor')}>Editor</button>
          <button onClick={()=>setActive('quiz')}>Quiz</button>
          <button onClick={()=>setActive('demo')}>Visual Demo</button>
          <button onClick={()=>setActive('history')}>Session History</button>
          <button onClick={()=>setActive('feedback')}>Feedback</button>
        </nav>
      </header>

      <ToastProvider>
        <main className="main">
          {active === 'editor' && <Editor />}
          {active === 'quiz' && <Quiz />}
          {active === 'demo' && <VisualDemo />}
          {active === 'history' && <SessionHistory onRestoreToEditor={()=>setActive('editor')} />}
          {active === 'feedback' && <Feedback />}
        </main>
      </ToastProvider>

      <footer className="footer">© 2025 Interactive Learning Platform</footer>
    </div>
  )
}
