// The map and the orthographic camera use the same ground coordinates.
// One short-lived controller owns pointer capture, keyboard state and travel.
let leaveWalk
function explore(town=false){
 const locations=town?[
  [25,40,homes[s.home],()=>visit(4)],[78,41,'Training',()=>visit(0)],
  [25,59,'Tavern',()=>visit(2)],[50,48,'Dirty Alley',dirtyAlley],
  [75,59,'Blacksmith',()=>visit(1)],[24,79,'Stables',()=>visit(3)],
  [77,79,'Market',social],[49,71,'Well',()=>wanderer(town)]
 ]:[
  [50,38,'Monthly cups',tournaments],[50,56,'Weekly games',weeklyGames],
  [50,78,'Training',training],[24,47,'Rivals',league],[78,63,'Herald',()=>wanderer(town)]
 ]
 const secret=town?[10,70]:[88,40]
 locations.push([...secret,'✦',()=>findSecret(town)])
 const map=town?'village':'lists'
 page({place:map,walker:outfit(2)},()=>`<div class="location-map walk-map">
 <img src="${town?'art/village.webp':'art/lists.webp'}" alt="">
 <div id="trail-head">${portrait(s.hero)}</div></div>
 <div class="wander">
 ${btn('‹ Leave',town?village:()=>hub(),'walk-back')}
 ${btn(town?'Arena ›':'Village ›',()=>explore(!town),'walk-change')}
 ${locations.map(([x,y,label],j)=>btn(label,()=>walkTo(j),'waypoint')).join('')}
 <div class="joystick" aria-hidden="true"><i></i></div>
 <div class="walk-use">${btn('Explore',()=>interact())}</div>
 <small class="walk-hint">Drag the stick or tap a place · WASD + Enter</small></div>`)
 const pad=main.querySelector('.joystick'),knob=pad.firstChild,avatar=main.querySelector('#trail-head')
 const signs=[...main.querySelectorAll('.waypoint')],use=main.querySelector('.walk-use button')
 signs.forEach((button,n)=>{
  const [x,y]=locations[n]
  button.style.left=x+'%'
  button.style.top=y-8+'%'
 })
 const controller=new AbortController(),keys=new Set()
 let x=50,y=town?62:67,dx=0,dy=0,dest=null,nearest=-1,previous,step=0,yaw=0,pointer=null
 function walkTo(j){
  if(nearest===j)return interact()
  dest=locations[j]
 }
 function interact(){
  if(nearest>=0)locations[nearest][3]()
 }
 function listen(el,type,fn){el.addEventListener(type,fn,{signal:controller.signal})}
 function stick(e){
  if(pointer!==e.pointerId)return
  const rect=pad.getBoundingClientRect()
  dx=(e.clientX-rect.x-rect.width/2)/(rect.width*.32)
  dy=(e.clientY-rect.y-rect.height/2)/(rect.height*.32)
  const radius=Math.max(1,Math.hypot(dx,dy))
  dx/=radius;dy/=radius
  knob.style.translate=dx*88+'% '+dy*88+'%'
 }
 function stop(){
  pointer=null;dx=dy=0;keys.clear();knob.style.translate='0 0'
 }
 listen(pad,'pointerdown',e=>{
  if(pointer!==null)return
  dest=null;pointer=e.pointerId
  pad.setPointerCapture(pointer);stick(e)
 })
 listen(pad,'pointermove',stick)
 listen(pad,'lostpointercapture',stop)
 listen(window,'blur',stop)
 listen(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const key=e.key.toLowerCase()
  if(key==='enter'&&document.activeElement===document.body){e.preventDefault();if(!e.repeat)interact();return}
  if(!['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(key))return
  e.preventDefault()
  document.activeElement?.blur()
  keys.add(key)
  dest=null
 })
 listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 function travel(now){
  const dt=previous?Math.min(.06,(now-previous)/1000):0
  previous=now
  let vx=dx+down('d','arrowright')-down('a','arrowleft')
  let vy=dy+down('s','arrowdown')-down('w','arrowup')
  const aspect=innerWidth/innerHeight
  const stride=dt*32*Math.max(1,aspect*.8)
  if(dest){
   vx=(dest[0]-x)*aspect;vy=dest[1]-y
   if(Math.hypot(vx,vy)<=stride){[x,y]=dest;dest=null;vx=vy=0}
  }
  const length=Math.hypot(vx,vy)
  if(length>.08){
   const unit=stride/Math.max(1,length)
   x=Math.max(6,Math.min(94,x+unit*vx/aspect))
   y=Math.max(33,Math.min(85,y+unit*vy))
   yaw=Math.atan2(vx,vy);step+=dt*1.85
  }
  let closest=-1,distance=9
  locations.forEach(([u,v],j)=>{
   const d=Math.hypot((u-x)*Math.max(.56,aspect),v-y)
   if(d<distance){closest=j;distance=d}
  })
  if(closest!==nearest||!dt){
   nearest=closest
   signs.forEach((el,j)=>el.classList.toggle('here',j===nearest))
   use.disabled=nearest<0
   use.textContent=nearest<0?'Walk closer':nearest===locations.length-1?'Search here':locations[nearest][2]+' ›'
  }
  avatar.style.left=x+'%';avatar.style.top=y+'%'
  districts3D.walk({x,y,yaw,step:length>.08?step:0})
  frame=requestAnimationFrame(travel)
 }
 leaveWalk=()=>controller.abort()
 travel(performance.now())
}
// Keep the visitor and their offer stable through a reload or a district change.
function wanderer(town){
 const offers=[
  ['The bard','“My lute has lost a string. Can you help me finish this ballad?”',
   ['Sing along · +5 joy','joy',5],['Pass the hat · +4g','gold',4]],
  ['The village cook','“My turnip pies never go stale. They start that way.”',
   ['Try a pie · +10 energy','energy',10],['Help deliver pies · +2 fame','fame',2]],
  ['The armourer','“My apprentice has forged a spoon the size of a lance.”',
   ['Sell it to the tavern · +6g','gold',6],['Melt it down · +2 ore','ore',2]]
 ]
 if(s.visitor?.week!==s.week){
  s.visitor={week:s.week,id:roll(offers.length)}
  save()
 }
 const guest=s.visitor,[name,line,...choices]=offers[guest.id]
 function accept([label,key,amount]){
  if(guest.result)return
  if(key==='ore')s.forge.ore+=amount
  else if(key==='fame')s.estate.fame+=amount
  else if(key==='gold')s.gold+=amount
  else s[key]=cap(s[key]+amount)
  guest.result=label
  save()
  wanderer(town)
 }
 page({place:'challenger',hero:{skin:guest.id,coat:guest.id+1,hair:2}},()=>`<h2>${name}</h2>
 <p>${guest.result?guest.result+'. Come back next week.':line}</p>
 ${guest.result?'':choices.map(choice=>btn(choice[0],()=>accept(choice),'red')).join('')}
 ${btn('Back to the path',()=>explore(town))}`)
}
function findSecret(town){
 const name=town?'Smuggler’s orchard':'Forgotten armoury'
 const key=town?'orchard':'armoury'
 const seen=s[key]===s.week
 page(town?'garden':'forge',()=>`<h2>${name}</h2>
 <p>${seen?'You searched here already. Return next week.':town?'A goose guards a suspiciously large basket of apples.':'A travelling smith offers you the pick of a rusty heap.'}</p>
 ${seen?'':btn(town?'Search the basket':'Search the scrap',()=>{
  const amount=1+roll(3)
  s[key]=s.week
  if(town)s.energy=cap(s.energy+amount*5)
  else s.forge.ore+=amount
  const found=town?'Apples · +'+amount*5+' energy':'Salvage · +'+amount+' ore'
  remember(key,name,'Discovered while exploring.')
  save()
  page(town?'garden':'forge',()=>'<h2>'+found+'</h2>'+btn('Back to the path',()=>explore(town)))
 },'red')}
 ${btn('Back to the path',()=>explore(town))}`)
}
