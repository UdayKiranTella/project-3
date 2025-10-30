import React, { useEffect, useState } from 'react'
import { useToast } from '../contexts/ToastContext'

const STORAGE_KEY = 'ilp_sessions'

export default function SessionHistory({ onRestoreToEditor }){
  const [sessions, setSessions] = useState([])
  const showToast = useToast()

  useEffect(()=>{
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    setSessions(data)
  }, [])

  const restore = (s) => {
    // Notify Editor to save its current content as a backup before we overwrite preview
    try{ window.dispatchEvent(new Event('ilp:preview-restoring')) }catch(e){}

    // Put sessions back into localStorage quick preview slot
    localStorage.setItem('ilp_preview', JSON.stringify(s))
    // dispatch a global event so other components (Editor) can react immediately
    try{ window.dispatchEvent(new Event('ilp:preview-updated')) }catch(e){/* ignore */}
    // if parent provided a callback to switch view, call it so the Editor is visible
    if(typeof onRestoreToEditor === 'function') onRestoreToEditor()
    // show a toast confirmation with an undo action
    if(typeof showToast === 'function'){
      // capture previous preview to allow undo
      const prev = JSON.parse(localStorage.getItem('ilp_preview') || 'null')
      showToast('Session restored to editor', {
        duration: 4000,
        actionLabel: 'Undo',
        action: () => {
          // restore previous preview slot
          if(prev) localStorage.setItem('ilp_preview', JSON.stringify(prev))
          else localStorage.removeItem('ilp_preview')
          // notify editor to reload from preview
          try{ window.dispatchEvent(new Event('ilp:preview-updated')) }catch(e){}
          // also notify editor to restore its backup (if any)
          try{ window.dispatchEvent(new Event('ilp:restore-editor-backup')) }catch(e){}
          // remove editor backup after a short delay so the Editor can read it
          setTimeout(()=>{
            try{ localStorage.removeItem('ilp_editor_backup') }catch(e){}
          }, 120)
          // confirm undo completed
          try{ showToast('Undo completed') }catch(e){ }
        }
      })
    } else {
      alert('Session copied to preview slot. Go to Editor and paste contents if desired.')
    }
  }

  const clearAll = ()=>{
    localStorage.removeItem(STORAGE_KEY)
    setSessions([])
  }

  return (
    <div className="history-root">
      <h3>Session History</h3>
      <button onClick={clearAll}>Clear All</button>
      <ul>
        {sessions.length === 0 && <li>No saved sessions yet.</li>}
        {sessions.map(s=> (
          <li key={s.id} className="session-item">
            <div><strong>{s.label || 'Session'}</strong> — {new Date(s.id).toLocaleString()}</div>
            <div className="session-actions">
              <button onClick={()=>restore(s)}>Copy to Preview</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
