{
// The reference is a vector study of the flower. All filtering stays on-device.
const view=$('#xray'),w=view.width,h=view.height,brush=view.getContext('2d')
const source=document.createElement('canvas'),edges=document.createElement('canvas')
source.width=edges.width=w;source.height=edges.height=h
const g=source.getContext('2d',{willReadFrequently:true}),out=edges.getContext('2d')
function specimen(){
 g.fillStyle='#163fcc';g.fillRect(0,0,w,h)
 g.save();g.translate(w*.49,h*.5)
 const petals=orbit?92:56
 for(let i=petals-1;i>=0;i--){
  const f=i/petals,s=sqrt(f),angle=i*2.399963,r=38+279*s
  g.save();g.rotate(angle)
  let a=22+s*(orbit?38:50)
  const grad=g.createLinearGradient(0,0,r,0)
  grad.addColorStop(0,'#082081');grad.addColorStop(.58,'#1544d8');grad.addColorStop(.88,'#95bfff');grad.addColorStop(1,'#fffdee')
  g.fillStyle=grad;g.beginPath();g.moveTo(0,0)
  g.bezierCurveTo(.42*r,-a*.48,.86*r,-a*1.12,r,orbit?0:-a*.26)
  g.bezierCurveTo(1.02*r,a,.46*r,a*.65,0,0)
  g.fill();g.strokeStyle='rgba(230,250,255,.65)';g.lineWidth=1.3;g.stroke()
  g.strokeStyle='rgba(246,249,255,.32)';g.lineWidth=.93
  for(let j=-5;j<=5;j++){
   let d=j/6
   g.beginPath();g.moveTo(.23*r,0)
   g.bezierCurveTo(.47*r,d*a*.46,r*.77,d*a*.84,r*.93,d*a*.3-a*.09)
   g.stroke()
  }
  g.restore()
 }
 for(let i=0;i<520;i++){
  let t=i*2.399963,r=sqrt(i)*3
  g.fillStyle=i%4===1?'#94acff':'#f6f9ff';g.beginPath();g.arc(r*cos(t),r*sin(t),2.17,0,T);g.fill()
 }
 g.restore()
}
function edgeMap(){
 const src=g.getImageData(0,0,w,h).data,l=new Float32Array(w*h),dest=out.createImageData(w,h)
 for(let i=0;i<l.length;i++)l[i]=.299*src[i*4]+.587*src[i*4+1]+.114*src[i*4+2]
 for(let i=0;i<l.length;i++){
 let a=i-w,b=i+w,dx=l[a+1]-l[a-1]+2*(l[i+1]-l[i-1])+l[b+1]-l[b-1],dy=l[b-1]-l[a-1]+2*(l[b]-l[a])+l[b+1]-l[a+1]
 const t=1-min(1,(Math.sqrt(dx*dx+dy*dy)||0)/315)
 const j=i*4;dest.data[j]=20+228*t;dest.data[j+1]=57+190*t;dest.data[j+2]=195+47*t;dest.data[j+3]=255
 }
 out.putImageData(dest,0,0);compare()
}
const split=$('#split'),handle=$('#handle');let lensY=.43,readingId=0
function compare(){
 const f=+split.value/100,r=h*.268
 brush.drawImage(source,0,0);brush.save();brush.beginPath()
 if(!orbit){brush.rect(w*f,0,w*(1-f),h);handle.style.left=f*100+'%'}
 else{handle.hidden=true;brush.arc(f*w,lensY*h,r,0,T)}
 brush.clip();brush.drawImage(edges,0,0);brush.restore()
 if(orbit){
  brush.strokeStyle='#ffffff';brush.lineWidth=5;brush.stroke()
  brush.beginPath();brush.moveTo(f*w-22,lensY*h);brush.lineTo(f*w+22,lensY*h);brush.moveTo(f*w,lensY*h-22);brush.lineTo(f*w,lensY*h+22);brush.strokeStyle='#112489';brush.lineWidth=2;brush.stroke()
 }
 split.setAttribute('aria-valuetext',orbit?'Lens '+split.value+'% across the image':split.value+'% input, '+(100-split.value)+'% edges')
}
function locate(e){
 const r=split.getBoundingClientRect()
 split.value=clamp((e.clientX-r.left)*100/r.width,0,100);lensY=clamp((e.clientY-r.top)/r.height,0,1);compare()
}
split.onpointerdown=e=>{e.preventDefault();split.focus({preventScroll:true});split.setPointerCapture(e.pointerId);locate(e)}
split.onpointermove=e=>{if((orbit&&e.pointerType==='mouse')||split.hasPointerCapture(e.pointerId))locate(e)}
split.oninput=compare
split.onkeydown=e=>{if(orbit&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();lensY=clamp(lensY+(e.key==='ArrowUp'?-.04:.04),0,1);compare()}}
$('#choosePhoto').onclick=()=>$('#picfile').click()
$('#picfile').onchange=async e=>{
 let file=e.target.files[0]
 if(!file)return
 let seq=++readingId
 e.target.value=''
 if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)){$('#local').textContent='Use JPG or PNG';return}
 const url=URL.createObjectURL(file)
 try{
 const photo=new Image()
 photo.src=url;await photo.decode()
 if(seq!==readingId)return
 const zoom=min(w/photo.width,h/photo.height),dx=photo.width*zoom,dy=photo.height*zoom
 g.fillStyle='#173fc6';g.fillRect(0,0,w,h);g.drawImage(photo,(w-dx)/2,(h-dy)/2,dx,dy)
 $('#local').textContent='Local only';split.value=50;lensY=.5;edgeMap()
 }catch(err){$('#local').textContent='Try a JPG or PNG'}
 finally{URL.revokeObjectURL(url)}
}
$('#resetPhoto').onclick=()=>{readingId++;split.value=54;lensY=.43;$('#local').textContent='Local only';specimen();edgeMap()}
specimen();edgeMap()
const stream=$('#streams'),limit=$('#limit'),scores=Array.from({length:64},(_,i)=>40+Math.floor(Math.sqrt((i+.5)/64)*60)).reverse()
function route(){
 const cut=+limit.value,check=scores.filter(x=>x<cut).length
 $('.passed strong').textContent=64-check;$('.flagged strong').textContent=check;$('#pct').textContent=cut+'%'
 limit.setAttribute('aria-valuetext',cut+' percent. '+check+' of 64 for review')
 stream.innerHTML=scores.map((value,i)=>{
 let pass=value>=cut,idx=pass?i:i-(64-check),count=pass?64-check:check,
 end=(pass?77:263)+2.1*(idx-count/2),start=170+(i-31.5)*2.5
 let path='M 28 '+start+' C 115 '+start+' 146 170 211 170 S 340 '+end+' 445 '+end
 let t=(i*19%61)/61,duration=2.9+t*1.8
 return '<g fill="none" stroke="#153fe1"><path opacity=".52" d="'+path+'" stroke-width="1.05"/><circle r="2.9" fill="#153fe1" cx="'+(motion.matches?445:0)+'" cy="'+(motion.matches?end:0)+'">'+(motion.matches?'':'<animateMotion path="'+path+'" begin="-'+(duration*t)+'s" dur="'+duration+'s" repeatCount="indefinite"/>')+'</circle></g>'
 }).join('')
 syncFlow()
}
let flowing=!motion.matches;function syncFlow(){if(!flowing||motion.matches)stream.pauseAnimations();else stream.unpauseAnimations();$('#stop').hidden=motion.matches;$('#stop').setAttribute('aria-label',flowing?'Pause image flow':'Play image flow');$('#stop .pause').style.display=flowing?'':'none';$('#stop .play').style.display=flowing?'none':''}$('#stop').onclick=()=>{flowing=!flowing;syncFlow()};limit.oninput=route;route()
motion.addEventListener('change',route)
function scrub(e){let r=ribbon.getBoundingClientRect();range.value=Math.round(clamp((e.clientX-r.left)/r.width,0,1)*11);choose(metric)}
$('#ribbon').onpointerdown=e=>{ribbon.setPointerCapture(e.pointerId);scrub(e)}
$('#ribbon').onpointermove=e=>{if(ribbon.hasPointerCapture(e.pointerId))scrub(e)}

const months='January February March April May June July August September October November December'.split(' '),volume=[312,420,390,498,435,606,780,536,761,542,932,734],basket=[34,39,52,57,43,37,39,48,68,57,47,51],sales=volume.map((v,i)=>v*basket[i])
const series=[sales,volume,basket],range=$('#period'),ribbon=$('#ribbon')
let metric=0,anim
function plot(vals){
 const idx=+range.value,peak=max(...vals),Y=vals.map(y=>228-y*197/peak),X=i=>i*600/11
 let curves=''
 for(let j=0;j<=30;j++){
 const y=i=>Y[i]+(245-Y[i])*j/31
 let d='M 0 '+y(0)
 for(let i=1;i<12;i++){let m=(X(i)+X(i-1))*.5;d+=' C '+m+' '+y(i-1)+' '+m+' '+y(i)+' '+X(i)+' '+y(i)}
 curves+='<path fill="none" d="'+d+'" stroke="white" opacity="'+(1-j/43)+'" stroke-width="'+(j===0?2:1)+'"/>'
 }
 ribbon.innerHTML=curves+'<path d="M'+X(idx)+' 0V250" stroke="white" stroke-dasharray="5 4"/><circle cx="'+X(idx)+'" cy="'+Y[idx]+'" r="7" stroke="white" fill="#163fdb" stroke-width="3"/>'
}
function choose(k){
 let idx=+range.value,name=['Sales','Orders','Avg. basket'][k]
 $('#month').textContent=months[idx]+' / '+name
 $('#amount').textContent=(k===1?'':'£')+series[k][idx].toLocaleString('en-GB')
 range.setAttribute('aria-valuetext',$('#month').textContent+' '+$('#amount').textContent)
 all('.metrics button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===k))
 cancelAnimationFrame(anim)
 const from=series[metric].map(v=>v/max(...series[metric])),to=series[k].map(v=>v/max(...series[k]))
 if(k!==metric&&!motion.matches){
 let start=performance.now()
 function step(now){let t=clamp((now-start)/530,0,1),p=1-(1-t)**3
 plot(to.map((v,i)=>from[i]+(v-from[i])*p));if(t<1)anim=requestAnimationFrame(step)}
 anim=requestAnimationFrame(step)
 }else plot(to)
 metric=k
}
all('.metrics button').forEach((b,i)=>b.onclick=()=>choose(i))
range.oninput=()=>choose(metric);choose(0)
}
