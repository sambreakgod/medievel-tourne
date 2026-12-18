// Side games use the career purse. A stake is paid before the first move,
// so reloading a live bout cannot undo a loss or collect winnings twice.
function dirtyAlley(){
 page('alley',()=>header(false)+`<div class="activities">
 <div class="row"><h2>Dirty Alley</h2>${btn('Back',village)}</div>
 <div>The Crooked Crown · No heralds. No league points.</div>
 <div>In-game gold only. Leaving a bout forfeits your stake.</div>
 ${btn('<span>Dice gambling<small>High, low or lucky seven</small></span>',()=>diceTable(),'discipline')}
 ${btn('<span>Cockfighting<small>First to three · 5g stake</small></span>',roosterPit,'discipline')}
 ${btn('<span>1v1 fights<small>Three rivals · Up to 40g profit</small></span>',fightClub,'discipline')}
 ${btn('Return to district',()=>hub())}</div>`)
}
function die(value){
 const dots=[[4,4],[12,12],[12,4],[4,12],[4,8],[12,8],[8,8]]
 return '<span class="die" aria-label="Die '+value+'">'+dots.map(([x,y],j)=>j<value-value%2||j===6&&value%2?'<i style="left:'+x*6.25+'%;top:'+y*6.25+'%"></i>':'').join('')+'</span>'
}
function diceTable(stake=2,last=null){
 function cast(pick){
  if(s.gold<stake)return
  const x=roll(6)+1,y=roll(6)+1,total=x+y
  const profit=stake*(Math.sign(total-7)===pick?(pick===0?5:1):-1)
  s.gold+=profit
  save()
  beep(profit>0?840:140)
  diceTable(stake,{x,y,total,profit})
 }
 page({place:"dice",roll:[last?.x??3,last?.y??4]},()=>header()+`<div class="stack activities">
 <div class="row"><h2>Dice gambling</h2>${btn('Back',dirtyAlley)}</div>
 <div class="dice-mat"><div>${die(last?.x??3)}${die(last?.y??4)}</div>
 ${last?'Rolled '+last.total+' · '+(last.profit>0?'+':'')+last.profit+'g':'Two dice · Place your bet'}</div>
 <div>Pick a stake, then roll. A miss costs your stake. Seven only wins on the middle bet.</div>
 <div class="stakes">${[2,5,10].map(n=>btn(n+'g',()=>diceTable(n,last),n===stake?'chosen':'',s.gold<n)).join('')}</div>
 ${s.gold<stake?'<div class="note">Short on gold. '+(s.gold<2?'Earn gold at home by working the fields.':'Pick a smaller stake.')+'</div>':''}
 ${['Low · 2–6','Seven · 7','High · 8–12'].map((name,j)=>btn(name+' · Win +'+stake*(j===1?5:1)+'g',()=>cast(j-1),'red',s.gold<stake)).join('')}
 <small>Net winnings shown · No week spent</small></div>`)
}
function rooster(blue){
 // A pair of tiny heraldic gamecocks, mirrored across the chalk ring.
 return `<svg class="bird${blue?' rival':''}" viewBox="0 0 48 44" aria-hidden="true" shape-rendering="crispEdges">
 <path fill="#371a32" d="M18 32h5v6h4v4H15v-4h3zm10 0h4v6h4v4H25v-4h3z"/>
 <path fill="#ffab26" d="M19 33h2v6h4v1h-9v-1h3zm10 0h2v6h4v1h-8v-1h2z"/>
 <path fill="#171331" d="M4 28H1V14h3V9h7v2h4v4h3v4h7v-6h3V8h-2V3h5V1h4v3h3V2h4v7h-2v4h3v2h5v4h-8v6h-3v6h-3v4H19v-2h-5v-5h-3v-6H8v2H4z"/>
 <path fill="#20637b" d="M3 22v-8h3v-3h4v2h4v5h3v6h-3v-4h-4v-3H6v5z"/>
 <path fill="#45c6a2" d="M4 16v-3h3v-2h3v2H7v3zm2 4h3v-2h4v3H8v2H5z"/>
 <path fill="#d52b43" d="M28 5h4V3h2v3h5V4h2v4h-3v3h-8V8h-2zm7 12h4v7h-4z"/>
 <path fill="${blue?'#65cdf1':'#f79c29'}" d="M13 23h5v-2h8v-7h4v-4h7v3h2v4h-5v9h1v4h-3v3H20v-2h-5z"/>
 <path fill="#fff4ca" d="M30 11h6v3h-3v5h-3v4h-3v-8h3zm-12 12h5v2h-5z"/>
 <path fill="#261531" d="M34 12h3v3h-3zm-17 13h8v-2h3v7h-9v-2h-2z"/>
 <path fill="${blue?'#3661b3':'#c34129'}" d="M19 25h7v3h-6zM29 26h3v2h-3z"/>
 <path fill="#ffcf42" d="M39 15h3v2h4v1h-7z"/></svg>`
}
// In cycle order, each move counters the move before it.
const pitMoves=['Peck','Dodge','Flap']
function clashResult(player,opponent){
 if(player===opponent)return 0
 return player===(opponent+1)%3?1:-1
}
function roosterPit(){
 const stake=5
 let wins=0,losses=0,previous=-1,practice=false,phase='lobby'
 let remaining,duration,last
 const rule=(name,i)=>name+'<small>beats '+pitMoves[(i+2)%3]+'</small>'
 const moves=()=>pitMoves.map((name,i)=>btn(rule(name,i),()=>move(i),'pit-move')).join('')
 // Keep the scene, score and input targets mounted throughout the bout.
 page('pit',()=>header(false)+`<div class="pit stack">
 <h2>Cockfighting</h2>
 <div class="pit-score">
 <div>${rooster(false)}Sir Clucks<small>You</small></div>
 <strong aria-live="polite">0 – 0</strong>
 <div>${rooster(true)}Eggbert<small>Rival</small></div>
 </div>
 <div class="pit-lobby stack">
 <p>Counter Eggbert’s move before time runs out. First to three points wins.</p>
 <div class="pit-rules">${pitMoves.map((name,i)=>'<span>'+rule(name,i)+'</span>').join('')}</div>
 <small>Matching moves tie. Wrong or late? Eggbert scores. Each point speeds up the clock.</small>
 <p class="note">5g entry · 10g pot · No week spent</p>
 ${btn(s.gold<stake?'Need 5g':'Start bout · 5g',()=>startBout(false),'red',s.gold<stake)}
 <div class="grid">${btn('Free practice',()=>startBout(true))}${btn('Back to alley',dirtyAlley)}</div>
 </div>
 <div class="pit-live stack" hidden>
 <small class="pit-mode"></small>
 <div class="clash" role="status"></div>
 <div class="pit-clock" role="meter" aria-label="Time remaining" aria-valuemin="0" aria-valuemax="100"><i></i></div>
 <div class="pit-rules">${moves()}</div>
 <small class="pit-hint"></small>
 ${btn('Leave practice',roosterPit,'leave-practice')}
 </div>
 <div class="pit-done stack" hidden>
 <h3></h3><p class="note"></p>
 ${btn('Play again',roosterPit,'red')}${btn('Back to alley',dirtyAlley)}
 </div></div>`)
 const find=selector=>main.querySelector('.pit '+selector)
 const live=find('.pit-live'),prompt=find('.clash'),clock=find('.pit-clock'),hint=find('.pit-hint')
 const buttons=live.querySelectorAll('.pit-move')
 function pay(amount){
  s.gold+=amount
  save()
  main.querySelector('.sky-stats .purse').innerHTML=glyph('coin')+s.gold+'g'
 }
 function startBout(free){
  if(phase!=='lobby'||(!free&&s.gold<stake))return
  practice=free
  if(!free)pay(-stake)
  find('.pit-lobby').hidden=true
  live.hidden=false
  find('.leave-practice').hidden=!free
  find('.pit-mode').textContent=free?'Practice · No gold at stake':'First to three · 10g pot'
  scrollTo(0,0)
  exchange()
 }
 function exchange(){
  previous=(previous+1+roll(previous<0?3:2))%3
  phase='choose'
  remaining=duration=2800-(wins+losses)*250
  prompt.textContent='Eggbert uses '+pitMoves[previous]+'!'
  hint.textContent='Choose the counter · Matching moves tie'
  for(const b of buttons){
   b.disabled=false
   b.classList.remove('chosen')
  }
  showTime()
  last=null
  frame=requestAnimationFrame(tick)
 }
 function showTime(){
  clock.firstElementChild.style.transform='scaleX('+remaining/duration+')'
  const percent=String(Math.round(remaining/duration*100))
  if(clock.getAttribute('aria-valuenow')!==percent)clock.setAttribute('aria-valuenow',percent)
 }
 function tick(now){
  // A suspended tab or a slow first paint must not consume a whole turn.
  if(last!=null&&!document.hidden)remaining=Math.max(0,remaining-Math.min(100,now-last))
  last=now
  if(phase==='choose')showTime()
  if(remaining>0)frame=requestAnimationFrame(tick)
  else if(phase==='choose')move(-1)
  else if(wins===3||losses===3)finish()
  else exchange()
 }
 function move(j){
  if(phase!=='choose')return
  cancelAnimationFrame(frame)
  phase='feedback'
  const result=clashResult(j,previous)
  if(result>0)wins++
  if(result<0)losses++
  if(wins===3&&!practice)pay(2*stake)
  find('strong').textContent=wins+' – '+losses
  buttons.forEach((b,k)=>{b.disabled=true;b.classList.toggle('chosen',k===j)})
  districts3D.clash(j,previous)
  beep(result>0?710:result<0?170:390)
  prompt.textContent=result>0?'Point to Sir Clucks!':result<0?'Point to Eggbert!':'Tie · No point'
  const counter=pitMoves[(previous+1)%3]
  hint.textContent=j<0?'Time up · '+counter+' beats '+pitMoves[previous]:
   result===0?'Both chose '+pitMoves[j]+' · Try '+counter:
   pitMoves[result>0?j:previous]+' beats '+pitMoves[result>0?previous:j]
  remaining=0
  showTime()
  remaining=1350
  last=null
  frame=requestAnimationFrame(tick)
 }
 function finish(){
  phase='done'
  live.hidden=true
  find('.pit-done').hidden=false
  find('h3').textContent=wins===3?'Sir Clucks rules the roost!':'Eggbert takes the perch.'
  find('.pit-done p').textContent=practice?'Practice · No gold changed hands':wins===3?'10g pot · +5g profit':'−5g stake'
 }
}
const fighters=[
 {name:'Muddy Ned',stake:5,profit:5,style:0,skin:1,hair:2,coat:2},
 {name:'Flint',stake:10,profit:15,style:2,skin:3,hair:3,coat:1},
 {name:'Lady Knuckles',stake:20,profit:40,style:1,skin:2,hair:1,coat:3}
]
function fightClub(){
 function enter(rival){
  if(s.gold<rival.stake||s.health<5||s.energy<15)return
  s.gold-=rival.stake;s.health-=5;s.energy-=15
  save()
  play(2,false,false,null,{brawl:rival})
 }
 page('brawl',()=>header()+`<div class="stack activities">
 <div class="row"><h2>1v1 fights</h2>${btn('Back',dirtyAlley)}</div>
 <div>One sword bout. Win to recover your stake and take the prize. Lose or leave and your stake is gone.</div>
 <div class="note">15 energy · 5 health · No week spent</div>
 ${fighters.map((r,j)=>btn(portrait(r)+'<span>'+r.name+' · '+['Easy','Tough','Brutal'][j]+'<small>Stake '+r.stake+'g · Win +'+r.profit+'g</small></span>',()=>enter(r),'side-game midnight',s.gold<r.stake||s.health<5||s.energy<15)).join('')}
 ${s.health<5?'Rest to recover health.':s.gold<5?'You need at least 5g.':s.energy<15?aleButton(fightClub):''}</div>`)
}
function brawlResult(rival,win){
 if(win){s.gold+=rival.stake+rival.profit;save()}
 page('brawl',()=>header()+`<div class="stack activities">
 ${sportHeading(2,win?'Victory!':'Defeat',rival.name+' · '+(win?'+'+rival.profit:'−'+rival.stake)+'g')}
 <div>15 energy and 5 health spent. The league clerk saw nothing.</div>
 ${btn('Choose rival',fightClub,'red')}${btn('Back to alley',dirtyAlley)}${btn('Return to district',()=>hub())}</div>`)
}
