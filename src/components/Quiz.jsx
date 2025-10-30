import React, { useState } from 'react'

const QUESTIONS = [
  {
    id:1,
    q: 'Which HTML tag contains the main heading on a page?',
    choices: ['<head>','<h1>','<main>','<title>'],
    a: 1
  },
  {
    id:2,
    q: 'Which CSS property changes text color?',
    choices: ['background','color','font-size','border-color'],
    a: 1
  }
]

export default function Quiz(){
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const answer = (choiceIndex) =>{
    if(done) return
    if(choiceIndex === QUESTIONS[idx].a) setScore(s=>s+1)
    if(idx+1 < QUESTIONS.length) setIdx(i=>i+1)
    else setDone(true)
  }

  return (
    <div className="quiz-root">
      {!done ? (
        <div>
          <h3>Question {idx+1}</h3>
          <p>{QUESTIONS[idx].q}</p>
          <ul className="choices">
            {QUESTIONS[idx].choices.map((c,i)=> (
              <li key={i}><button onClick={()=>answer(i)}>{c}</button></li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <h3>Quiz Complete</h3>
          <p>Your score: {score} / {QUESTIONS.length}</p>
        </div>
      )}
    </div>
  )
}
