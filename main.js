const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const pinned=matchMedia('(min-width:761px) and (min-height:641px) and (prefers-reduced-motion:no-preference)')
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const header=$('header'), toggle=$('.menu'), links=all('nav a')
function menu(open){
 header.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu')
 if(open) links[0].focus({preventScroll:true})
}
toggle.onclick=()=>menu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)})
document.addEventListener('focusin',e=>{if(!header.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && header.classList.contains('open')){menu(false);toggle.focus()}
})
// Two fans of lines follow the curve of the picture strip.
const strands=$('.strands')
for(const side of [0,1])for(let i=0;i<25;i++){
 const p=document.createElementNS('http://www.w3.org/2000/svg','path')
 p.setAttribute('d','M -115 '+(135+i*10)+' C '+(270-i*12)+' '+(175+i*7)+' '+(115+i*5)+' '+(687-i*9)+' 700 713')
 p.setAttribute('opacity',.17+i*.006)
 if(side)p.setAttribute('transform','translate(1440,0) scale(-1,1)')
 p.setAttribute('pathLength',1)
 p.style.animationDelay=i*16+'ms'
 strands.append(p)
}
const bar=()=>header.offsetHeight
const reel=$('.reel'),cards=all('.reel button'),pitch=$('.pitch')
let w=0,space=0,offset=0,aim=0,frame=0,slide=0
cards.forEach(c=>c.firstChild.style.setProperty('--delay',(.24+Math.abs(c.dataset.pos)*.065)+'s'))
function position(){
 frame=0
 const target=aim-slide*(w+space)
 offset+=(target-offset)*(reduce.matches?1:.125)
 const amount=reduce.matches?0:clamp(scrollY/(innerHeight*.68))
 const bend=1-amount*.97
 const spacing=w+space
 const radius=spacing*6.35
 cards.forEach(c=>{
  const i=Number(c.dataset.pos)+offset/spacing
  const ang=clamp(i,-3.2,3.2)/6.35
  const x=i*spacing*(1-bend)+(Math.sin(ang)*radius+(i-clamp(i,-3.2,3.2))*spacing)*bend
  const y=(Math.cos(ang)-1)*radius*bend
  c.style.transform='translate3d(calc(-50% + '+x+'px),'+y+'px,0) rotate('+(-ang*bend)+'rad)'
 })
 if(Math.abs(offset-target)>.1)frame=requestAnimationFrame(position)
}
function animate(){if(!frame)frame=requestAnimationFrame(position)}
let origin
reel.addEventListener('touchstart',e=>{origin=e.touches[0]},{passive:true})
reel.addEventListener('touchend',e=>{
 if(!origin)return
 const dx=e.changedTouches[0].clientX-origin.clientX
 const dy=e.changedTouches[0].clientY-origin.clientY
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){
  slide=clamp(slide-Math.sign(dx),-2,2)
  animate()
 }
},{passive:true})
cards.forEach(card=>card.addEventListener('focus',()=>{
 if(!card.matches(':focus-visible'))return
 slide=clamp(Number(card.dataset.pos),-2,2)
 animate()
}))
reel.onpointermove=e=>{
 if(e.pointerType==='mouse'&&!reduce.matches){
  aim=(.5-e.clientX/innerWidth)*w*.28
  animate()
 }
}
reel.onpointerleave=()=>{aim=0;animate()}
const lightbox=$('dialog'), large=$('.viewer img')
let selected=0
function showPhoto(i){
 selected=(i+cards.length)%cards.length
 const photo=cards[selected].querySelector('img')
 large.src=photo.src
 large.alt=photo.alt
 $('.viewer p').textContent=photo.alt
 if(!lightbox.open)lightbox.showModal()
 if(!reduce.matches)large.animate([{opacity:.2,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'})
}
cards.forEach((card,i)=>card.onclick=()=>showPhoto(i))
$('.close').onclick=()=>lightbox.close()
$('.prev').onclick=()=>showPhoto(selected-1)
$('.next').onclick=()=>showPhoto(selected+1)
lightbox.onclick=e=>{if(e.target===$('.viewer'))lightbox.close()}
lightbox.onkeydown=e=>{
 if(e.key==='ArrowRight')showPhoto(selected+1)
 if(e.key==='ArrowLeft')showPhoto(selected-1)
}
let touch
lightbox.ontouchstart=e=>touch=e.touches[0]
lightbox.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-touch.clientX
 if(Math.abs(dx)>52)showPhoto(selected-Math.sign(dx))
}
const para=$('.mission p')
for(const node of [...para.childNodes]){
 if(node.nodeType!==3)continue
 node.replaceWith(...node.textContent.split(/(\s+)/).map(t=>{
   if(!t.trim())return t
   const el=document.createElement('span')
   el.textContent=t
   return el
 }))
}
const words=all('.mission span'), benefits=$('#benefits'),choices=all('article button'),figures=all('.stack figure')
let current=-1,manual=false
function activate(i){
 if(i===current)return
 current=i
 choices.forEach((b,j)=>{
  b.setAttribute('aria-expanded',j===i?'true':'false')
  figures[j].classList.toggle('away',j<i)
  figures[j].setAttribute('aria-hidden',j===i?'false':'true')
  b.closest('article').lastElementChild.setAttribute('aria-hidden',j!==i?'true':'false')
 })
}
choices.forEach((b,i)=>b.onclick=()=>{
 activate(i)
 if(!pinned.matches)return
 manual=true
 const rect=benefits.getBoundingClientRect()
 window.scrollTo({top:scrollY+rect.top-bar()+i*(rect.height-innerHeight+bar())/3,behavior:'auto'})
})
for(const ev of ['wheel','touchstart','keydown','pointerdown'])addEventListener(ev,()=>manual=false,{passive:true})
activate(0)
const boxes=all('.check input'),reset=$('.reset')
function result(){
 const count=boxes.filter(b=>b.checked).length
 $('output').textContent=count===boxes.length?'You meet all six criteria.':count+' of 6 checked'
 reset.hidden=count===0
}
boxes.forEach(b=>b.onchange=result)
reset.onclick=()=>{boxes.forEach(b=>b.checked=false);result();boxes[0].focus({preventScroll:true})}
result()
// The points form the national outline. Each ripple runs only while the map is visible.
const canvas=$('canvas'),ctx=canvas.getContext('2d')
const shape=new Path2D('M'+outline.join(' L')+' Z'),dots=[]
for(let y=5;y<460;y+=9)for(let x=6;x<550;x+=9)if(ctx.isPointInPath(shape,x,y))dots.push([x,y])
ctx.scale(2,2)
let pinX=272,pinY=220,mapFrame=0,inside=false
canvas.onpointermove=e=>{
 const b=canvas.getBoundingClientRect()
 pinX=550*(e.clientX-b.left)/b.width
 pinY=460*(e.clientY-b.top)/b.height
}
function paint(t=0){
 ctx.clearRect(0,0,550,460)
 ctx.fillStyle='#00492d'
 ctx.beginPath()
 for(const [x,y] of dots){
  const d=Math.hypot(x-pinX,y-pinY)
  const radius=reduce.matches?2.95:2.75+.98*Math.sin(d*.046-t*.0027)
  ctx.moveTo(x+radius,y)
  ctx.arc(x,y,radius,0,Math.PI*2)
 }
 ctx.fill()
 if(inside&&!reduce.matches)mapFrame=requestAnimationFrame(paint)
}
paint()
new IntersectionObserver(([entry])=>{
 inside=entry.isIntersecting
 cancelAnimationFrame(mapFrame)
 if(inside)paint(performance.now())
}).observe(canvas)
let scheduled=false
const ending=$('.ending img'), anchors=links.map(link=>$(link.hash))
function scrollScene(){
 scheduled=false
 const y=scrollY,h=innerHeight
 header.classList.toggle('fixed',y>25)
 const active=anchors.findLastIndex(a=>a.getBoundingClientRect().top<h*.38)
 links.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 if(!reduce.matches){
  if(y<h*1.7){
   animate()
   pitch.style.transform='translateY('+Math.min(y*.14,100)+'px) scale('+(1-.085*clamp(y/h))+')'
   pitch.style.opacity=1-clamp((y/h-.16)*2.35)
  }
  const text=para.getBoundingClientRect()
  if(text.top<h&&text.bottom>0){
   const pr=clamp((h*.93-text.top)/(text.height*.82+h*.26))
   words.forEach((s,i)=>s.style.opacity=.28+.72*clamp(pr*(words.length+3)-i,0,1))
  }
  const close=ending.parentNode.getBoundingClientRect()
  if(close.top<h)ending.style.transform='translateY('+((close.top+close.height/2)/h-.5)*14+'%)'
 }
 if(pinned.matches&&!manual){
  const rect=benefits.getBoundingClientRect()
  activate(Math.round(clamp((bar()-rect.top)/(rect.height-h+bar()))*3))
 }
}
function resize(){
 if(innerWidth>760)slide=0
 w=cards[0].offsetWidth
 space=innerWidth<760?12:innerWidth*.011
 position()
 scrollScene()
}
window.addEventListener('resize',resize)
window.addEventListener('scroll',()=>{if(!scheduled)requestAnimationFrame(scrollScene);scheduled=true},{passive:true})
resize()
