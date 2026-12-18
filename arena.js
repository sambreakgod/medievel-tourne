const effects=['Reduces wind drift','Steadies your aim','Adds strike damage','Improves edge tolerance','Reduces sprint fatigue']
function results(i,entry,msg){
 const a=s.stats[i]
 page(()=>`<h3>${sports[i]} · ${entry.name}</h3>
 <h2>${entry.win?'Victory!':'Defeat'}</h2>
 <div class="row player"><span>${escapeText(s.hero.name)}</span><span>${entry.score} vs ${entry.target}</span></div>
 <hr><p>${entry.rounds.join(' · ')}</p>
 <small>Personal best · ${a.best}</small><div class="note">${msg}</div>
 <div class="stack">${btn('Continue',()=>hub(),'red')}${btn('Leaderboard',()=>board(i))}</div>`)
 if(entry.win){
  const panel=main.firstChild
  panel.classList.add('champ')
  for(let n=0;n<32;n++){
   const bit=document.createElement('i')
   bit.style.cssText='left:'+Math.random()*98+'%;background:'+['#e23a4a','#ffbe27','#148674'][n%3]+';animation-delay:'+Math.random()*.65+'s'
   panel.append(bit)
  }
  ;[523,659,784,1047].forEach((hz,n)=>setTimeout(()=>beep(hz),n*110))
 }
}
function board(i){
 const a=s.stats[i]
 const rows=rivals.map((name,j)=>({name,score:difficulty(j)}))
 if(a.history?.length)rows.push({name:escapeText(s.hero.name)+' (best)',score:a.best})
 rows.sort((x,y)=>y.score-x.score)
 page(()=>`<h2>${sports[i]}</h2><h3>Local leaderboard</h3>
 <p>Your best against current rival scores</p>
 ${rows.map((r,n)=>`<div class="row fixture player"><span>${n+1}. ${r.name}</span><span>${r.score}</span></div>`).join('')}
 <hr><h3>Recent tournaments</h3>
 ${a.history?.map(e=>`<p>${e.name} · ${e.win?'Win':'Loss'}<br><small>Season ${1+Math.floor(e.week/12)}, W${1+e.week%12} · ${e.score} vs ${e.target}</small></p>`).join('')||'<p>No scores yet.</p>'}
 ${btn('Back',()=>sport(i))}`)
}

function play(i,practice=false){
 const a=s.stats[i],level=a.item,target=difficulty(a.rank),extra=bonus(a)
 const tips=[
  'Drag left and down anywhere to draw. Follow the dots and release to shoot. Lead the moving target.',
  'Balance with Low, Mid or High. Match the shield, then strike as the horses meet.',
  'Attack an opening. Block or dodge a red strike, then counter. First to two bouts wins.',
  'Swipe up and right to throw. Adjust the throw until the blade faces forward at impact.',
  'Jump each fence and sprint to the finish. Save stamina for the final stretch.'
 ]
 page(()=>`<div class="row"><h2>${sports[i]}</h2><small>${practice?'Practice':tiers[a.rank]}</small></div>
 <p>${tips[i]}</p><div id="round"></div>
 <canvas id="arena" width="320" height="180"></canvas><div id="readout" aria-live="polite"></div>
 <div class="stack" id="controls"></div>${practice?'<hr>'+btn('Leave practice',()=>sport(i)):''}`)
 const canvas=document.querySelector('#arena'),c=canvas.getContext('2d')
 const controls=document.querySelector('#controls'),readout=document.querySelector('#readout')
 // Keep a drag from suppressing the next button tap on touch browsers.
 canvas.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})
 const base=actions.length, scores=[]
 const ink='#30213d',red='#d13147',gold='#ffcc39',white='#fff2c9',brown='#874032',blue='#2964a3',green='#298853'
 const coat=coats[s.hero.coat],skin=complexions[s.hero.skin]
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function line(x,y,X,Y,color,width=1){
  const count=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1
  for(let n=0;n<=count;n++)rect(x+(X-x)*n/count,y+(Y-y)*n/count,width,width,color)
 }
 function disc(x,y,r,color){
  for(let j=-r;j<=r;j++){let d=Math.floor(Math.sqrt(r*r-j*j));rect(x-d,y+j,d*2+1,1,color)}
 }
 function label(str,x,y,color=ink){
  c.textAlign='center';c.font='17px Jersey';c.fillStyle=color;c.fillText(str,x,y)
 }
 function meter(x,y,value,color,w=80){
  rect(x,y,w,8,ink);rect(x+2,y+2,(w-4)*clamp(value/100,0,1),4,color)
 }
 function field(t,scroll=0){
  rect(0,0,320,180,'#86dafa')
  for(let j=0;j<7;j++){
   let x=(j*61+430-scroll*.07)%420-30,y=30+13*Math.sin(j*7)
   rect(x,y,39,7,white);rect(x+6,y-5,22,6,white)
   disc(j*56,99,42+j%3*6,'#5fa59b')
  }
  for(let x=0;x<=320;x+=80){
   rect(x,47,3,55,brown);rect(x+3,47,19,11,x%160?red:blue);rect(x+3,47,19,2,gold)
  }
  rect(0,85,320,35,'#624050')
  for(let j=0;j<33;j++){
   const x=j*10,y=87+Math.round(2*Math.sin(j*42+t*5))
   rect(x,y,8,13,[red,blue,white,green,gold][j%5]);rect(x+1,y-6,6,7,j%3?'#f5b577':'#b97551')
   rect(x,y-7,8,3,ink);rect(x+2,y-3,1,1,ink);rect(x+5,y-3,1,1,ink)
  }
  rect(0,100,320,15,brown);rect(0,101,320,3,'#da8e54')
  rect(0,115,320,65,'#8fbf48');rect(0,126,320,44,'#efb969')
  for(let j=0;j<50;j++)rect((j*67+2000-scroll)%330-8,128+j*13%41,6,2,'#d99a52')
 }
 function knight(x,y,dir,color,pose=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
  rect(-8,-13,6,13,ink);rect(3,-13,6,13,ink)
  rect(-10,-27,20,17,ink);rect(-8,-25,16,12,color);rect(-2,-24,4,11,gold)
  rect(-9,-42,18,16,ink);rect(-7,-40,14,11,'#bdcde1')
  rect(-3,-36,12,4,ink);rect(3,-35,2,2,white)
  rect(-8,-44,8,4,color);rect(-13,-43,7,7,color)
  line(3,-22,12,-19+pose,ink,5);rect(11,-20+pose,4,4,dir===1?skin:'#fab978')
  c.restore()
 }
 function horse(x,y,dir,color,t,hide=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
  for(let n=0;n<4;n++){
   const dx=n<2?-13:12
   line(dx,-16,dx+Math.sin(17*t+n*4)*9,-4+Math.cos(t*17+n*4)*3,ink,4)
  }
  rect(-22,-30,43,18,ink);rect(-20,-28,38,13,brown);rect(-12,-30,22,15,color)
  rect(13,-42,13,23,ink);rect(16,-40,9,18,brown);rect(19,-39,15,10,ink)
  rect(22,-37,10,6,brown);rect(23,-36,2,2,white);rect(18,-46,4,6,ink)
  line(-22,-28,-30,-16+Math.sin(t*14)*3,ink,5)
  if(!hide)knight(0,-21,1,color)
  c.restore()
 }
 let turn=0,elapsed=0,last,draw,done=false,shootout=false
 function status(text){if(readout.textContent!==text)readout.textContent=text}
 function buttons(html){controls.innerHTML=html}
 function tick(now){
  if(done)return
  const dt=clamp((now-last)/1000,0,.05)
  last=now;elapsed+=dt
  draw(elapsed,dt)
  if(!done)frame=requestAnimationFrame(tick)
 }
 function next(){
  actions.length=base
  done=false;elapsed=0;last=performance.now()
  canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null
  document.querySelector('#round').textContent=(shootout?'Shootout':i===4?'Steeplechase':'Round '+(turn+1)+'/3')+' · '+(practice?'No cost':'Beat '+target+' · Bonus +'+extra)
  buttons('');status('')
  draw=[projectile,joust,duel,projectile,race][i]()
  tick(last)
 }
 function end(value,message){
  if(done)return
  done=true;cancelAnimationFrame(frame)
  const points=clamp(Math.round(value),0,100)
  scores.push(points);turn++
  beep(points>=60?740:185)
  status(message+' · '+points+' pts')
  const wins=scores.filter(v=>v===100).length
  const complete=i===4||(i===2?Math.max(wins,turn-wins)===2:turn>=3)
  let avg=Math.round(scores.slice(0,3).reduce((n,v)=>n+v,0)/Math.min(turn,3))
  if(i===2)avg=wins===2?100:0
  if(shootout)avg=target-extra+(points>=60?1:-1)
  const tied=!practice&&i===0&&!shootout&&turn===3&&avg+extra===target
  if(tied){shootout=true;status('Tied! Score 60+ on one last arrow.')}
  buttons(btn(tied?'Shootout':complete?'Results':'Next round',()=>{
   if(tied||!complete)return next()
   if(practice)return sport(i,'Practice score '+avg+' · No time or energy spent.')
   finish(i,avg*3,scores.map((v,j)=>i===2?(v?'Won':'Lost'):(j===3?'Tie-break ':'')+v+' pts'))
  },'red'))
 }
 function projectile(){
  const axe=i===3,tx=232+turn*17,origin=61
  const wind=axe?0:[22,-30,38,-42][turn]*(1-.17*level)
  let drag,shot,flight=0,heavy=false
  const targetY=t=>axe?99:98+(turn?20:0)*Math.sin(t*1.8+turn)
  function point(e){
   const r=canvas.getBoundingClientRect()
   return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*180/r.height]
  }
  function aim(e){
   if(!drag||e.pointerId!==drag.id)return
   const [x,y]=point(e),dir=axe?1:-1
   drag.dx=clamp((x-drag.x)*dir,0,142)
   drag.dy=clamp((drag.y-y)*dir,-12,100)
  }
  canvas.onpointerdown=e=>{
   if(done||shot||drag)return
   const [x,y]=point(e)
   canvas.setPointerCapture(e.pointerId)
   drag={x,y,id:e.pointerId,dx:0,dy:0}
  }
  canvas.onpointermove=aim
  canvas.onpointercancel=()=>drag=null
  canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   aim(e)
   if(drag.dx>=25){shot=drag;beep(330);buttons('')}
   drag=null
  }
  if(axe)buttons(btn('Light axe · Switch weight',()=>{
   if(shot||drag)return
   heavy=!heavy
   controls.firstChild.textContent=(heavy?'Heavy':'Light')+' axe · Switch weight'
  }))
  function path(p,t){
   const k=heavy?2.35:2.8
   return {x:origin+p.dx*k*t+wind*t*t/2,y:114-p.dy*k*t+125*t*t,
    angle:axe?t*(heavy?7:10):Math.atan2(250*t-p.dy*k,p.dx*k+wind*t)}
  }
  function weapon(x,y,angle){
   c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle)
   if(axe){
    rect(-10,-2,17,4,ink);rect(-10,-1,16,2,brown)
    rect(2,-7,7,14,ink);rect(4,-6,4,12,'#c9deeb');rect(7,-5,2,10,white)
   }else{
    rect(-26,0,26,2,ink);rect(-26,-2,5,6,red);line(-5,-3,0,0,ink,2);line(-5,3,0,0,ink,2)
   }
   c.restore()
  }
  return (t,dt)=>{
   field(t)
   const cy=Math.round(targetY(t))
   rect(tx-3,cy,6,162-cy,brown)
   ;[ink,white,red,white,red,gold].forEach((v,j)=>disc(tx,cy,[32,30,24,18,12,6][j],v))
   label((tx-origin)/10+' m',tx,26)
   label(axe?(heavy?'Heavy · slow spin':'Light · fast spin'):'Wind '+(wind>0?'→ ':'← ')+Math.round(Math.abs(wind)),68,26)
   const p=drag||shot
   knight(39,145,1,coat,-8)
   if(!axe){
    const pull=drag?drag.dx*.15:0
    for(const d of [-1,1]){
     line(61,115,55,115+d*21,brown,3)
     line(55,115+d*21,53-pull,115,ink)
    }
   }
   if(!p){
    weapon(origin,114,axe?-1:-.25)
    status(axe?'Swipe ↗ from the lower left. Hold to preview.':'Pull ↙ from the right side. Hold to preview.')
    return
   }
   if(!shot){
    let q=path(p,0)
    for(let z=0;z<1.6;z+=.035){
     q=path(p,z)
     if(q.x>=tx||q.y>161)break
     rect(q.x,q.y,3,3,ink);rect(q.x,q.y,2,2,white)
    }
    weapon(origin-(axe?0:p.dx*.15),114,path(p,0).angle)
    const edge=Math.cos(q.angle)
    status(p.dx<25?'Draw farther':Math.round(p.dx/1.42)+'% power · '+(axe?(edge>.6?'Blade ready':'Rotate more or less'):'Release to shoot'))
    return
   }
   const prev=path(p,flight)
   flight+=dt
   let q=path(p,flight)
   if(q.x>=tx)q=path(p,flight-dt+dt*(tx-prev.x)/(q.x-prev.x))
   weapon(q.x,q.y,q.angle)
   status('In flight…')
   if(q.x>=tx-.02||q.y>161||flight>2.5){
    const miss=Math.abs(q.y-cy)
    const edge=axe?Math.max(0,.65-level*.12-Math.cos(q.angle))*32:0
    const score=q.x<tx-.02||miss>32?0:100-2.8*miss-edge
    end(score,score<=0?'Miss':edge>10?'Glancing blow':miss<6?'Bullseye!':'Hit')
   }
  }
 }
 function joust(){
  let stance=1,strike=null,impact=null,points=0,start=null
  const zone=[1,0,2][turn],names=['Low','Mid','High']
  buttons('<div class="row">'+names.map((name,n)=>btn(name,()=>{
   if(impact!==null||strike!==null)return
   stance=n
   controls.querySelectorAll('.row button').forEach((b,j)=>b.classList.toggle('chosen',j===n))
  },n===1?'chosen':'')).join('')+'</div>'+btn('Charge',()=>{
   if(start===null){start=elapsed;controls.lastChild.textContent='Strike'}
   else if(strike===null&&impact===null)strike=elapsed-start
  },'red'))
  const meet=2.4-turn*.25
  return t=>{
   const u=start===null?0:t-start
   const travel=Math.min(1,u/meet)
   const sway=Math.sin(u*7)*(6-level*1.6)
   const aim=111-stance*12+sway,shield=111-zone*12
   if(u>=meet&&impact===null){
    impact=t
    points=strike===null?0:clamp(100-Math.abs(strike-meet)*155-Math.abs(aim-shield)*4,0,100)
    beep(125)
   }
   const after=impact===null?0:t-impact
   field(t)
   const x=36+83*travel,r=320-x
   label('Shield · '+names[zone],160,26)
   meter(60,38,100*travel,travel>.82?green:gold,200)
   horse(r,143,-1,blue,u,points>68)
   if(points>68)knight(r+after*90,122-115*after+210*after*after,-1,blue)
   rect(r-23,shield-12,15,25,ink);rect(r-21,shield-10,11,21,blue);rect(r-22,shield-2,13,5,gold)
   rect(0,132,320,6,brown)
   horse(x,157,1,coat,u)
   line(x+11,117,x+40,(117+aim)/2,brown,4)
   if(impact===null||points<40)line(x+40,(117+aim)/2,x+61,aim,brown,4)
   else line(x+42,aim-after*30,x+62,aim+after*75,gold,4)
   status(strike!==null?'Lance set!':travel>.82?'Strike now!':'Choose '+names[zone]+' · Strike in the green')
   if(after>.72)end(points,points>68?'Unhorsed!':points>=40?'Lance shattered':'Glancing pass')
  }
 }
 function duel(){
  let hp=100,enemy=100,energy=100,phase='Ready',until=0,flash='',swing=0
  const styles=['Brawler','Fencer','Guardian'],style=(turn+a.rank)%3
  function state(name,time){phase=name;until=elapsed+time}
  function act(move){
   if(phase==='Ready'){state('Opening',.94);buttons('<div class="grid">'+['Attack','Block','Dodge','Counter'].map(m=>btn(m,()=>act(m))).join('')+'</div>');return}
   if(elapsed<swing||done)return
   const cost={Attack:24,Block:10,Dodge:19,Counter:16}[move]
   if(energy<cost){flash='Exhausted';return}
   energy-=cost;swing=elapsed+.25;flash=move
   if(move==='Attack'&&phase==='Opening'){
    enemy-=24+4*level;state('Guard',.42)
   }else if(phase==='Strike'&&(move==='Block'||move==='Dodge')){
    if(move==='Block')hp-=5
    state('Counter now',.95)
   }else if(move==='Counter'&&phase==='Counter now'){
    enemy-=42+level*4;state('Guard',.45)
   }else flash='Miss'
  }
  buttons(btn('Fight',()=>act('Start'),'red'))
  return (t,dt)=>{
   energy=Math.min(100,energy+dt*17)
   if(t>=until&&phase!=='Ready'){
    if(phase==='Strike'){hp-=style===0?38:30;beep(140);state('Opening',style===2?.55:.94)}
    else if(phase==='Counter now')state('Opening',.8)
    else if(phase==='Guard')state('Strike',style===1?.74:1.05)
    else state('Guard',style===2?1:.48)
   }
   field(t);meter(20,13,hp,green);meter(220,13,enemy,red);meter(20,25,energy,gold)
   if(phase==='Strike')meter(120,64,100*(until-t)/(style===1?.74:1.05),red)
   label(styles[style],258,38)
   const attack=t<swing,threat=phase==='Strike'
   rect(98,39,124,23,threat?red:ink);label(phase,160,56,white)
   const x=attack&&flash==='Dodge'?84:attack?141:121,r=threat?184:202
   knight(x,146,1,coat);knight(r,146,-1,blue)
   line(x+13,127,x+(attack?48:27),attack?118:91,ink,5)
   line(x+14,127,x+(attack?49:28),attack?118:91,white,2)
   line(r-13,127,r-(threat?46:25),threat?119:89,threat?red:ink,4)
   if(attack&&flash==='Block')disc(x+14,123,12,gold)
   status(phase+' · '+(attack?flash+' · ':'')+'Health '+Math.max(0,hp)+' · Stamina '+Math.floor(energy))
   if(enemy<=0||hp<=0)end(enemy<=0?100:0,enemy<=0?'Bout won':'Bout lost')
  }
 }
 function race(){
  const fences=[215,455,710],length=925
  let start=null,jump=-2,sprint=-2,stamina=100,dist=0,checked=0,cleared=0,slow=-2
  buttons(btn('Start race',()=>{
   start=elapsed
   buttons('<div class="grid">'+btn('Jump',()=>{
    if(elapsed-jump>1&&stamina>=12){jump=elapsed;stamina-=12;beep(560)}
   },'red')+btn('Sprint',()=>{
    const cost=34-level*4
    if(elapsed-sprint>1.35&&stamina>=cost){sprint=elapsed;stamina-=cost}
   })+'</div>')
  },'red'))
  return (t,dt)=>{
   const u=start===null?0:t-start
   const height=42*Math.sin(Math.min(1,t-jump)*Math.PI)
   if(start!==null){
    dist+=dt*(t-slow<.65?53:t-sprint<1.35?164:118)
    stamina=Math.min(100,stamina+dt*6)
    if(dist>=fences[checked]){
     if(height>19){cleared++;beep(810)}
     else{slow=t;beep(130)}
     checked++
    }
   }
   field(t,dist)
   const finishX=78+length-dist
   for(let j=0;j<14;j++)rect(finishX,115+j*4,7,4,j%2?ink:white)
   const rivalsAt=[u*(123+a.rank*2),u*(116+a.rank*2)]
   rivalsAt.forEach((d,j)=>{
    const gap=Math.min(...fences.map(f=>Math.abs(f-d)))
    horse(78+d-dist+(j===0?30:-30)*Math.max(0,1-d/length),124+j*14-Math.max(0,34-gap*.62),1,j?green:blue,u)
   })
   for(const f of fences){
    const x=78+f-dist
    rect(x-3,144,7,20,brown);rect(x-6,142,13,6,red);rect(x-3,142,6,6,white)
   }
   horse(78,163-height,1,coat,u)
   meter(13,17,stamina,gold);label(Math.round(dist/length*100)+'% · '+cleared+'/3 clear',232,24)
   const gap=fences[checked]-dist
   status('Stamina '+Math.floor(stamina)+' · '+(t-slow<.65?'Clipped fence!':gap<95&&gap>26?'Jump now!':t-sprint<1.35?'Sprinting!':'Jump 12 · Sprint '+(34-level*4)))
   if(dist>=length){
    const place=rivalsAt.filter(d=>d>dist).length
    end(cleared*20+[40,22,5][place],['First!','Second','Third'][place])
   }
  }
 }
 next()
}
