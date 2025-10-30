import React, { useEffect, useState, useRef } from 'react'
import { useToast } from '../contexts/ToastContext'

const STORAGE_KEY = 'ilp_sessions'

function buildSrcDoc(html, css, js){
  return `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js} <\/script></body></html>`
}

export default function Editor(){
  const showToast = useToast()
  // initial defaults — used to detect whether editor is untouched
  const initialHtml = '<h2>Hello world</h2>'
  const initialCss = 'body{font-family:system-ui;padding:12px;} h2{color:#2b6cb0}'
  const initialJs = "console.log('Welcome to the live editor')"

  const [html, setHtml] = useState(initialHtml)
  const [css, setCss] = useState(initialCss)
  const [js, setJs] = useState(initialJs)
  const [srcDoc, setSrcDoc] = useState('')
  const [hasPreview, setHasPreview] = useState(false)
  const iframeRef = useRef(null)

  useEffect(()=>{
    const timeout = setTimeout(()=>{
      setSrcDoc(buildSrcDoc(html, css, js))
    }, 250)
    return ()=>clearTimeout(timeout)
  }, [html, css, js])

  // Auto-load preview from session history once on mount
  // Auto-load preview from session history once on mount, but only if the
  // editor still contains the initial default content (prevents overwriting
  // user's in-progress edits).
  useEffect(()=>{
    try{
      const raw = localStorage.getItem('ilp_preview')
      if(!raw) { setHasPreview(false); return }
      const p = JSON.parse(raw)
      if(!(p && (p.html || p.css || p.js))){ setHasPreview(false); return }

      // Only auto-load if editor is untouched (matches initial defaults)
      const isUntouched = html === initialHtml && css === initialCss && js === initialJs
      if(!isUntouched){
        setHasPreview(true)
        return
      }

      // Populate editor with preview contents
      setHtml(p.html || '')
      setCss(p.css || '')
      setJs(p.js || '')
      setSrcDoc(buildSrcDoc(p.html || '', p.css || '', p.js || ''))
      setHasPreview(true)
    }catch(e){
      console.warn('Failed to auto-load preview', e)
      setHasPreview(false)
    }
  }, [])

  // Save session to localStorage
  const saveSession = (label='manual') =>{
    try{
      const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      sessions.unshift({id:Date.now(), label, html, css, js})
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0,50)))
      // update preview existence flag
      setHasPreview(true)
      if(typeof showToast === 'function') showToast('Session saved')
      else alert('Session saved')
    }catch(e){ console.warn(e) }
  }

  // quick run/test in iframe console (basic)
  const runInIframe = () => {
    if(!iframeRef.current) return
    // reload iframe with latest srcDoc
    iframeRef.current.srcdoc = buildSrcDoc(html, css, js)
  }

  const loadPreview = () =>{
    try{
      const p = JSON.parse(localStorage.getItem('ilp_preview') || 'null')
      if(!p){ if(typeof showToast === 'function') showToast('No preview found in session history') ; else alert('No preview found in session history.'); return }
      setHtml(p.html || '')
      setCss(p.css || '')
      setJs(p.js || '')
      // update preview existence flag
      setHasPreview(true)
      // also refresh iframe immediately
      setSrcDoc(buildSrcDoc(p.html || '', p.css || '', p.js || ''))
    }catch(e){
      console.warn(e)
      if(typeof showToast === 'function') showToast('Failed to load preview from storage')
      else alert('Failed to load preview from storage.')
    }
  }

  // Listen for global preview-updated events so SessionHistory can trigger
  // an immediate load into the Editor without requiring a manual click.
  useEffect(()=>{
    const handler = () => {
      // Only load if the editor is either untouched (we already auto-load on mount)
      // or if user explicitly asked to restore. We will load regardless so the
      // user sees the restored preview right away.
      loadPreview()
    }
    window.addEventListener('ilp:preview-updated', handler)
    return () => window.removeEventListener('ilp:preview-updated', handler)
  }, [])

  // When a restore is about to happen, other components (SessionHistory)
  // will dispatch 'ilp:preview-restoring'. Save the current editor state as
  // a backup so the undo action can restore it.
  useEffect(()=>{
    const saveBackup = () => {
      try{
        const backup = { html, css, js }
        localStorage.setItem('ilp_editor_backup', JSON.stringify(backup))
      }catch(e){ console.warn('Failed to write editor backup', e) }
    }
    window.addEventListener('ilp:preview-restoring', saveBackup)
    return () => window.removeEventListener('ilp:preview-restoring', saveBackup)
  }, [html, css, js])

  // Listen for explicit requests to restore the editor backup (undo action).
  useEffect(()=>{
    const handler = () => {
      try{
        const raw = localStorage.getItem('ilp_editor_backup')
        if(!raw) return
        const b = JSON.parse(raw)
        if(b){
          setHtml(b.html || '')
          setCss(b.css || '')
          setJs(b.js || '')
          setSrcDoc(buildSrcDoc(b.html || '', b.css || '', b.js || ''))
        }
      }catch(e){ console.warn('Failed to restore editor backup', e) }
    }
    window.addEventListener('ilp:restore-editor-backup', handler)
    return () => window.removeEventListener('ilp:restore-editor-backup', handler)
  }, [])

  return (
    <div className="editor-root">
      <div className="editor-controls">
        <button onClick={()=>saveSession('Saved session')}>Save Session</button>
        <button onClick={runInIframe}>Run</button>
        <button onClick={loadPreview} title={hasPreview ? 'Load latest copied preview' : 'No preview available'} disabled={!hasPreview}>Load Preview</button>
      </div>

      <div className="editor-grid">
        <div className="pane">
          <label>HTML</label>
          <textarea value={html} onChange={e=>setHtml(e.target.value)} />
        </div>

        <div className="pane">
          <label>CSS</label>
          <textarea value={css} onChange={e=>setCss(e.target.value)} />
        </div>

        <div className="pane">
          <label>JS</label>
          <textarea value={js} onChange={e=>setJs(e.target.value)} />
        </div>

        <div className="pane preview">
          <label>Live Preview</label>
          <iframe title="preview" ref={iframeRef} sandbox="allow-scripts" srcDoc={srcDoc} />
        </div>
      </div>
    </div>
  )
}
