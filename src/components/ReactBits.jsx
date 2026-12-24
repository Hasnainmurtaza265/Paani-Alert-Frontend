import { useEffect, useRef, useState } from 'react';
// Local React Bits-inspired components: subtle effects without adding a runtime dependency.
export function BlurText({children,className=''}){return <span className={`blur-in ${className}`}>{children}</span>}
export function ShinyText({children,className=''}){return <span className={`shiny-text ${className}`}>{children}</span>}
export function SpotlightCard({children,className=''}){const ref=useRef(null);function move(e){const r=ref.current?.getBoundingClientRect();if(r){ref.current.style.setProperty('--mx',`${e.clientX-r.left}px`);ref.current.style.setProperty('--my',`${e.clientY-r.top}px`)}}return <div ref={ref} onMouseMove={move} className={`reactbits-spotlight ${className}`}>{children}</div>}
export function CountUp({value=0,suffix='',duration=900}){const [n,setN]=useState(0);useEffect(()=>{let start;let frame;const tick=t=>{if(!start)start=t;const p=Math.min((t-start)/duration,1);setN(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[value,duration]);return <span className="count-up">{n.toLocaleString()}{suffix}</span>}
export function AnimatedList({items=[]}){return <div>{items.map((item,i)=><div className="reveal" style={{animationDelay:`${i*90}ms`}} key={i}>{item}</div>)}</div>}
