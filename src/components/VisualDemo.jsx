import React from 'react'

export default function VisualDemo(){
  const handleDraw = () => {
    const el = document.getElementById('demo-area')
    if(!el) return
    el.innerHTML = ''
    for(let i=0;i<6;i++){
      const box = document.createElement('div')
      box.style.width = '60px'
      box.style.height = '60px'
      box.style.margin = '6px'
      box.style.display = 'inline-block'
      box.style.background = `hsl(${i*50},70%,60%)`
      box.title = `Box ${i+1}`
      el.appendChild(box)
    }
  }

  return (
    <div className="visual-demo">
      <h3>DOM Visual Demo</h3>
      <p>Click Draw to programmatically create elements to demonstrate DOM updates.</p>
      <button onClick={handleDraw}>Draw</button>
      <div id="demo-area" className="demo-area" />
    </div>
  )
}
