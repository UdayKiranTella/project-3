import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react'

const ToastContext = createContext(null)

let idCounter = 1

export function ToastProvider({ children }){
  const [queue, setQueue] = useState([])
  const timerRef = useRef(null)

  const showToast = useCallback((message, { duration = 3000, actionLabel, action } = {}) => {
    const id = idCounter++
    setQueue(q => [...q, { id, message, duration, actionLabel, action }])
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setQueue(q => q.filter(t => t.id !== id))
  }, [])

  // when the queue changes, set a timer to remove the head after its duration
  useEffect(()=>{
    if(queue.length === 0) return
    const head = queue[0]
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(()=>{
      setQueue(q => q.slice(1))
    }, head.duration || 3000)
    return ()=> clearTimeout(timerRef.current)
  }, [queue])

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}

      {/* Render queue in bottom-right — show up to 3 at once stacked */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {queue.slice(0,3).map(t => (
          <div key={t.id} className="toast toast-enter" role="status">
            <div className="toast-message">{t.message}</div>
            {t.actionLabel && (
              <button className="toast-action" onClick={()=>{ try{ t.action && t.action() }catch(e){} }}>
                {t.actionLabel}
              </button>
            )}
            <button className="toast-close" onClick={()=>removeToast(t.id)} aria-label="Dismiss">×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(){
  const ctx = useContext(ToastContext)
  if(!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx.showToast
}
