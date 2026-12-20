const effects=['Reduces wind drift','Steadies your aim','Adds strike damage','Improves edge tolerance','Reduces sprint fatigue']
function results(i,entry,msg,opponent,replay,returning=false){
 const a=s.stats[i]
 const outcome=entry.win?'Victory!':entry.draw?'Draw':'Defeat'
 const l=a.league
 const ceremony=matchday('report'+i,i,opponent,entry.rank,forecast(entry.week))
 page({...ceremony,outcome},()=>`<div class="result ${entry.win?'won':entry.draw?'tied':'lost'}">
 <div class="result-scene">${scene(i)}${emblem(entry.win?6:entry.draw?8:9)}<h2>${outcome}</h2></div>
 <h3>${sports[i]} · ${entry.name}</h3>
 <div class="scoreline player">
 <div>${portrait(s.hero)}${escapeText(s.hero.name)}</div>
 <strong>${entry.score} <small>vs</small> ${entry.target}</strong>
 <div>${portrait(ceremony.guest)}${entry.rival}</div>
 </div>
 <div class="rounds">${entry.rounds.map(round=>'<span>'+round+'</span>').join('')}</div>
 <div class="payout">${!entry.final&&!entry.monthly&&!entry.invite&&!entry.challenge&&!entry.knockout?`<span>League #${placeOf(l)}</span><span>${l.rows[0].pts} pts</span>`:''}<span>Personal best · ${a.best}</span></div>
 <div class="note">${msg}</div></div>
 <div class="stack">${btn('Continue',()=>hub(),'red')}
 ${entry.knockout?btn('Final bracket',()=>bracket(s.lastDraw,()=>results(i,entry,msg,opponent,replay,true))):''}
 ${entry.win&&replay?btn('Slow-motion replay',()=>watchReplay(replay,()=>results(i,entry,msg,opponent,replay,true))):''}${btn('Leaderboard',()=>board(i))}</div>`)
 if(entry.win&&!returning){
  const panel=main.firstChild
  panel.classList.add('champ')
  for(let n=0;n<32;n++){
   const bit=document.createElement('i')
   bit.style.cssText='left:'+Math.random()*98+'%;background:'+['#e23a4a','#ffbe27','#148674'][n%3]+';animation-delay:'+Math.random()*.65+'s'
   panel.append(bit)
  }
  matchMusic('win',entry.rank??a.rank)
 }
}
function play(i,practice=false,trial=false,firstLeg=null,options={}){
 const {monthly=false,drill,brawl,ticket,onPractice=text=>sport(i,text,trial)}=options
 const a=s.stats[i],level=a.item,extra=bonus(a)
 const event=options.knockout!=null?knockoutEvent(s.draw):ticket?guestEvent(i,ticket):monthly?cupRules(i):eventRules(i,trial)
 if(!event)return hub('Challenge expired.')
 const target=event.target
 const [speed,endurance,jumping,temper]=horseStats(i)
 const twoLeg=!practice&&!drill&&!brawl&&(event.final||monthly||event.invite),tech=a.technique
 const assist=Math.min(1,handling(a)+gripBonus(a)),difficulty=drill?.difficulty||0
 const tips=[
  'Drag left and down anywhere to draw. Follow the dots and release to shoot. Lead the moving target.',
  'Balance with Low, Mid or High. Match the shield, then strike as the horses meet.',
  'Attack openings. Wait out feints. Block or dodge on Strike, then counter. Win two bouts.',
  'Swipe up and right to throw. Adjust the throw until the blade faces forward at impact.',
  'Jump each fence and sprint to the finish. Save stamina for the final stretch.'
 ]
 const fixture=!brawl&&!practice&&!drill
 const conditions=fixture?forecast():null
 const weather=conditions?.weather||'fair'
 const venueInfo=brawl?{place:'match',sport:i,hero:s.hero}:matchday('match',i,fixture?event.rival:null,a.rank,conditions)
 const context={...venueInfo,trial,brawl:!!brawl,breed:mount(i)?.type}
 page(context,()=>`<div class="brief"><div class="row">${tile(i)}<h2>${brawl?brawl.name:trial?trialNames[i]:sports[i]}</h2><small>${brawl?'1v1':drill?'Level '+drill.n:practice?'Practice':ticket?'Guest':monthly||options.knockout!=null?event.name:tiers[a.rank]}</small></div>
 <p>${brawl?'Attack an opening. Block or dodge each strike, then counter. One bout.':trial?trialTips[i]:drill&&i===2?'Attack openings, defend strikes, then counter. Win both bouts with health to spare.':tips[i]}</p><div id="round"></div></div>
 <canvas id="arena" width="640" height="360"></canvas><div class="commands"><div id="readout" aria-live="polite"></div>
 <div class="stack" id="controls"></div>${practice?'<hr>'+btn('Leave practice',()=>onPractice('')):''}</div>`)
 if(fixture&&firstLeg===null)matchMusic('entry',a.rank)
 const canvas=document.querySelector('#arena'),c=canvas.getContext('2d')
 const controls=document.querySelector('#controls'),readout=document.querySelector('#readout')
 // Keep a drag from suppressing the next button tap on touch browsers.
 canvas.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})
 const base=actions.length, scores=[], poses=[]
 const art=scenery(c,i,venueInfo.rank)
 const {rect,line,disc,shadow,poly,label,meter,field,knight,horse,shield:crest,sword,ink,red,gold,white,brown,blue,green,steel,silver}=art
 const coat=coats[s.hero.coat]
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 let turn=0,elapsed=0,last,draw,done=false,shootout=false
 function status(text){if(readout.textContent!==text)readout.textContent=text}
 function buttons(html){controls.innerHTML=html}
 function tick(now){
  if(done)return
  const dt=clamp((now-last)/1000,0,.05)
  last=now;elapsed+=dt
  draw(elapsed,dt)
  if(fixture){
   const pose=districts3D.currentPose()
   if(pose&&(done||!poses.length||elapsed-poses.at(-1).at>=.015)){
    poses.push({at:elapsed,pose})
    while(poses[0].at<elapsed-1.45)poses.shift()
    if(done&&poses.length>1&&scores.at(-1)>=(options.replay?.points??0)){
     options.replay={context,poses:poses.slice(),points:scores.at(-1)}
    }
   }
  }
  if(!done)frame=requestAnimationFrame(tick)
 }
 function next(){
  poses.length=0
  actions.length=base
  done=false;elapsed=0;last=performance.now()
  canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null
  document.querySelector('#round').textContent=(shootout?'Shootout':i===4?'Steeplechase':'Round '+(turn+1)+'/3')+' · '+(practice?'No cost':'Beat '+target+' · Bonus '+signedBonus(a))
  readout.classList.remove('round-end')
  buttons('');status('')
  if(trial){
   document.querySelector('#round').textContent=twoLeg?'First leg '+firstLeg+' · Beat '+target:practice?'Practice · No cost':'Beat '+target+' · Bonus '+signedBonus(a)
   draw=trialGame(i,{c,canvas,controls,buttons,status,end,tech,coat,art,drill,assist,weather})
  }else draw=[projectile,joust,duel,projectile,race][i]()
  if(drill){
   const progress=trial||i===4?'':(turn+1)+'/'+drill.count+' · '
   document.querySelector('#round').textContent=progress+'Pass '+targets(drill.n)[0]+' pts · '+(turn?'Avg '+Math.round(scores.reduce((x,y)=>x+y,0)/turn):'Training')
  }
  if(brawl)document.querySelector('#round').textContent='Dirty Alley · Win +'+brawl.profit+'g'
  tick(last)
 }
 function end(value,message){
  if(done)return
  done=true;cancelAnimationFrame(frame)
  const points=clamp(Math.round(value),0,100)
  scores.push(points);turn++
  beep(points>=60?740:185)
  if(points>=60&&!brawl){
   districts3D.cheer()
   if(fixture)matchMusic('crowd',a.rank)
  }
  status(message+' · '+points+' pts')
  readout.classList.add('round-end')
  if(brawl)return brawlResult(brawl,points===100)
  if(drill){
   if(!trial&&turn<drill.count)buttons(btn('Next round',next,'red'))
   else gradeDrill(drill,Math.round(scores.reduce((x,y)=>x+y,0)/turn))
   return
  }
  if(trial){
   const summary=trialNames[i]+' '+points
   buttons(btn('Results',()=>{
    if(practice)return onPractice(summary+' · No time or energy spent.')
    finish(i,points*3,twoLeg?[sports[i]+' '+firstLeg,summary]:[summary],true,firstLeg,monthly,options)
   },'red'))
   return
  }
  const wins=scores.filter(v=>v===100).length
  const complete=i===4||(i===2?Math.max(wins,turn-wins)===2:turn>=3)
  let avg=Math.round(scores.slice(0,3).reduce((n,v)=>n+v,0)/Math.min(turn,3))
  if(i===2)avg=wins===2?100:0
  if(shootout)avg=target-extra+(points>=60?1:-1)
  const tied=options.knockout==null&&!practice&&!twoLeg&&i===0&&!shootout&&turn===3&&avg+extra===target
  if(tied){shootout=true;status('Tied! Score 60+ on one last arrow.')}
  buttons(btn(tied?'Shootout':complete?(twoLeg?'Second leg · '+trialNames[i]:'Results'):'Next round',()=>{
   if(tied||!complete)return next()
   if(practice)return onPractice('Practice score '+avg+' · No time or energy spent.')
   if(twoLeg)return play(i,false,true,avg,options)
   finish(i,avg*3,scores.map((v,j)=>i===2?(v?'Won':'Lost'):(j===3?'Tie-break ':'')+v+' pts'),false,null,false,options)
  },'red'))
 }
 function projectile(){
  const axe=i===3,tx=232+turn*17+(drill?Math.round(24*difficulty-14):0),origin=61
  const wind=axe?(weather==='wind'?16:0):(weather==='wind'?1.65:1)*[22,-30,38,-42][turn]*(1-.17*level)*(tech===0?.5:1)*(1-.4*assist)*(drill?.55+1.45*difficulty:1)
  let drag,shot,flight=0,heavy=false
  const movement=drill?(axe&&drill.n<8?0:5+23*difficulty):axe||!turn?0:20
  const targetY=t=>(axe?99:98)+movement*Math.sin(t*(tech===1?1.26:1.8)*(drill?.55+1.25*difficulty:1)+turn)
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
  const gravity=weather==='rain'||weather==='snow'?131:125
  function path(p,t){
   const k=(heavy?2.35:2.8)*(weather==='mud'?.96:1)
   return {x:origin+p.dx*k*t+wind*t*t/2,y:114-p.dy*k*t+gravity*t*t,
    angle:axe?t*(heavy?7:10)*(tech===1?.7:1):Math.atan2(2*gravity*t-p.dy*k,p.dx*k+wind*t)}
  }
  let shotPose
  function weapon(x,y,angle){
   if(shotPose){
    districts3D.action({...shotPose,shot:{x,y,angle}})
    return
   }
   c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle)
   if(axe){
    rect(-10,-2,17,4,ink);rect(-10,-1,16,2,brown)
    poly(silver,[1,-4,7,-9,10,-4,10,4,7,9,1,4])
    poly(steel,[2,-3,6,-6,8,0,6,6,2,3],null)
    rect(2,-2,3,4,gold);rect(-8,-1,2,2,gold)
   }else{
    rect(-26,-1,26,3,ink);rect(-26,0,25,1,gold)
    poly(red,[-26,-3,-21,-3,-18,0,-21,3,-26,3,-24,0],ink,1)
    poly(silver,[-6,-3,0,0,-6,3,-5,0],ink,1)
   }
   c.restore()
  }
  return (t,dt)=>{
   const cy=Math.round(targetY(t))
   const live=art.live()
   if(!live)field(t)
   if(!live){
    shadow(tx,161,31)
    for(const d of [-1,1]){
     line(tx,cy,tx+d*17,161,ink,7)
     line(tx,cy,tx+d*17,161,brown,4)
     line(tx-1,cy,tx+d*17-1,160,'#e29854')
    }
    art.targetFace(tx,cy,33)
   }
   label((tx-origin)/10+' m',tx,26)
   label(axe?(heavy?'Heavy · slow spin':'Light · fast spin'):'Wind '+(wind>0?'→ ':'← ')+Math.round(Math.abs(wind)),68,26)
   const p=drag||shot
   const pullBack=drag?drag.dx/142:0
   const recoil=shot?Math.max(0,1-flight*4):0
   shotPose=live?{t,x:tx,y:cy,pull:pullBack,recoil}:null
   if(!live){
    c.save();c.translate(39,151);c.scale(1.21,1.21)
    knight(0,0,1,coat,-10-3*pullBack,t,false,-pullBack*.11+recoil*.17)
    c.restore()
    if(!axe){
     const pull=drag?drag.dx*.15:0
     for(const d of [-1,1]){
      line(61,115,59,115+d*13,ink,5)
      line(59,115+d*13,54,115+d*21,ink,4)
      line(61,115,59,115+d*13,brown,3)
      line(59,115+d*13,54,115+d*21,gold,2)
      line(54,115+d*21,53-pull,115,ink,1.5)
      line(54,115+d*21,53-pull,115,white,.6)
     }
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
     disc(q.x,q.y,2,ink);disc(q.x,q.y,1.3,white)
    }
    weapon(origin-(axe?6*pullBack:p.dx*.15),114-(axe?13*pullBack:0),axe?-1-pullBack*.85:path(p,0).angle)
    const edge=Math.cos(q.angle)
    status(p.dx<25?'Draw farther':Math.round(p.dx/1.42)+'% power · '+(axe?(edge>.6?'Blade ready':'Rotate more or less'):'Release to shoot'))
    return
   }
   const prev=path(p,flight)
   flight+=dt
   let q=path(p,flight)
   if(q.x>=tx)q=path(p,flight-dt+dt*(tx-prev.x)/(q.x-prev.x))
   for(let n=1;n<6;n++){
    const prev=path(p,Math.max(0,flight-n*.016))
    disc(prev.x,prev.y,(6-n)*.35,'#fff4a9af')
   }
   weapon(q.x,q.y,q.angle)
   status('In flight…')
   if(q.x>=tx-.02||q.y>161||flight>2.5){
    const miss=Math.max(0,Math.abs(q.y-cy)-assist*(axe?3:4))
    const edge=axe?Math.max(0,.65-level*.12-.3*assist-Math.cos(q.angle))*(tech===0?19.2:32):0
    const score=q.x<tx-.02||miss>32?0:100-2.8*miss-edge
    end(score,score<=0?'Miss':edge>10?'Glancing blow':miss<6?'Bullseye!':'Hit')
   }
  }
 }
 function joust(){
  let stance=1,strike=null,impact=null,points=0,start=null
  const firstZone=drill?roll(3):[1,0,2][turn],names=['Low','Mid','High']
  buttons('<div class="row">'+names.map((name,n)=>btn(name,()=>{
   if(impact!==null||strike!==null)return
   stance=n
   controls.querySelectorAll('.row button').forEach((b,j)=>b.classList.toggle('chosen',j===n))
  },n===1?'chosen':'')).join('')+'</div>'+btn('Charge',()=>{
   if(start===null){start=elapsed;controls.lastChild.textContent='Strike'}
   else if(strike===null&&impact===null)strike=elapsed-start
  },'red'))
  const meet=drill?2.8-1.25*difficulty-turn*.1:2.4-turn*.25+(['snow','mud'].includes(weather)?.16:0)
  return t=>{
   const u=start===null?0:t-start
   const travel=Math.min(1,u/meet)
   const zone=drill&&drill.n>=10&&travel>.44?(firstZone+1+turn%2)%3:firstZone
   const sway=(weather==='rain'?1.2:weather==='wind'?1.5:1)*Math.sin(u*7)*(6-level*1.6)*(1-.55*assist)*(1-temper*.12)*(tech===0?.5:1)
   const aim=111-stance*12+sway,shield=111-zone*12
   if(u>=meet&&impact===null){
    impact=t
    points=strike===null?0:clamp(100-Math.max(0,Math.abs(strike-meet)-.1*assist)*(tech===1?116.25:155)-Math.max(0,Math.abs(aim-shield)-(drill?6:0))*4,0,100)
    beep(125)
   }
   const after=impact===null?0:t-impact
   const x=36+83*travel*(.65+.35*travel),r=320-x
   const live=art.live({t:u,x,shield,aim,after,points})
   if(!live)field(t)
   label('Shield · '+names[zone],160,26)
   meter(60,38,100*travel,travel>.82?green:gold,200)
   if(!live){
    horse(r,143,-1,blue,u,points>68)
    if(points>68)knight(r+after*90,122-115*after+210*after*after,-1,blue)
    crest(r-16,shield,blue)
    for(let j=0;j<320;j+=40){
     rect(j,131,5,14,ink);rect(j+1,131,3,12,brown)
     rect(j,132,40,6,ink);rect(j,133,40,4,j%80?red:white)
     rect(j,133,40,1,gold)
    }
    horse(x,157,1,coat,u,false,breeds[mount(i)?.type]?.color)
    const mid=(117+aim)/2
    line(x+10,121,x+40,mid,ink,6)
    line(x+10,121,x+40,mid,white,4)
    for(let n=0;n<4;n++)line(x+13+n*7,121+(mid-121)*(n*7+3)/30,x+16+n*7,121+(mid-121)*(n*7+6)/30,red,4)
    if(impact===null||points<40){
     line(x+39,mid,x+61,aim,ink,4);line(x+39,mid,x+61,aim,gold,2)
    }else{
     line(x+42,aim-after*30,x+62,aim+after*75,gold,4)
     for(let n=0;n<12;n++)rect(x+61+after*65*Math.cos(n*7),aim+after*60*Math.sin(n*7)+after*after*68,3,2,n%2?white:gold)
    }
   }
   art.sparks(x+61,aim,after*2.7)
   status(strike!==null?'Lance set!':travel>.82?'Strike now!':'Choose '+names[zone]+' · Strike in the green')
   if(after>.72)end(points,points>68?'Unhorsed!':points>=40?'Lance shattered':'Glancing pass')
  }
 }
 function duel(){
  let hp=100,enemy=100,energy=100,phase='Ready',until=0,flash='',swing=0
  const styles=['Brawler','Fencer','Guardian'],style=brawl?brawl.style:(turn+(drill?Math.floor(4*difficulty):fixture?[0,2,1,1,0][event.rival.trait]:a.rank))%3
  const strikeTime=(style===1?.74:1.05)*(brawl?1.1-brawl.stake*.027:drill?1.25-.9*difficulty:1)+.2*assist
  const tactics=fixture&&(a.rank>0||ticket||event.rival.bond<=-2)
  let mistakes=0,hitAt=-1,attacks=0
  function state(name,time){phase=name;until=elapsed+time}
  function act(move){
   if(phase==='Ready'){state('Opening',.94);buttons('<div class="grid">'+['Attack','Block','Dodge','Counter'].map(m=>btn(m,()=>act(m))).join('')+'</div>');return}
   if(elapsed<swing||done)return
   const cost={Attack:24,Block:10,Dodge:19,Counter:16}[move]
   if(energy<cost){flash='Exhausted';return}
   energy-=cost;swing=elapsed+.25;flash=move
   if(move==='Attack'&&phase==='Opening'){
    hitAt=elapsed;enemy-=(tactics&&style===2?14:24)+4*level;state('Guard',.42)
   }else if(phase==='Strike'&&(move==='Block'||move==='Dodge')){
    if(move==='Block'&&tech!==0)hp-=tactics&&style===0?13:5
    state('Counter now',.95+.2*assist-.51*difficulty)
   }else if(move==='Counter'&&phase==='Counter now'){
    hitAt=elapsed;enemy-=42+level*4+(tech===1?10:0);state('Guard',.45)
   }else{flash='Miss';mistakes++}
  }
  buttons(btn('Fight',()=>act('Start'),'red'))
  return (t,dt)=>{
   energy=Math.min(100,energy+dt*(weather==='fair'?17:14))
   if(t>=until&&phase!=='Ready'){
    if(phase==='Strike'){hp-=style===0?38:30;beep(140);state('Opening',style===2?.55:.94)}
    else if(phase==='Counter now')state('Opening',.8)
    else if(phase==='Guard'){
     attacks++
     if(tactics&&style===1&&attacks%2===0)state('Feint',.32)
     else state('Strike',strikeTime)
    }else if(phase==='Feint')state('Strike',strikeTime)
    else state('Guard',style===2?1:.48)
   }
   const attack=t<swing,threat=phase==='Strike'
   const step=attack?Math.sin((swing-t)*Math.PI*4):0
   const hit=t-hitAt<.32?Math.cos((t-hitAt)*4.91):0
   const lunge=threat?Math.sin(Math.min(1,(strikeTime-until+t)*5)*Math.PI/2):phase==='Feint'?.58:0
   const x=121+step*(flash==='Dodge'?-37:20),r=202-18*lunge
   const live=art.live({t,x,r,hit,swing:attack?.44+Math.sin((swing-t)*Math.PI*4)*.98:.37,
    strike:.32+lunge,lean:attack?(flash==='Dodge'?-.24:.22):0,block:attack&&flash==='Block'})
   if(!live)field(t)
   meter(20,13,hp,green);meter(220,13,enemy,red);meter(20,25,energy,gold)
   if(phase==='Strike')meter(120,64,100*(until-t)/strikeTime,red)
   label(styles[style],258,41)
   label(phase,160,53,white,threat?'#af1024':ink)
   if(!live){
    c.save();c.translate(x,151);c.scale(1.18,1.18)
    knight(0,0,1,coat,0,t,false,attack?(flash==='Dodge'?-.24:.12):0)
    c.restore()
    knight(r,146,-1,blue,0,t,false,threat?.12:0)
    sword(x+13,127,1,attack?.44+Math.sin((swing-t)*Math.PI*4)*.98:.37+Math.sin(t*4)*.05,false)
    sword(r-13,127,-1,threat?1.32:.32+Math.sin(t*4+1)*.05,threat)
    if(attack&&flash==='Block')crest(x+14,123,coat)
   }
   if(attack&&['Counter','Attack','Block'].includes(flash))art.sparks(x+42,115,1-(swing-t)*4)
   const hint=tactics?['Dodge heavy blows','Wait out feints','Counter the guard'][style]:''
   status(phase==='Ready'&&hint?styles[style]+' · '+hint:phase+' · '+(attack?flash+' · ':'')+'Health '+Math.max(0,hp)+' · Stamina '+Math.floor(energy))
   if(enemy<=0||hp<=0){
    const score=drill?Math.max(0,(enemy<=0?hp:(100-enemy)*.25)-5*mistakes):enemy<=0?100:0
    end(score,enemy<=0?'Bout won':'Bout lost')
   }
  }
 }
 function race(){
  const fences=drill?Array.from({length:drill.fences},(_,j)=>205+j*(270-58*difficulty)):[215,455,710]
  const length=fences.at(-1)+215
  const grip=weather==='mud'?.96:['snow','rain'].includes(weather)?.98:1
  let start=null,jump=-2,sprint=-2,stamina=100,dist=0,checked=0,cleared=0,slow=-2
  buttons(btn('Start race',()=>{
   start=elapsed
   buttons('<div class="grid">'+btn('Jump',()=>{
    if(elapsed-jump>1&&stamina>=12){jump=elapsed;stamina-=12;beep(560)}
   },'red')+btn('Sprint',()=>{
    const cost=34-level*4-endurance*2-(tech===0?8:0)
    if(elapsed-sprint>1.35&&stamina>=cost){sprint=elapsed;stamina-=cost}
   })+'</div>')
  },'red'))
  return (t,dt)=>{
   const u=start===null?0:t-start
   const height=(42+assist*10+jumping*3+(tech===1?10:0))*Math.sin(Math.min(1,t-jump)*Math.PI)
   if(start!==null){
    dist+=dt*grip*(t-slow<.65?53:t-sprint<1.35?(weather==='wind'?156:164)+speed*3:118+speed*2)
    stamina=Math.min(100,stamina+dt*6)
    if(dist>=fences[checked]){
     if(height>19+14*difficulty){cleared++;beep(810)}
     else{slow=t;beep(130)}
     checked++
    }
   }
   const finishX=78+length-dist
   const pace=drill?115+9*difficulty:123+a.rank*2
   const burst=fixture&&event.rival.trait===0?12*Math.sin(Math.min(1,u/6)*Math.PI):0
   const rivalsAt=[u*pace*grip+burst,u*(pace-7)*grip]
   const riders=rivalsAt.map((d,j)=>{
    const gap=Math.min(...fences.map(f=>Math.abs(f-d)))
    return {x:78+d-dist+(j===0?30:-30)*Math.max(0,1-d/length),jump:Math.max(0,34-gap*.62)}
   })
   const live=art.live({t:u,dist,riders,finishX,fences,height,
    pitch:height>1?.18*Math.sin((t-jump)*Math.PI*2):0,bump:Math.max(0,1-(t-slow)*3)})
   if(!live){
    field(t,dist)
    for(let j=0;j<14;j++)rect(finishX,115+j*4,7,4,j%2?ink:white)
    riders.forEach(({x,jump},j)=>horse(x,124+j*14-jump,1,j?green:blue,u,false,j?'#61343a':'#d88945',jump))
    for(const f of fences){
     const x=78+f-dist
     shadow(x,164,11)
     rect(x-4,145,8,20,ink);rect(x-3,146,6,17,brown);rect(x-2,146,2,17,'#eda751')
     rect(x-9,141,18,9,ink);rect(x-8,142,16,6,white)
     for(let j=-8;j<7;j+=8)poly(red,[x+j,148,x+j+3,142,x+j+7,142,x+j+4,148],null)
    }
    for(let n=0;n<6;n++){
     const x=(n*68+1360-dist*1.35)%408-8
     rect(x,173,6,10,ink);rect(x+1,174,3,7,brown)
    }
    horse(78,163-height,1,coat,u,false,breeds[mount(i)?.type]?.color,height)
   }
   // Track the player even when a rival wears the same colour.
   poly(gold,[68,81-height,84,81-height,76,89-height])
   meter(13,17,stamina,gold);label(Math.round(dist/length*100)+'% · '+cleared+'/'+fences.length+' clear',232,24)
   const gap=fences[checked]-dist
   status('Stamina '+Math.floor(stamina)+' · '+(t-slow<.65?'Clipped fence!':gap<95&&gap>26?'Jump now!':t-sprint<1.35?'Sprinting!':'Jump 12 · Sprint '+(34-level*4-endurance*2-(tech===0?8:0))))
   if(dist>=length){
    const place=rivalsAt.filter(d=>d>dist).length
    end(cleared*60/fences.length+[40,22,5][place],['First!','Second','Third'][place])
   }
  }
 }
 next()
}

// Keep only the last part of a round. A replay drives the 3D actors directly,
// never the competition clock, input handlers, result settlement or saved game.
function watchReplay(clip,back){
 const {context,poses}=clip
 const duration=poses.at(-1).at-poses[0].at
 let started=null,index=0
 function again(){
  cancelAnimationFrame(frame)
  started=null
  index=0
  frame=requestAnimationFrame(show)
 }
 page(context,()=>`<div class="brief"><div class="row"><h2>${sports[context.sport]}</h2></div>
 <div id="round">Victory replay · 0.4×</div></div>
 <div class="commands"><progress aria-label="Replay" max="${duration}" value="0"></progress>
 <div class="grid">${btn('Replay',again)}${btn('Back to results',back,'red')}</div></div>`)
 const progress=main.querySelector('progress')
 function show(now){
  started??=now
  const time=(now-started)*.0004
  while(index+1<poses.length&&poses[index+1].at-poses[0].at<=time)index++
  districts3D.action(poses[index].pose)
  progress.value=Math.min(time,duration)
  if(time<duration)frame=requestAnimationFrame(show)
  else districts3D.cheer()
 }
 again()
}
