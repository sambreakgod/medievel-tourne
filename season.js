// Match conditions stay fixed for the whole week, including both legs of a cup.
function forecast(at=s.week){
 const year=Math.floor(at/12),slot=at%12
 const sky=['fair','wind','rain','mud','fair','wind','rain','fair','mud','snow','wind','snow']
 const weather=sky[(slot+year*5)%12]
 return {weather,night:slot%4===3||(slot+year)%6===4}
}
const skyNames={fair:'Clear',wind:'Crosswind',rain:'Rain',mud:'Mud',snow:'Snow'}
function forecastLabel(at=s.week){
 const {weather,night}=forecast(at)
 return (night?'☾ Night':'☀ Day')+' · '+skyNames[weather]
}
function weatherAdvice(i){
 const {weather}=forecast()
 const effects={
  fair:'Good footing across the field.',
  wind:['Extra arrow drift','Extra lance sway','Slower stamina recovery','Axe drifts right','Headwind slows sprints'],
  rain:['Heavier arrows','Slippery lance grip','Slower stamina recovery','Heavier throws','Less traction'],
  mud:['Slower draw','Softer footing slows the charge','Slower stamina recovery','Slower release','Heavy going slows the field'],
  snow:['Heavier arrows','Slower charge','Cold slows stamina recovery','Heavier throws','Less traction']
 }
 return weather==='fair'?effects.fair:effects[weather][i]+' · shorter trial windows'
}
const injuryWeeks=()=>Math.max(0,(s.injury?.until||0)-s.week)
const fitness=()=>Math.round((s.energy+s.health)/2)
const strainRisk=()=>fitness()<45||s.health<35
function fitnessNote(){
 return injuryWeeks()?s.injury.name+' · −3 bonus for '+injuryWeeks()+' wk · Rest or see the healer at home':
  'Fitness '+fitness()+'%'+(strainRisk()?' · A defeat risks injury':'')
}
function treatInjury(back){
 if(!injuryWeeks()||s.gold<12)return
 s.gold-=12
 delete s.injury
 save()
 back('The healer prescribed fewer collisions. Fit to compete.')
}
const responses=[
 ['Salute','Honourable','You bow to your opponent.','Respect +1'],
 ['Boast','Arrogant','“My horse could beat you on foot.”','Respect −1'],
 ['Intimidate','Ruthless','“Keep the second prize warm.”','Respect −2']
]
function reputation(){
 const recent=s.estate.conduct||[]
 if(!recent.length)return 'Unknown'
 const score=n=>recent.filter(x=>x===n).length
 const choice=recent.reduce((a,b)=>score(a)>=score(b)?a:b)
 return responses[choice][1]
}
function adjustBond(r,delta){
 const old=r.bond||0
 r.bond=Math.max(-3,Math.min(3,old+delta))
 if(r.bond>=2&&!r.friend){
  r.friend=true;s.friends++
  remember('ally'+r.id,'From foe to friend',r.name+' joined your circle.')
 }
 if(r.bond<=-2)remember('feud'+r.id,'A bitter rivalry',r.name+' challenged your honour.')
}
function previousMeeting(r,i){
 if(r.meetings?.[i])return r.meetings[i]
 const [wins,losses]=r.duels[i]
 if(!wins&&!losses)return null
 const last=s.stats[i].history?.find(e=>e.rival===r.name&&!e.draw)
 return {win:last?.win??(wins>=losses),week:last?.week}
}
function banter(r,i){
 const m=previousMeeting(r,i)
 if(m?.draw)return '“No more draws. The bard ran out of rhymes.”'
 if(m&&r.bond<=-2)return '“Still holding that grudge? Good. So am I.”'
 if(r.bond>=2)return '“Friends at the tavern. Rivals until sundown.”'
 if(m)return m.win?'“You beat me last time. I’ve been training since dawn.”':'“Another lesson? This one costs extra.”'
 return ['“I’ve met fiercer cheeses.”','“I hope you brought a spare shield.”','“Try to lose on my good side.”','“I’ve calculated your chances. Oh dear.”','“Loser buys the pies!”'][r.trait]
}
function matchBrief(i,r){
 const champion=s.stats[i].league.holder===r.id
 const title=s.stats[i].rank>=2?'League legend':'Reigning champion'
 return `<div class="conditions"><strong>${forecastLabel()}</strong> · ${weatherAdvice(i)}<br>
 <small>${fitnessNote()}</small></div>
 <div class="talk">${champion?'<strong>♛ '+title+'</strong> · ':''}${banter(r,i)}
 <div class="responses">${responses.map(([name],j)=>btn(name,()=>{
  const group=main.querySelector('.responses'),buttons=group.querySelectorAll('button')
  const chosen=buttons[j].getAttribute('aria-pressed')==='true'?-1:j
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(chosen===n)))
  group.nextElementSibling.textContent=chosen<0?'Choose a reply or stay silent':responses[j].slice(1).join(' · ')
 })).join('')}</div><small aria-live="polite">Choose a reply or stay silent</small></div>`
}
function replyChoice(){
 return [...main.querySelectorAll('.responses button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
}
function resolveEncounter(i,r,entry,reply){
 const e=s.estate,previous=previousMeeting(r,i),news=[]
 if(reply>=0){
  e.conduct=[reply,...(e.conduct||[])].slice(0,5)
  adjustBond(r,[1,-1,-2][reply])
  entry.reply=reply
  news.push(reputation()+' · Rapport '+r.bond+'/3.')
 }
 if(entry.win&&previous&&!previous.win&&!previous.draw){
  entry.revenge=true
  news.push('Revenge! +5 joy.')
  s.joy=cap(s.joy+5)
 }
 r.meetings??={}
 r.meetings[i]={week:s.week,win:entry.win,draw:entry.draw,score:entry.score,target:entry.target,reply}
 if(!entry.win&&!entry.draw&&strainRisk()&&!injuryWeeks()){
  s.injury={name:['Sore shoulder','Bruised ribs','Sprained wrist','Pulled shoulder','Twisted ankle'][i],until:s.week+3}
  news.push(s.injury.name+' · −3 bonus for two weeks. Rest to recover.')
 }
 if(entry.invite){
  e.invitedSeason=seasonIndex()
  if(entry.win)remember(null,entry.name,'Defeated '+r.name+' in '+sports[i])
 }
 if(entry.challenge)r.challengeSeason=seasonIndex()
 return news.join(' ')
}
function seasonHeadline(entry){
 if(entry.reply===2)return 'Scandal at '+entry.name+'! '+s.hero.name+' threatens '+entry.rival
 if(entry.reply===1)return s.hero.name+(entry.win?' backs up the brag':' eats humble pie')+' at '+entry.name
 if(entry.revenge)return s.hero.name+' takes revenge on '+entry.rival
 if(entry.invite&&entry.win)return s.hero.name+' takes the invitational trophy'
 if(entry.reply===0)return 'Fair play! '+s.hero.name+' salutes '+entry.rival
 return s.hero.name+(entry.win?' triumphs':entry.draw?' draws':' falls short')+' at the '+entry.name
}
function villageGreeting(){
 if(s.estate.fame<5)return ''
 const line={
  Honourable:'Three cheers for fair play!',Arrogant:'Sign my turnip, bighead!',Ruthless:'Hide the good cutlery!',Unknown:'We saw you in the lists!'
 }
 return '<div class="admirer">“'+escapeText(s.hero.name)+'! '+line[reputation()]+'”</div>'
}

// A challenge borrows the normal arena but never occupies a league seat.
// Recheck eligibility at settlement so a stale invitation cannot pay twice.
function guestEvent(i,ticket){
 const rival=s.world.roster.find(r=>r.id===ticket.id)
 if(!rival||ticket.week!==s.week)return null
 const a=s.stats[i],invite=ticket.invite
 if(invite){
  if(!invitationOpen()||invitedOpponent(i)?.id!==rival.id)return null
 }else if(rival.challengeSeason===seasonIndex())return null
 const last=previousMeeting(rival,i),revenge=last&&!last.win&&!last.draw
 const tier=a.rank
 const flair=reputation()
 return {rival,invite,challenge:!invite,final:false,minimum:invite?35+tier*10:0,
  name:invite?'Champions’ Invitational':revenge?'Revenge match':'Personal challenge',
  energy:invite?35:20,loss:invite?14:8,health:invite?8:4,
  target:invite?[65,85,101,115][tier]:Math.min(114,Math.max(35+tier*16,Math.round(rival.ratings[i]*.84)+tier*8)),
  prize:invite?110+tier*25+(flair==='Ruthless'?30:0):revenge?40:20,
  fame:invite?(flair==='Arrogant'?20:14):revenge?5:2,
  joy:invite&&flair==='Honourable'?15:0}
}
const invitationOpen=()=>s.estate.fame>=15&&s.estate.invitedSeason!==seasonIndex()
function invitedOpponent(i){
 const l=s.stats[i].league
 return s.world.roster.find(r=>r.id===l.holder)||s.world.roster.find(r=>r.id===ordered(l).find(row=>row.id!==-1).id)
}
function invitations(){
 page('honours',()=>header()+`<h2>Champions’ Invitational</h2>
 <h3>One invitation each season</h3>
 <p>Choose a discipline to face its champion or leading challenger. Play both events for gold and fame.</p>
 <small>Honourable · +15 joy. Arrogant · +6 fame. Ruthless · +30g. Rewards use your reputation on entry.</small>
 <div class="stack">${invitationOpen()?sports.map((name,i)=>{
  const rival=invitedOpponent(i)
  return btn(name+' · '+rival.name,()=>guestPreview(i,{id:rival.id,invite:true,week:s.week},invitations))
 }).join(''):'<p>'+invitationStatus()+'</p>'}
 ${btn('Back',()=>estate())}</div>`)
}
const invitationStatus=()=>s.estate.fame<15?'Invitation at 15 fame':invitationOpen()?'Champions’ Invitational · Enter':'Invitational returns next season'
function challengeList(r,back){
 page({place:'challenger',hero:r},()=>header()+`<h2>Challenge ${r.name}</h2>
 <p>One challenge per rival each season. Settle a defeat to earn a bigger purse.</p>
 <div class="stack">${sports.map((name,i)=>{
  const m=previousMeeting(r,i)
  return btn(name+(m&&!m.win&&!m.draw?' · Revenge':''),()=>guestPreview(i,{id:r.id,week:s.week},()=>challengeList(r,back)))
 }).join('')}${btn('Back',back)}</div>`)
}
function guestPreview(i,ticket,back){
 const event=guestEvent(i,ticket)
 if(!event)return back()
 const {rival,invite,minimum,energy,health,loss,target,name,prize,fame,joy}=event
 const due=dueGames()
 page(matchday('sport'+i,i,rival),()=>header()+`<div class="matchbill"><h2>${name}</h2><h3>${sports[i]}</h3>
 ${introductions(i,rival)}
 <p>${invite?'Both legs · Minimum '+minimum+' each. Average both scores.':'Single event.'} Beat ${target} · Bonus ${signedBonus(s.stats[i])}</p>
 <small>1 week · No league points or seals · Health −${health} on a win, −${loss} otherwise.</small>
 ${due.length?'<small>Forfeits due fixtures in '+due.join(', ')+'.</small>':championship()?'<small>This will cost your season final.</small>':''}
 ${matchBrief(i,rival)}
 <div class="payout"><span>+${prize}g</span><span>+${fame} fame</span>${joy?'<span>+'+joy+' joy</span>':''}</div>
 ${s.energy<energy||s.health<loss?'<p>Rest before entering. You need '+energy+' energy and '+loss+' health.</p>':
 btn('Accept · '+energy+' energy',()=>play(i,false,false,null,{ticket,reply:replyChoice()}),'red')}
 ${btn('Back',back)}</div>`)
}
const signedBonus=a=>(bonus(a)>=0?'+':'')+bonus(a)

// A single lightweight foreground layer keeps precipitation off the controls.
function setSky(conditions){
 document.getElementById('weather')?.remove()
 const body=document.body
 if(!conditions){
  delete body.dataset.sky
  delete body.dataset.light
  return
 }
 const {night,weather}=conditions
 body.dataset.sky=weather
 body.dataset.light=night?'night':'day'
 const layer=document.createElement('div')
 layer.id='weather'
 layer.setAttribute('aria-hidden','true')
 if(weather==='rain'||weather==='snow'||weather==='wind'){
  const count=weather==='rain'?58:weather==='wind'?16:38
  for(let i=0;i<count;i++){
   const bit=document.createElement('i')
   bit.style.cssText='--x:'+((i*47)%107)+'%;--y:'+((i*37)%100)+'%;--offset:-'+(i*.73%6)+'s;--speed:'+(1+i%6*.12)
   layer.append(bit)
  }
 }
 document.getElementById('world').append(layer)
}
function arenaClimate(k,conditions,back){
 if(!conditions)return
 const {night,weather}=conditions
 const {root,actors,ground,half,width,leaf,box,tube,rand,batch,gold,timber,iron}=k
 if(night){
  k.sun.intensity=2.12
  for(const d of [-1,1]){
   const x=d*half*.78,z=ground(back)
   tube(root,timber,x,3,z,.29,6)
   tube(root,iron,x,6,z,.49,1.32,1.18)
   const fire=batch(actors||root,x,6.45,z,(o,t,pose,time)=>o.scale.y=1+.19*Math.sin(time*8+d))
   leaf(fire,0xff571f,0,1,0,1.08,1.62,1.08)
   leaf(fire,gold,0,1.72,.53,.83,1.43,.68)
   leaf(fire,0xffef76,0,.87,.86,.6,.94,.6)
  }
 }else if(weather==='rain')k.sun.color.set(0xb5d4f5)
 if(!['snow','mud','rain'].includes(weather))return
 const snow=weather==='snow'
 for(let n=0;n<width*.71;n++){
  const x=(rand()-.5)*width,z=ground(back+2+rand()*47),size=.8+rand()*3
  leaf(root,snow?0xe1f7ff:weather==='mud'?0x884633:0x93b7c5,x,.099,z,size,.046,size*.64)
  if(n%3===0)box(root,snow?0xffffff:weather==='rain'?0xcaf4ff:0x562c26,x,.15,z,size*.87,.03,.17)
 }
}
