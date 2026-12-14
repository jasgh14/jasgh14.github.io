// Scene title and dial choreography
function typeset(el){
 const title=el.textContent.trim();el.setAttribute('aria-label',title);el.replaceChildren()
 const words=title.split(' ');let n=0
 for(let part of words){
  const word=document.createElement('span');word.className='word';word.setAttribute('aria-hidden','true')
  for(const ch of part){
   const letter=document.createElement('span');letter.className='piece';letter.style.setProperty('--i',n++);letter.textContent=ch;word.append(letter)
  }
  el.append(word)
 }
}
typeset($('h1'))
new MutationObserver(records=>{
 if(!records.some(r=>r.addedNodes.length&&r.addedNodes[0].nodeType===3))return
 typeset($('#heading'));$('.menu').style.setProperty('--idx',String(scene+1));$('.menu').style.setProperty('--tab',Math.min(scene,3)*100+'%')
 all('.rings i').forEach((ring,i)=>ring.style.transform='translate(-50%,-50%) rotate('+([-30,33,-12][i]+scene*(i%2?96:-113))+'deg)')
}).observe($('#heading'),{childList:true})
const reveal=new IntersectionObserver(list=>list.forEach(entry=>{
 if(entry.isIntersecting){
 let node=entry.target;node.classList.remove('lift');reveal.unobserve(node)
 if(!motion.matches&&node.classList.contains('demo')){
  let card=node.firstElementChild
  card.animate(orbit?[{clipPath:'circle(5% at 50% 50%)'},{clipPath:'circle(80% at 50% 50%)'}]:[{clipPath:'inset(0 92% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:860,easing:'cubic-bezier(.2,.7,.1,1)'})
 }
 }
}),{threshold:.06})
for(const item of all('.chapter .demo,.note,.sectionhead,.bio')){
 if(!motion.matches){item.classList.add('lift');reveal.observe(item)}
}
let cancelFlight=()=>{}
for(const ev of ['touchstart','wheel','keydown','pointerdown'])window.addEventListener(ev,()=>cancelFlight(),{passive:true})
function flyTo(el,n,reverse=false){
 cancelFlight()
 let source=reverse?$('#study'+(n-1)+' .demo > :first-child'):canvas
 let sink=reverse?canvas:el.querySelector('.demo > :first-child')
 let from=source.getBoundingClientRect()
 if(reverse&&n!==scene)select(n)
 const s0=scrollY,r=el.getBoundingClientRect(),s1=reverse?0:Math.min(s0+r.top-max(10,(innerHeight-r.height)*.49),document.documentElement.scrollHeight-innerHeight)
 const finish=()=>{
  window.scrollTo({top:s1,behavior:'instant'})
  if(reverse)menu[n].focus({preventScroll:true});else el.focus({preventScroll:true})
 }
 if(motion.matches){finish();return}
 const fx=document.createElement('canvas');fx.className='relay';fx.setAttribute('aria-hidden','true');document.body.append(fx)
 const pen=fx.getContext('2d'),W=fx.width=innerWidth,H=fx.height=innerHeight
 const centerX=from.left+from.width*.5,centerY=from.top+from.height*.5,at=sink.getBoundingClientRect()
 let tx=at.left+at.width*.5,ty=at.top+at.height*.5+s0-s1
 const t0=performance.now(),duration=reverse?1100:1270
 let ticket
 cancelFlight=()=>{cancelAnimationFrame(ticket);fx.remove();cancelFlight=()=>{}}
 function step(now){
  const t=clamp((now-t0)/duration,0,1)
  window.scrollTo({top:s0+(s1-s0)*ease(clamp((t-.09)/.76,0,1)),behavior:'instant'})
  pen.clearRect(0,0,W,H)
  const ink=ease(reverse?1-t:t)
  pen.fillStyle='rgb('+Math.round(255-235*ink)+','+Math.round(252-194*ink)+','+Math.round(244-36*ink)+')'
  for(let i=0;i<2500;i++){
   const j=i*31,k=phase[j],q=orbitData[j*4+2],a=orbitData[j*4],b=orbitData[j*4+1]
   let f=ease(clamp((t-.17*k)/.83,0,1)),bump=f*(1-f)*4,g=1-f
   let x=centerX*g+tx*f
   let y=centerY*g+ty*f
   if(orbit){
    x+=bump*(a*.145+sin(f*6.28+q*2)*.2)*W
    y+=bump*(b*H*.12+(q-.5)*H*.22)
   }else{
    const phi=6.28*(f*.8+i%4*.25)+k*1.15
    x+=bump*W*(.055+.21*q)*cos(phi);y+=bump*H*(.09+.26*q)*sin(phi)
   }
   x+=a*q*(g*from.width+f*at.width)*.28
   y+=b*q*(g*from.height+f*at.height)*.24
   pen.globalAlpha=bump*.78;pen.fillRect(x,y,1+q*1.35,1+q*1.35)
  }
  if(t<1)ticket=requestAnimationFrame(step)
  else{cancelFlight();finish()}
 }
 ticket=requestAnimationFrame(step)
}
all('.dive').forEach((a,i)=>a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey)return
 e.preventDefault();flyTo($('#study'+i),i+1)
})
