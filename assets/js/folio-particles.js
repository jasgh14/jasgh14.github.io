const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];const orbit=false,studio=false,skills=[["Languages",["Python","SQL","Java","JavaScript","C#"]],["Machine learning",["PyTorch","TensorFlow","scikit-learn","OpenCV","YOLOv8","EfficientNet","Grad-CAM","LIME","SHAP"]],["Data & cloud",["Pandas","Power BI","AWS","Databricks","SQLite","Excel"]],["Applications",["PyQt5","Streamlit","Flask","FastAPI","GitHub"]]],paths=["/","/projects/leaf-diagnosis","/projects/plantops","/projects/e-commerce","/cv","/contact"];
const canvas=$('#flower'),ctx=canvas.getContext('2d'),{sin,cos,sqrt,PI,max,min}=Math,T=2*PI;
let seed=124;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const cloud=[],lines=[];
function dot(x,y,z,t=1){cloud.push(x,y,z,t)}
function surface(fn,n,m,density){
 for(let i=0;i<n;i++){
 for(let j=0;j<m;j++){
 let u=(i+random())/n,v=(j+random())/m;
 let [x,y,z,s]=fn(u,v),dust=random()<.045?.055:.003;
 dot(x+(random()-.5)*dust,y+(random()-.5)*dust,z+(random()-.5)*dust,(s||.6)*(.58+.65*random()))
 }}
 for(let dir of [0,1]){
 let count=dir?density:density+1;
 for(let i=0;i<=count;i++){
 let line=[];
 for(let j=0;j<=36;j++){let k=i/count,t=j/36;line.push(...(dir?fn(k,t):fn(t,k)).slice(0,3))}
 lines.push(line)
 }}
}
// The disk and petal surfaces share a tilted local coordinate frame.
function head(x,y,z,t){
 let h=y*.68-z*.733;
 return [x*.936+h*.352-.085,-x*.352+h*.936-.324,y*.733+z*.68,t]
}
for(let row=0;row<2;row++){
 let n=row?16:20;
 for(let k=0;k<n;k++){
 const theta=T*(k+.34*row)/n+.05*random(),len=(row?.78:1.02)*(.78+random()*.26),curl=.25*(random()-.52),bend=(random()-.5)*.21,width=(row?.119:.143)*(.8+random()*.35);
 surface((u,v)=>{
 const f=2*v-1,a=theta+bend*u,wa=width*Math.pow(sin(PI*Math.pow(u,1.25)),.53),
 r=.115+len*u+.009*f*sin(5*PI*u),w=wa*f,
 ht=.06+row*.06+.13*sin(PI*u)+curl*u*u-.12*u**4+.06*f*f*sin(PI*u)+.015*sin(13*f+u*2)*sin(PI*u)+bend*f*u;
 return head(r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),ht,.39+.32*f*f+.16*cos(16*f)+.14*sin(a*3)+.18*(1-u))
 },84,17,6)
 }}
for(let i=0;i<950;i++){
 let a=i*2.399963,r=sqrt(i/950),h=.155+.18*sqrt(1-r*r),x=.24*r*cos(a),y=.24*r*sin(a),line=[];
 for(let j=0;j<9;j++){
 let f=j/9,pos=head(x*(1+.065*f)+.005*cos(j),y*(1+.065*f)+.005*sin(j),h+.04*f,.82);
 dot(...pos);if(i%5===0)line.push(...pos.slice(0,3))
 }if(line.length)lines.push(line)
}
function stem(u){return [-.085+.21*sin(u*4.77)-.159*u,-.324+2.45*u,-.12-.13*sin(PI*u)]}
surface((u,v)=>{let [x,y,z]=stem(u);return [x+.036*cos(T*v),y,z+.036*sin(T*v),.74+.25*cos(T*v)]},290,21,12)
for(let side of [-1,1]){
 let [x,y,z]=stem(side<0?.476:.392);
 surface((u,v)=>{
 const f=2*v-1,s=sin(PI*u),w=.235*s**.83*f,vein=.018*Math.cos(T*(u*9-Math.abs(f)*.85));
 return [x+side*(u*.92+w*.46),y-u*.42-.18*s+w*.84+vein*s*
 Math.abs(f),z+.28*s+.13*f*s+.1*s*f*f,.37+.26*Math.cos(9*PI*u-3*Math.abs(f))+.4*Math.abs(f)**3+(Math.abs(f)<.07?.55:.15)]
 },149,45,11)
}
for(let i=0;i<1450;i++){
 const a=random()*T,r=.85+random()**3*.55;
 dot(...head(r*cos(a),r*sin(a),random()-.5,.15+.46*random()))
}

const points=new Float32Array(cloud),motion=matchMedia('(prefers-reduced-motion: reduce)');
let mode=0,playing=!motion.matches,drag=null,turn=0,tilt=0,time=0,vis=true,dirty=true;
const clamp=(x,a,b)=>min(b,max(a,x))
document.addEventListener('pointermove',e=>{if(!motion.matches&&e.pointerType==='mouse'){
 let box=$('.eye').getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2,dist=Math.hypot(dx,dy)+140;
 $('#pupil').setAttribute('transform','translate('+(dx*5/dist)+' '+(dy*3/dist)+')')
}});
motion.onchange=()=>{playing=!motion.matches;update()};
// Four point sets share a coordinate frame, so every particle can travel between studies.
const total=points.length/4,model=points.slice(),targets=[points],from=points.slice()
const mask=new Float32Array(total),phase=new Float32Array(total)
let scene=0,feature=0,level=0,week=15,metric=0,bud=1,start=-1,span=1100
const ease=t=>t*t*(3-2*t)
function writePoint(dst,i,x,y,z,t){dst[i*4]=x;dst[i*4+1]=y;dst[i*4+2]=z;dst[i*4+3]=t}

function plant(){

 const dest=points.slice()
 for(let i=0;i<total;i++){
 let p=i*4,x=points[p],y=points[p+1],z=points[p+2]
 if(i<51408){
 // Fold the petals up around the local centre of the flower.
 let u=(x+.085)*.936-(y+.324)*.352,v=(x+.085)*.352+(y+.324)*.936
 let r=v*.68+z*.733,h=-v*.733+z*.68,rho=Math.hypot(u,r),k=clamp((rho-.12)*1.08,0,1)
 let f=(1-bud)*k,ang=(1-bud)*1.41,a=(.12+(rho-.12)*cos(ang)+.08*sin(k*PI)*(1-bud))/max(.01,rho)
 writePoint(dest,i,...head(u*a,r*a,h+.84*f,points[p+3]))
 }else if(i>=total-1450){
 dest[p]=x*bud-.085*(1-bud);dest[p+1]=y*bud-.324*(1-bud);dest[p+2]=z*bud
 }
 }
 targets[0]=dest
}
function leaf(){
 const dst=new Float32Array(points.length)
 for(let i=0;i<total;i++){
 let u=random(),v=2*random()-1,detail=i%9
 if(detail===0)v*=.022
 if(detail===1||detail===2){
 let branch=Math.floor(random()*12)
 u=.024+branch*.069+Math.abs(v)*(.07+.11*(1-branch/12))+random()*.009
 }
 let w=Math.pow(sin(PI*u),.78)*(.68+.08*sin(PI*u*3)+.014*cos(132*u)),h=v*w
 let x=2.3*(u-.5),z=.12*cos(x*3)+.14*h*h-.15*Math.abs(h)+.036*sin(u*55-10*Math.abs(v))+.03*sin(25*h)
 let weight=.3+.12*cos(u*55-10*Math.abs(v))+.32*v*v+.12*random()
 if(detail<=2)weight=1.04
 if(i>total-2300){x=1.07+.34*random();h=(random()-.5)*.05;z=-.12;weight=.9}
 const p=Math.hypot((u-.42)*2.1,(h-.21)*1.2),p2=Math.hypot((u-.66)*2.4,h+.22)
 if(p<.121||p2<.087)weight*=.28
 if(Math.abs(p-.12)<.009||Math.abs(p2-.09)<.007)weight=1
 mask[i]=p<.16||p2<.12?1:(Math.abs(v)<.04||detail<=2?2:0)
 writePoint(dst,i,.79*x-.61*h,.61*x+.79*h,z,weight)
 }
 targets[1]=dst
}
const layers=new Float32Array(points.length)
function stack(){
 for(let i=0;i<total;i++){
 let n=i%3,u=random()*2-1,v=random()*2-1,b=i%11,alpha=.28
 if(b===0||b===1){if(b===0)v=Math.sign(v);else u=Math.sign(u);alpha=.93}
 else if(b===2||b===3){u=Math.round(u*6)/6;alpha=.6}
 else if(b===4||b===5){v=Math.round(v*6)/6;alpha=.6}
 else if(b===6){v=sin(PI*u)*.8;alpha=.84}
 else{u=(Math.floor(u*4)+.5)*.25+.1*random();v=(Math.floor(v*4)+.5)*.25+.1*random();alpha=.55}
 let x=(u-v)*.554,y=(n-1)*.71+(u+v)*.247,z=(u+v)*.44
 if(i>total-3500){x=(i%2?1:-1)*.04+.055*(random()-.5);y=(random()-.5)*1.45;z=0;alpha=.9}
 writePoint(layers,i,x,y,z,alpha)
 }
 targets[2]=layers
}
const orders=[189,284,315,296,208,207,331,354,479,318,315,324,399,269,375,566,363,273,215,340,388,475,397,341]
const baskets=[41,45,48,38,45,39,57,35,38,42,44,55,38,63,51,47,58,51,43,46,55,67,53,52]
const values=[orders.map((v,i)=>v*baskets[i]),orders]
function wave(){
 const dst=new Float32Array(points.length)
 for(let i=0;i<total;i++){
 let k=i%24,u=(Math.floor(i/24)%3350)/3349,x=u*2-1,z=k/23*2-1
 const v=values[metric][k]/max(...values[metric])
 let y=.58+z*.41-v*(.17+1.12*Math.exp(-((x-.26*sin(z*4))**2)*5)+.24*(.5+.5*sin(x*9+4*z))+.055*sin(x*16+z*9))
 let shade=.75
 if(i%7===0||i%13===0){y+=random()*(.6+z*.41-y);shade=.35}
 writePoint(dst,i,x*.89-z*.27,y-.04,z*.78+x*.26,shade)
 }
 targets[3]=dst
}
leaf();stack();wave();
for(let i=0;i<total;i++)phase[i]=random()
function update(){
 $('#pause').setAttribute('aria-label',playing?'Pause motion':'Play motion')
 $('#pause .pause').style.display=playing?'':'none';$('#pause .play').style.display=playing?'none':''
 dirty=true
}
$('#pause').onclick=()=>{playing=!playing;update()}
function transition(ms,small=false){
 compact=small;
 from.set(model);start=performance.now();span=ms;dirty=true
 if(motion.matches){model.set(targets[scene]);start=-1}
}
let compact=false
const menu=all('.menu button'),titles=['Junaid Asghar','Leaf diagnosis','PlantOps','E-commerce']
function select(n){
 if(n!==scene){
 scene=n;retireSpin();$('.indexNo')&&($('.indexNo').textContent='Fig. 0'+n)
 all('.reading').forEach((el,j)=>{el.hidden=n!==j;all('.knob')[j].hidden=n!==j;menu[j].setAttribute('aria-pressed',n===j)})
 $('#heading').textContent=titles[n];$('h1').hidden=!!n;$('#heading').hidden=!n
 canvas.setAttribute('aria-label',titles[n]+'. Drag or use arrow keys to rotate. Home resets the view.')
 transition(orbit?1420:1590)
 }
 else if(!motion.matches&&scrollY<10){replay()}
}
all('[data-scene]').forEach(b=>b.onclick=()=>{const n=+b.dataset.scene;if(b.classList.contains('backScene')){flyTo($('#top'),n,true);return}select(n);if(scrollY>10)window.scrollTo({top:0,behavior:'smooth'})})
$('#begin').onclick=studio?()=>{if(location.hash==='#/work')scrollAt($('#work'));else location.hash='/work'}:()=>{select(1);menu[1].focus({preventScroll:true})}

menu.forEach((b,i)=>b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault();select((i+(e.key==='ArrowRight'?1:3))%4);menu[scene].focus({preventScroll:true})
}})
let bloomGoal=1
$('#bloom').oninput=e=>{bloomGoal=+e.target.value/100;$('#petals').textContent=bloomGoal<.18?'Bud':bloomGoal<.88?'Opening':'Full bloom';dirty=true}
function pick(sel,fn){
 const buttons=all(sel+' button')
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));fn(i);dirty=true})
 buttons[0].click()
}
pick('#features',i=>{
 feature=i;$('#feature').textContent=['Surface','Spots','Veins'][i]
 $('#viewText').textContent=['Explore a simulated leaf in 3D.','Two discoloured areas stand out against the leaf.','Trace the midrib and smaller branching veins.'][i]
})
pick('#stages',i=>{
 level=i;$('#stage').textContent=['Intake','Scoring','Review'][i]
 $('#batch').textContent=['24 files arrive. Two fail validation.','22 images get a score. Five fall below 75%.','Five flagged images go to a reviewer.'][i]
})
function report(){
 $('#slice').textContent='Sample week '+(week+1)
 $('#value').textContent=(metric?'':'£')+values[metric][week].toLocaleString('en-GB')
 $('#week').setAttribute('aria-valuetext','Week '+(week+1)+', '+$('#value').textContent+(metric?' orders':' sales'))
}
pick('#measure',i=>{metric=i;report();if(scene===3){wave();transition(680,true)}})
$('#week').oninput=e=>{week=+e.target.value-1;report();dirty=true}


function replay(){
 if(motion.matches)return
 retireSpin();transition(orbit?1550:1670)
}
$('#again').onclick=replay
function retireSpin(){
 momentumX=momentumY=0
 turn=turn%T;if(turn>PI)turn-=T;if(turn<-PI)turn+=T
 retreat=1
}

// Premultiplied ink density is sampled into a single image per frame.
let raster,pixels,alpha,prev=0,momentumX=0,momentumY=0,retreat=0,displayed=false
let px=-5,py=-5,push=0,power=0,pulse=-1,birth=performance.now()
const orbitData=new Float32Array(total*4),bands=new Float32Array(total)
for(let i=0;i<total;i++){
 const q=i*4,theta=random()*T,arm=i%6
 orbitData[q]=sin(theta);orbitData[q+1]=cos(theta);orbitData[q+2]=random();orbitData[q+3]=random()
 bands[i]=arm
}
const active=[1,0,0,0,0,0,15],stateF=[1,0,0],stateP=[1,0,0]
function fit(){
 const ratio=min(2,max(1.42,devicePixelRatio||1),1160/max(1,canvas.clientWidth))
 const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
 if(!w||!h)return
 canvas.width=w;canvas.height=h
 raster=ctx.createImageData(w,h)
 pixels=new Uint32Array(raster.data.buffer)
 alpha=new Float32Array(w*h);dirty=true
}
new ResizeObserver(fit).observe(canvas)
new IntersectionObserver(entries=>{vis=entries[0].isIntersecting}).observe(canvas)
function mouse(e){
 const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height
 if(!motion.matches&&playing&&e.pointerType==='mouse')power=1
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);mouse(e)
 drag=[e.clientX,e.clientY,performance.now(),0];retreat=0;momentumX=momentumY=0;power=0
}
canvas.onpointermove=e=>{
 mouse(e)
 if(!drag)return
 power=0
 const dx=(e.clientX-drag[0])*5/canvas.clientWidth,dy=(e.clientY-drag[1])*4/canvas.clientHeight
 turn+=dx;tilt=clamp(tilt-dy,-1.45,1.45)
 const tau=clamp(16.67/max(6,performance.now()-drag[2]),.1,2)
 momentumX=clamp(.52*momentumX+.48*dx*tau,-.068,.068)
 momentumY=clamp(.52*momentumY-.48*dy*tau,-.04,.04)
 drag=[e.clientX,e.clientY,performance.now(),drag[3]+Math.abs(dx)+Math.abs(dy)];dirty=true
}
canvas.onpointerleave=()=>{power=0}
canvas.onlostpointercapture=()=>{
 if(drag&&(performance.now()-drag[2]>90||!playing))momentumX=momentumY=0
 if(drag&&drag[3]<.055&&playing&&!motion.matches)pulse=performance.now()
 drag=null;power=0
}
canvas.ondblclick=()=>{turn=tilt=time=momentumX=momentumY=0;pulse=-1;dirty=true}
canvas.onkeydown=e=>{
 if(e.key==='Home'){e.preventDefault();canvas.ondblclick()}
 if(e.key.startsWith('Arrow')){
  e.preventDefault();retreat=0;turn+=.17*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));tilt=clamp(tilt+.14*((e.key==='ArrowUp')-(e.key==='ArrowDown')),-1.45,1.45);dirty=true
 }
}
function settle(a,b,n){return Math.abs(a-b)<.0009?b:a+(b-a)*n}
function draw(now){
 if(!raster)return
 const w=canvas.width,h=canvas.height,delta=min(2.5,(now-prev)/16.67||1)
 if(playing&&!drag){
  if(!motion.matches)time+=.01667*delta
  turn+=momentumX*delta;tilt=clamp(tilt+momentumY*delta,-1.5,1.5)
  momentumX*=.945**delta;momentumY*=.935**delta
 }
 const speed=motion.matches?1:1-.83**delta
 if(retreat){turn=settle(turn,0,speed);tilt=settle(tilt,0,speed);if(!turn&&!tilt)retreat=0}
 if(bud!==bloomGoal){bud=settle(bud,bloomGoal,speed);plant();if(scene===0&&start<0)model.set(targets[0])}
 push=settle(push,playing?power:0,speed)
 for(let i=0;i<3;i++){stateF[i]=settle(stateF[i],+(feature===i),speed);stateP[i]=settle(stateP[i],+(level===i),speed)}
 active[6]=settle(active[6],week,speed)
 const intro=motion.matches||!playing||displayed||start>=0?1:clamp((now-birth)/1220,0,1)
 if(intro===1)displayed=true
 let t=start<0||motion.matches?1:clamp((now-start)/span,0,1)
 if(start>=0&&t===1){model.set(targets[scene]);start=-1}
 const target=targets[scene],swirl=sin(t*PI),angle=orbit?-.28:.36
 const stride=orbit?.373:.38
 const scale=min(w*stride,h*(scene===0?(orbit?.398:.397):.38))
 const a=turn+(scene===0?.28:.165)*sin(time*.66)+angle*swirl*(compact?0:1)
 const b=tilt+.073*sin(time*.84)
 const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cx=w*.508,cy=h*.505
 const size=max(.8,scale*.00415),invScale=1/scale
 const pulseT=pulse<0?2:(now-pulse)/810
 if(pulseT>=1)pulse=-1
 alpha.fill(0);pixels.fill(0)
 const theta=t*4.6

 for(let i=0;i<total;i++){
  const j=i*4,k=phase[i],q=orbitData[j+2],rand=orbitData[j+3]
  let x=model[j],y=model[j+1],z=model[j+2],strength=model[j+3],local=1
  if(t<1){
   const lag=compact?k*.09:orbit?(.14+.135*clamp(from[j]*.76,-1,1)+.08*k):.24*(q*.46+rand*.54)
   const step=clamp((t-lag)/(compact?.91:orbit?.65:.76),0,1)
   let f=step*step*step*(10+step*(6*step-15)),g=1-f
   local=f
   const flight=1-(2*f-1)**4
   let dx=from[j]*g+target[j]*f,dy=from[j+1]*g+target[j+1]*f,dz=from[j+2]*g+target[j+2]*f
   if(!compact){
    if(orbit){
     const n=bands[i],r=(n-2.5)*.17,x0=2.18*(rand-.5)
     const ph=x0*4.6+n*.79+theta*1.6
     dx+=flight*(x0+(f-.5)*.45-dx)
     dy+=flight*(r+.39*sin(ph)+orbitData[j]*.04-dy)
     dz+=flight*(.55*cos(ph)+.15*k-dz)
    }else{
     const angle=(studio?-1:1)*(theta+bands[i]*T/6+k*(studio?3.35:2.56)),rad=.075+.965*k
     dx+=flight*(cos(angle)*rad-dx+orbitData[j]*.035)
     dy+=flight*(sin(angle)*rad-dy+orbitData[j+1]*.035)
     dz+=flight*((rand-.5)*.55+rad*.48-dz)
    }
   }
   x=model[j]=dx;y=model[j+1]=dy;z=model[j+2]=dz
   strength=model[j+3]=from[j+3]*g+target[j+3]*f
   strength*=1-flight*.6
  }
  if(intro<1){
   let p=1-ease(clamp((intro-q*.23)/.77,0,1))
   x+=(orbit?.37:1.05)*p*orbitData[j];y+=p*(orbit?-.72+.32*k:orbitData[j+1]);z+=p*(k-.5)*1.5
   strength*=1-p
  }
  const zz=z*ca-x*sa,depth=zz*cb+y*sb
  let u=cx+scale*(x*ca+z*sa),v=cy+scale*(y*cb-zz*sb)
  if(push>.001||pulse>=0){
   const dx=u-px*w,dy=v-py*h,l=sqrt(dx*dx+dy*dy)*invScale
   let vec=push*max(0,1-l*2.9)**2*(1.37+k)
   if(pulse>=0)vec+=max(0,1-Math.abs(l-pulseT*1.85)*5)**2*(1-pulseT)*.34
   u+=dx*vec;v+=dy*vec
  }
  let weight=strength*(.81+.18*depth)
  if(scene>0&&scene<=3){
   let bright=scene===1?stateF[0]*.53+stateF[mask[i]]*(mask[i]===0?0:1):scene===2?stateP[i%3]:max(0,1-Math.abs(i%24-active[6]))
   if(scene===2&&i>=total-3500)bright=.02+.87*max(0,1-4*Math.abs(y-((time*.66)%1.48-.74)))
   weight*=1+local*((scene===3?.26:.21)+bright*(scene===3?2:1.8)-1)
  }else if(!scene&&i>=51408&&i<59958)weight*=.58
  if(u<1||v<1||u>=w-2||v>=h-2||weight<.003)continue
  const ix=u|0,iy=v|0,p=iy*w+ix,sx=u-ix,sy=v-iy
  const density=min(5.6,size*size*1.8)*weight*(scene===0?1.26:1.04)
  alpha[p]+=density*(1-sx)*(1-sy);alpha[p+1]+=density*sx*(1-sy)
  alpha[p+w]+=density*(1-sx)*sy;alpha[p+w+1]+=density*sx*sy
 }
 for(let i=0;i<alpha.length;i++){
   const d=alpha[i]
   if(d>.004)pixels[i]=0x00f4fbff|(min(255,310*d/(.49+d))<<24)
 }
 ctx.putImageData(raster,0,0)
}
function paint(now){
 const settling=retreat||bud!==bloomGoal||active[6]!==week||stateF[feature]!==1||stateP[level]!==1||push>.001||pulse>=0
 if(vis&&(dirty||settling||!displayed||start>=0||playing&&!drag&&now-prev>=21)){
  draw(now);dirty=false;prev=now
 }
 requestAnimationFrame(paint)
}
update();fit();requestAnimationFrame(paint)
