import React, { useState } from 'react'

const FEEDBACK_KEY = 'ilp_feedback'

export default function Feedback(){
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const submit = (e)=>{
    e.preventDefault()
    const list = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]')
    list.unshift({id:Date.now(), name, message})
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(0,50)))
    setName('')
    setMessage('')
    alert('Thanks for the feedback!')
  }

  const [hasAccess, setHasAccess] = useState(false)

  return (
    <div className="feedback-root" aria-label="Feedback section">
      <h3>Feedback</h3>
      {hasAccess ? (
        <form onSubmit={submit} className="feedback-form" aria-label="Feedback form">
          <label id="name-label">Name (optional)</label>
          
          <label id="message-label">Message</label>
          <textarea value={message} onChange={e=>setMessage(e.target.value)} aria-labelledby="message-label" required />
          <button type="submit" aria-label="Submit feedback">Send Feedback</button>
        </form>
      ) : (
        <p>You don't have access to submit feedback.</p>
      )}
    </div>
  )
}
