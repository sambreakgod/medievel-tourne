// The world advances only when a career action spends a week.
const givenNames=['Agnes','Bram','Cora','Duncan','Elsie','Finn','Giles','Hilda','Ida','Jory','Kit','Lark','Mabel','Ned','Odo','Pru','Quinn','Rose','Silas','Tess']
const surnames=['Barley','Longbow','Underhill','Thistle','Hawthorn','Puddle','Cobb','Oakheart','Brisket','Pike','Hayward','Baker','Crowfoot','Green','Moss','Pippin','Bell','Fox','Meadow','Wren']
const traits=[
 ['Bold','“I fear neither lance nor laundry.”'],
 ['Cautious','“I brought a spare helmet for my helmet.”'],
 ['Showy','“Is the good side of my horse facing the crowd?”'],
 ['Studious','“I have measured the wind in turnips.”'],
 ['Cheerful','“Last place still gets soup!”']
]
const roll=n=>Math.floor(Math.random()*n)
const dateLine=w=>'Season '+(1+Math.floor(w/12))+' · Week '+(w%12+1)
function recruit(id){
 const name=rivals[id]||givenNames[id%20]+' '+surnames[(id*7+Math.floor(id/20))%surnames.length]
 const specialty=roll(5)
 // Multiplication by an odd number permutes the 64 portrait combinations.
 const look=id*23%64
 return {id,name,coat:look%4,hair:Math.floor(look/4)%4,skin:Math.floor(look/16),
  age:id<50?16+(id*7)%24:16,trait:roll(5),specialty,
  ratings:sports.map((_,i)=>26+roll(id<50?49:15)+(i===specialty?9:0)),
  duels:sports.map(()=>[0,0])}
}
function initWorld(){
 if(s.world)return
 s.world={roster:Array.from({length:50},(_,id)=>recruit(id)),nextId:50,retired:[],
  issues:[],nextEvent:s.week+1,pending:null,lastEvent:-1}
 publish('The lists are open',s.hero.name+' of '+towns[s.hero.town]+' joins the circuit. Fifty rivals have already complained about the parking.')
}
function publish(title,story,extra=''){
 const w=s.world
 w.issues.unshift({week:s.week,title,story,extra})
 w.issues.length=Math.min(12,w.issues.length)
 w.unread=true
}
function standings(i){
 const rows=s.world.roster.map(r=>({r,score:r.ratings[i]}))
 if(s.stats[i].best!=null)rows.push({score:s.stats[i].best})
 return rows.sort((a,b)=>b.score-a.score)
}
function recordDuel(i,r,win){
 r.duels[i][win?0:1]++
}
function weeklyWorld(match){
 const w=s.world
 let departures=[]
 if(week()===1){
  w.roster=w.roster.map(r=>{
   if(++r.age<40)return r
   const rookie=recruit(w.nextId++)
   // A newcomer takes the retiring competitor's colours.
   Object.assign(rookie,{skin:r.skin,hair:r.hair,coat:r.coat})
   departures.push(r.name+' retires. '+rookie.name+' takes the field.')
   w.retired.unshift(r)
   return rookie
  })
 }
 const eventSport=roll(sports.length)
 const first=roll(50),second=(first+1+roll(49))%50
 const pair=[w.roster[first],w.roster[second]]
 // Bold rivals take bigger risks than cautious ones.
 const scores=pair.map(r=>{
  const spread=[12,3,9,5,7][r.trait]
  return r.ratings[eventSport]+roll(2*spread+1)-spread
 })
 const winner=pair[Number(scores[1]>scores[0])]
 const loser=winner===pair[0]?pair[1]:pair[0]
 const report=winner.name+' beats '+loser.name+' in '+sports[eventSport].toLowerCase()+', '+Math.max(...scores)+'–'+Math.min(...scores)+(scores[0]===scores[1]?' on a tie-break.':'.')
 winner.ratings[eventSport]=Math.min(96,winner.ratings[eventSport]+1)
 loser.ratings[eventSport]=Math.max(22,loser.ratings[eventSport]-1)
 for(const r of w.roster){
  if(roll(5)!==0)continue
  const i=roll(r.trait===3?2:3)===0?r.specialty:roll(5)
  r.ratings[i]=Math.min(96,r.ratings[i]+1)
 }
 const jokes=['The referee blamed uneven grass. The grass declined to comment.','The royal goose has demanded a better seat.','A local bard has rhymed “glory” with “inventory” again.','The crowd went wild. Both spectators are expected to recover.','Officials have ruled that a catapult is not a hat.']
 const joke=jokes[roll(jokes.length)]
 if(match){
  const {entry,i}=match
  publish(seasonHeadline(entry),
   sports[i]+' · '+s.hero.name+' '+entry.score+' – '+entry.target+' '+entry.rival+'. '+joke,
   [report,...departures].join(' '))
 }else publish(winner.name+' steals the show',report+' '+joke,departures.join(' '))
 if(week()===1){
  const titles=s.stats.flatMap((a,i)=>{
   const last=a.league
   if(!last?.games.some(Boolean))return []
   const winner=ordered(last)[0]
   const headline=last.dethroned?s.hero.name+' dethrones '+last.dethroned:winner.name+' takes the '+tiers[last.rank]+' title'
   return [sports[i]+' · '+headline+'.'+(last.relegated?' '+s.hero.name+' goes down to '+tiers[a.rank]+'.':'')]
  })
  if(titles.length)w.issues[0].extra=titles.join(' ')+' '+w.issues[0].extra
 }
 if(w.pending&&w.pending.expires<=s.week)w.pending=null
 if(s.week>=w.nextEvent){
  const index=w.lastEvent<0?roll(encounters.length):(w.lastEvent+1+roll(encounters.length-1))%encounters.length
  w.pending={index,expires:s.week+2,rival:winner.name}
  w.lastEvent=index
  w.nextEvent=s.week+2+roll(3)
 }
}

function newspaper(index=0){
 const w=s.world,issue=w.issues[index]
 if(index===0){w.unread=false;save()}
 page('press',()=>districtHeader(7)+`<article class="paper"><div class="edition">✦ &nbsp; ${dateLine(issue.week)} &nbsp; ✦</div>
 <h2>The Medieval Times</h2><h3>${escapeText(issue.title)}</h3>
 <p>${escapeText(issue.story)}</p>
 ${issue.extra?'<hr><small>AROUND THE REALM</small><p>'+escapeText(issue.extra)+'</p>':''}
 ${index===0&&w.pending?btn('A sealed letter ›',letter,'red'):''}</article>
 <div class="row">${index+1<w.issues.length?btn('Older',()=>newspaper(index+1)):''}
 ${index?btn('Newer',()=>newspaper(index-1)):''}${btn('Back',()=>hub())}</div>`)
}
const encounters=[
 ['Royal banquet','The King needs a guest to taste the soup. The last one is still hiccupping.',
  ['Attend',{energy:-10,joy:25}],['Send a pie',{gold:-5,friends:1}]],
 ['A sore ankle','A heroic leap over a puddle has ended in a very ordinary ditch.',
  ['Hire a healer',{gold:-8,health:20}],['Limp home',{health:-6,joy:5}]],
 ['Suspicious merchant','A peddler offers a flask of “dragon fire”. It smells remarkably like apples.',
  ['Buy a flask',{gold:-10,energy:35}],['Report the scam',{gold:4}]],
 ['An unexpected will','Great-aunt Maud left a purse and a remarkably opinionated goat.',
  ['Take the purse',{gold:20}],['Adopt the goat',{joy:25,friends:1}]],
 ['A friendly wager','A rival challenges you to a dawn training session. The loser must polish both helmets.',
  ['Train together',{energy:-15,friends:1,joy:10}],['Polish helmets',{gold:12,joy:-4}]],
 ['Across the drawbridge','A wagon of turnips has overturned. The driver offers a reward.',
  ['Help unload',{energy:-10,gold:16}],['Share your lunch',{gold:-3,joy:12}]],
 ['A crooked endorsement','A merchant wants you to swear his enchanted socks won the tournament. Your sponsor will hear about it.',
  ['Take the bribe · lose sponsor and 5 fame',{gold:40},{scandal:true,fame:-5}],['Expose the fraud · +4 fame',{joy:5},{fame:4}]],
]
function letter(){
 const event=s.world.pending
 if(!event)return hub()
 const [name,story,...choices]=encounters[event.index]
 function choose([action,changes,effect]){
  if(Object.entries(changes).some(([key,value])=>s[key]+value<0))return letter()
  const result=[]
  for(const [key,value] of Object.entries(changes)){
   const old=s[key]
   s[key]=['energy','joy','health'].includes(key)?cap(old+value):old+value
   const delta=s[key]-old
   result.push((delta>0?'+':'')+delta+' '+key)
  }
  if(effect?.scandal&&s.estate.contract)endContract(false)
  if(effect?.fame)s.estate.fame=Math.max(0,s.estate.fame+effect.fame)
  const news=action+' · '+result.join(', ')
  s.world.issues[0].extra+=' '+news+'.'
  s.world.pending=null
  hub(news)
 }
 page('letter',()=>header()+`<h3>Letter from ${escapeText(event.rival)}</h3><h2>${name}</h2><p>${story}</p>
 <small>No time cost · Expires in ${event.expires-s.week} week(s)</small><hr>
 <div class="stack">${choices.map(option=>{
  const [label,changes]=option
  const cost=Object.entries(changes).map(([k,n])=>(n>0?'+':'')+n+' '+k).join(', ')
  if(Object.entries(changes).some(([k,n])=>s[k]+n<0))return '<small>'+label+' · Insufficient resources ('+cost+')</small>'
  return btn(label+'<br><small>'+cost+'</small>',()=>choose(option))
 }).join('')}${btn('Decide later',()=>hub())}</div>`)
}

function profile(r,back){
 const [trait,quote]=traits[r.trait]
 page({place:"challenger",hero:r},()=>`<div class="row player">${portrait(r)}<span>${r.name}<br><small>Age ${r.age} · ${r.age>=40?'Retired':trait}</small></span></div>
 ${r.age<40?btn(r.challengeSeason===seasonIndex()?'Challenged this season':'Issue challenge',()=>challengeList(r,()=>profile(r,back)),'red',r.challengeSeason===seasonIndex()):''}
 <hr><p>${quote}</p><h3>Specialty · ${sports[r.specialty]}</h3>
 <small>Sport · Rating · Your wins and losses</small>
 ${sports.map((name,i)=>`<div class="row fixture"><span>${name}</span><span>${r.ratings[i]} &nbsp; ${r.duels[i].join('–')}</span></div>`).join('')}
 ${Object.entries(r.meetings||{}).sort((a,b)=>b[1].week-a[1].week).map(([i,m])=>
  '<small>'+dateLine(m.week)+' · '+sports[i]+' '+m.score+'–'+m.target+(m.reply>=0?' · '+responses[m.reply][0]:'')+'</small>').join('')}
 ${rivalSocial(r,back)}<hr>${btn('Back',back)}`)
}
function league(){
 page('rivals',()=>districtHeader(2)+`<div class="activities">
 <div class="crossroads">${btn('Back',()=>hub())}<h2>Rivals</h2>${btn('Head to head',duels)}</div>
 <div>50 rivals · 12 weeks per season · Rivals retire at 40 · You retire at ${retirementAge}</div>
 ${chooseSport((a,i)=>{
  const rank=standings(i).findIndex(row=>!row.r)+1
  return rank?'#'+rank:'Unranked'
 },i=>board(i,league))}</div>`)
}
function duels(){
 const past=[...s.world.roster,...s.world.retired].filter(r=>r.meetings||r.duels.some(([w,l])=>w+l)).sort((a,b)=>Math.max(...Object.values(b.meetings||{}).map(m=>m.week),-1)-Math.max(...Object.values(a.meetings||{}).map(m=>m.week),-1))
 page('duels',()=>header()+`<div class="row"><h2>Head to head</h2>${btn('Back',league)}</div>
 <div class="stack">${past.map(r=>{
  const count=r.duels.reduce(([x,y],[w,l])=>[x+w,y+l],[0,0])
  return btn(r.name+' · '+count.join('–')+(r.age>=40?' (retired)':r.bond>=2?' · Friend':r.bond<=-2?' · Bitter rival':''),()=>profile(r,duels))
 }).join('')||'Compete to meet your first rival.'}</div>`)
}
function board(i,back=()=>sport(i),offset=0){
 const rows=standings(i),a=s.stats[i]
 const rank=rows.findIndex(row=>!row.r)+1
 const here=()=>board(i,back,offset)
 page('rankings',()=>`<div class="row"><h2>${sports[i]}</h2>${btn('Back',back)}</div><h3>World rankings</h3>
 <small>Your best against active rivals’ current ratings</small>
 <p class="note player">${rank?'#'+rank+' · '+escapeText(s.hero.name)+' (best) · '+a.best:'Compete to earn a ranking.'}</p>
 <div class="stack rankings">${rows.slice(offset,offset+8).map(({r,score},j)=>{
  const content=`<span class="row"><span>#${offset+j+1}</span>${portrait(r||s.hero)}<span class="player">${r?r.name:'You'}</span><strong>${score}</strong></span>`
  return r?btn(content,()=>profile(r,here)):'<div class="today">'+content+'</div>'
 }).join('')}</div><hr>
 <div class="row">${offset?btn('Previous',()=>board(i,back,offset-8)):''}<small>${offset+1}–${Math.min(offset+8,rows.length)} of ${rows.length}</small>
 ${offset+8<rows.length?btn('Next',()=>board(i,back,offset+8)):''}</div>
 <hr><h3>Recent tournaments</h3>
 ${a.history?.map(e=>`<p>${escapeText(e.name)} · ${e.win?'Win':e.draw?'Draw':'Loss'}<br><small>${dateLine(e.week)} · ${e.score} vs ${e.target} ${escapeText(e.rival||'')}</small></p>`).join('')||'<p>No scores yet.</p>'}`)
}
