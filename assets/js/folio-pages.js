// Two more sculptures share the homepage particle buffer.
function knot(loop){
 const dest=new Float32Array(points.length)
 for(let i=0;i<total;i++){
 const u=phase[i]*T,j=i*4,angle=orbitData[j+2]*T
 const a=loop?3:2,b=loop?2:3,diameter=loop?.19:.28
 const minor=diameter+.142*cos(angle),r=.76+minor*cos(b*u)
 const tube=minor*sin(b*u)+.142*sin(angle)
 const ink=i%7===0?.89:.12+.46*Math.abs(cos(angle*10))**7+.16*cos(angle+u*4)
 writePoint(dest,i,r*cos(a*u),r*sin(a*u)*.875-tube*.44,tube*.875+r*sin(a*u)*.44,ink)
 }
 targets[4]=dest
}
function plane(){
 const dest=new Float32Array(points.length)
 const nose=[1.13,-.82,.1],tail=[-.5,.32,.52],bottom=[-.46,.82,.2],side=[-1.16,.025,.1],wing=[.34,1.02,-.18],fold=[-.28,.62,-.01]
 const faces=[[nose,side,tail],[tail,nose,bottom],[bottom,nose,fold],[nose,fold,wing]]
 for(let i=0;i<total;i++){
  let [a,b,c]=faces[i%4],u=phase[i],v=orbitData[i*4+2],edge=i%11
  if(u+v>1){u=1-u;v=1-v}
  if(edge===0)u=0;if(edge===1)v=0;if(edge===2)v=1-u
  const f=k=>a[k]*(1-u-v)+b[k]*u+c[k]*v
  const ink=edge<3?.96:[.095,.64,.25,.18][i%4]+.14*cos(u*67)**8
  writePoint(dest,i,f(0),f(1)-.09,f(2),ink)
 }
 targets[5]=dest
}
knot(false);plane()
let page=0,previousScene=0,homeScroll=0
const pageNames=['Junaid Asghar','Real-Time Visual Diagnosis System','PlantOps: Automated Plant Disease Monitoring & Analysis System','E-commerce Analytics Platform','CV','Contact']
const scrollAt=(el,how='smooth')=>{if(el)el.scrollIntoView({block:'start',behavior:motion.matches?'instant':how})}
function navigate(initial=false){
 cancelFlight()
 const [path,query]=location.hash.slice(1).split('?')
 const view=Math.max(0,paths.indexOf(path))
 const old=page
 if(!old&&view){previousScene=scene;homeScroll=scrollY}
 page=view
 let n=view||(path==='/work'?previousScene:0)
 if(n>3&&!view)n=0
 const body=document.body
 body.classList.toggle('insideSite',!!view)
 body.dataset.view=String(view)
 all('[data-page]').forEach(el=>el.hidden=+el.dataset.page!==view)
 all('.lead').forEach((el,i)=>{
  el.hidden=i+1!==view
  el.querySelector('h2').setAttribute('aria-level','1')
 })
 $('.name').hidden=!!view
 $('.signoff').hidden=view===5
 $('.menu').hidden=!!view
 all('.reading').forEach((el,i)=>el.hidden=!!view||i!==n)
 all('.knob').forEach((el,i)=>el.hidden=i!==n)
 all('.controlExtra').forEach((el,i)=>el.hidden=i+4!==view)
 all('.menu button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
 all('header a').forEach(el=>{
  const current=el.getAttribute('href')==='#'+(view&&view<=3?'/work':path||'/')
  if(current)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 })
 $('.identity span').innerHTML='Junaid<br>Asghar'
 if($('.indexNo'))$('.indexNo').textContent='Fig. 0'+n
 scene=n;retireSpin();dirty=true
 $('#heading').hidden=!!view||!n
 $('h1').hidden=!!view||!!n
 $('#heading').textContent=n>0&&n<4?titles[n]:''
 $('.menu').style.setProperty('--idx',String(n+1));$('.menu').style.setProperty('--tab',n*100+'%')
 document.title=view?pageNames[page]+' · Junaid Asghar':'Junaid Asghar · '+(studio?'Vortex Studio':'Vortex Folio')
 canvas.setAttribute('aria-label',['Flower','Leaf','Processing layers','Sales surface','Mathematical knot','Paper plane'][n]+'. Drag or press arrow keys to rotate. Home resets the angle.')
 if(initial){model.set(targets[scene]);start=-1}
 else transition(studio?1200:1380)
 if(page===5&&query){
  const i=Number(new URLSearchParams(query).get('project'))
  if(i>=0&&i<=2)$('#subject').selectedIndex=i+1
 }
 if(path==='/work'){
  scrollAt($('#work'),old||initial?'instant':'smooth')
 }else window.scrollTo({top:0,behavior:'instant'})
 if(!initial&&path!=='/work')$('#main').focus({preventScroll:true})
 if(!motion.matches&&!initial){
  const block=view?$('.lead:not([hidden])'):$('.reading:not([hidden])')
  block.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0px)'}],{duration:490,easing:'ease-out'})
  const target=$('[data-page="'+view+'"]')
  target.animate([{opacity:.08},{opacity:1}],{duration:560})
 }
 if(path==='/work')previousScene=n
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.addEventListener('hashchange',()=>navigate())
all('a[href^="#/"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||a.hasAttribute('data-top'))return
 if(a.getAttribute('href')===(location.hash||'#/')){
  e.preventDefault()
  if(!location.hash){select(0);window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})}
  else navigate()
 }
}))
$('.skip').onclick=e=>{e.preventDefault();$('#main').focus()}
$('.toTop').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})}
all('[data-scroll]').forEach(b=>b.onclick=()=>{
 const k=b.dataset.scroll
 const target=k==='method'?$('[data-page="'+page+'"] .method'):k==='resume'?$('.resume'):$('#'+k)
 scrollAt(target)
})
function group(root,fn){
 const options=[...root.querySelectorAll('button')]
 options.forEach((button,i)=>button.onclick=()=>{
  options.forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  fn(i)
 })
}
all('.method').forEach(section=>{
 const cards=[...section.querySelectorAll('.methodCard')]
 group(section.querySelector('.steps'),i=>{cards.forEach((c,j)=>c.hidden=j!==i)})
})
group($('#loops'),i=>{knot(i===1);transition(1100)})
$('#launch').onclick=()=>{
 if(motion.matches){turn+=.38;dirty=true;return}
 const flight=[{transform:'translate(0) scale(1)'},{transform:'translate(108%,-95%) scale(.46)',offset:.44,opacity:0},{transform:'translate(-98%,98%) scale(.46)',offset:.45,opacity:0},{transform:'translate(0) scale(1)'}]
 canvas.animate(flight,{duration:1460,easing:'cubic-bezier(.65,0,.25,1)'})
}
group($('.skills'),i=>{
 const list=i?skills[i-1][1]:skills.flatMap(g=>g[1])
 $('.skillList').innerHTML=list.map((s,j)=>'<span style="--k:'+j+'">'+s+'</span>').join('')
})
$('.skills button').click()
const cut=$('#minimum')
const scoresByLabel=all('.scoreBars > div').map(row=>{
 const score=parseFloat(row.querySelector('strong').textContent)
 row.querySelector('b').style.width=score+'%'
 return {row,score,label:row.querySelector('span').textContent}
}).sort((a,b)=>a.score-b.score)
cut.oninput=()=>{
 const n=Number(cut.value)
 $('#cut').textContent=n+'%'
 cut.setAttribute('aria-valuetext', n+'%')
 $('.scoreBars').style.setProperty('--cutoff',n+'%')
 scoresByLabel.forEach(({row,score})=>row.classList.toggle('qualified',score>=n))
 const match=scoresByLabel.find(({score})=>score>=n)
 $('#decision').textContent=match
  ? match.label+' · '+match.score+'% meets the cut-off.'
  : 'Unknown · All scores fall below the cut-off.'
}
cut.oninput()
let queue=[]
const samples=[['IMG_041','Spot',58],['IMG_052','Rust',63],['IMG_067','Blight',71]]
function drawQueue(){
 const n=3-queue.filter(Boolean).length
 $('#remaining').textContent='Run 08 / '+n+' remaining'
 $('#records').innerHTML=samples.map(([id,name,score],i)=>'<div class="record"><span class="mono">'+id+'</span><span>'+name+' · '+score+'%</span><select aria-label="Decision for '+id+'">'+['Pending','Clear','Escalate'].map((s,j)=>'<option '+(queue[i]===j?'selected':'')+'>'+s+'</option>').join('')+'</select></div>').join('')
 $('#trace').textContent=n===3?'Three scores below 75%':queue.filter(v=>v===1).length+' cleared · '+queue.filter(v=>v===2).length+' escalated · '+n+' pending'
 all('#records select').forEach((node,i)=>node.onchange=()=>{queue[i]=node.selectedIndex;drawQueue();all('#records select')[i].focus({preventScroll:true})})
}
$('#undoQueue').onclick=()=>{queue=[0,0,0];drawQueue()};$('#undoQueue').click()
group($('.unit'),i=>{
 $('#average').textContent=i?'£120 ÷ 2 orders = £60 per basket':'£120 ÷ 3 items = £40 per item'
 $('.widget table').classList.toggle('grouped',i===1)
})
$('.unit button').click()
$('#copyMail').onclick=async()=>{
 const text='Junaid453@outlook.com'
 try{await navigator.clipboard.writeText(text);$('.status').textContent='Email address copied.'}
 catch{
  const selection=window.getSelection(),r=document.createRange()
  r.selectNodeContents($('.emailLine a'));selection.removeAllRanges();selection.addRange(r)
  $('.status').textContent=document.execCommand('copy')?'Email address copied.':'Address selected. Use your device’s copy command.'
 }
}
$('#compose').onsubmit=e=>{
 e.preventDefault()
 const subject=encodeURIComponent($('#subject').value),body=encodeURIComponent($('#message').value)
 location.href='mailto:Junaid453@outlook.com?subject='+subject+'&body='+body
}
navigate(true)
