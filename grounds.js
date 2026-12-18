// Three four-week months fit in each existing twelve-week season.
const cups=['Spring Cup','Harvest Cup','Winter Cup']
const cupWeek=()=>Math.ceil(week()/4)*4
const cupName=()=>cups[cupWeek()/4-1]
const championship=()=>finalWeek()&&s.stats.some(qualified)
const cupOpen=()=>week()===cupWeek()&&!championship()
const dueGames=()=>sports.filter((_,i)=>!finalWeek()&&s.stats[i].league.games.length+5===week())

function groundsEvents(){
 const due=dueGames()
 const weekly=finalWeek()?'Season break · Returns next week':due.length?due.length+(due.length===1?' fixture':' fixtures')+' due now':venue()+' · Opens & trials'
 const monthly=championship()?'Season finals · Enter now':cupName()+(cupOpen()?' · Enter now':' · Week '+cupWeek())
 function banner(i,label,caption,open,active=false){
  return btn(scene(i)+'<span>'+label+'<small>'+caption+'</small></span>',open,'discipline'+(active?' ready':''))
 }
 return `<div class="stack entries">
 ${btn('<span class="row">Month '+cupWeek()/4+' of 3<small>Calendar ›</small></span>',calendar,'midnight')}
 ${banner(0,'Training','Build skills & practise',()=>training())}
 ${banner(4,'Local weekly games',weekly,weeklyGames)}
 ${banner(1,'Monthly big tournament',monthly,tournaments,week()===cupWeek())}
 ${aleButton(()=>hub())}
 </div>`
}
function groundsSection(title,content){
 page(()=>header()+'<div class="stack activities"><div class="row"><h2>'+title+'</h2>'+btn('Back',()=>hub())+'</div>'+content()+'</div>')
}
function chooseSport(detail,open){
 return sports.map((name,i)=>btn(scene(i)+'<span>'+name+'<small>'+detail(s.stats[i],i)+'</small></span>',()=>open(i),'discipline')).join('')
}
function weeklyGames(){
 groundsSection('Local weekly games',()=>`
 ${finalWeek()?'<div class="note">Leagues resume next week. Visit the monthly tournament to compete now.</div>'+btn('Monthly big tournament',tournaments,'red'):
 '<div>'+eventName()+' · One fixture per week. Pick an Open for points or a trial for points and a town seal.</div>'}
 ${chooseSport(leagueLabel,i=>sport(i))}
 ${btn('My leagues',leagueOffice,'midnight')}`)
}
function training(){
 groundsSection('Training',()=>`
 <div>Gain a skill point for 15 energy and one week, or practise either event for free.</div>
 ${chooseSport(a=>'Skill '+a.skill+'/5'+(a.skill===5?' · Mastered':' · +'+a.skill*3+' bonus'),i=>trainingSport(i))}`)
}
function trainingSport(i,msg=''){
 const a=s.stats[i],again=text=>trainingSport(i,text)
 const practise=trial=>play(i,true,trial,null,{onPractice:again})
 page(()=>header()+sportHeading(i,sports[i],'Training · Skill '+a.skill+'/5')+`
 <div class="stack drills">
 <div class="row">Skill ${pips(a.skill,5)}</div>
 <div>+3 per skill point · +${a.skill*3} now</div>
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${a.skill===5?'<div class="note">Fully trained.</div>':btn('Train · 15 energy · 1 week',()=>train(i,again),'red')}
 ${week()===cupWeek()&&a.skill<5?'<small>Training this week skips the tournament.</small>':''}
 ${aleButton(()=>again())}
 <h3>Free practice</h3>
 ${btn(sports[i],()=>practise(false))}${btn(trialNames[i],()=>practise(true))}
 <div class="grid">${btn('Back',training)}${btn('Grounds',()=>hub(),'midnight')}</div></div>`)
}
function tournaments(){
 const finals=championship(),due=cupOpen()?dueGames():[]
 groundsSection('Monthly big tournament',()=>`
 <div class="cup-ribbon">${glyph('cup')}<span>${finals?'Season Championship':cupName()}<small>Week ${cupWeek()} · ${cupWeek()===week()?'Open now':'Opens in '+(cupWeek()-week())+' '+(week()+1===cupWeek()?'week':'weeks')}</small></span></div>
 ${finals?'<div>Choose one qualified sport for the season championship. Your final takes the place of the Winter Cup.</div>':
 '<div>Play one sport and its trial for gold, fame and a cup. Cups award no league points or seals.</div>'}
 ${due.length?'<div class="note">Entering uses this week. You will forfeit fixtures due now in '+due.join(', ')+'.</div>':''}
 ${finals?sports.map((name,i)=>qualified(s.stats[i])?btn(scene(i)+'<span>'+name+'<small>'+eventRules(i).name+'</small></span>',()=>sport(i),'discipline'):'').join(''):
 chooseSport((a,i)=>cupRules(i).prize+'g · '+trialNames[i],i=>cupEntry(i))}
 ${btn('Season calendar',calendar,'midnight')}`)
}
function cupEntry(i,msg=''){
 const a=s.stats[i],event=cupRules(i)
 const {rival,energy,loss,health,name,minimum,target,prize,fame}=event
 function enter(){
  if(!cupOpen())return tournaments()
  if(s.energy<energy||s.health<loss)return cupEntry(i,'You need '+energy+' energy and '+loss+' health to enter.')
  play(i,false,false,null,{monthly:true})
 }
 page(()=>header()+sportHeading(i,name,sports[i]+' · Week '+cupWeek())+`
 <div class="stack drills">
 <div class="matchbill">
 <h3>${sports[i]} + ${trialNames[i]}</h3>
 <p>Score at least ${minimum} in each leg. Your average plus ${bonus(a)} bonus must beat ${target}.</p>
 ${cupOpen()?'<div class="row challenger">'+portrait(rival)+'<span>'+rival.name+' · '+traits[rival.trait][0]+'</span></div>':'<small>Opponent announced on tournament day.</small>'}
 <div class="payout"><span>${glyph('coin')}${prize}g</span><span>+${fame} fame</span><span>1 week</span></div>
 <small>${energy} energy · ${health} health on a win, ${loss} on a loss</small></div>
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${cupOpen()?btn('Enter cup · '+energy+' energy',enter,'red'):'<div class="note">Opens in week '+cupWeek()+'.</div>'}
 ${aleButton(()=>cupEntry(i))}
 <div class="grid">${btn('Back',tournaments)}${btn('Grounds',()=>hub(),'midnight')}</div></div>`)
}

// Stock and purchases use the career save. Neither consumes a calendar week.
const ales=[
 {name:'Light Ale',energy:15,price:5,color:'#ffcb3d',shade:'#df8119'},
 {name:'Medium Ale',energy:30,price:10,color:'#e8771f',shade:'#aa3917'},
 {name:'Dark Ale',energy:50,price:15,color:'#773630',shade:'#421e2d'}
]
function tankard(ale){
 return `<svg class="tankard" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges">
 <path fill="#26182e" d="M2 4h3V2h7v1h5v3h2v2h4v10h-3v2h-3v3H2z"/>
 <path fill="#d99c4b" d="M15 9h7v8h-3v2h-4v-2h2v-2h3v-4h-5z"/>
 <path fill="#ffecaa" d="M3 7h13v15H3z"/>
 <path fill="${ale.shade}" d="M4 8h11v12H4z"/><path fill="${ale.color}" d="M5 8h8v11H5z"/>
 <path fill="#ffdb8c" d="M3 6h13v4h-3v2h-2V9H7v5H5v-4H3z"/>
 <path fill="#fffcea" d="M3 5h3V3h5v1h5v3h-3v2h-2V7H6v5H5V8H3zM6 15h1v3H6zM9 12h1v1H9z"/>
 </svg>`
}
function aleButton(back){
 const count=s.ales.reduce((n,v)=>n+v,0)
 return btn(tankard(ales[0])+'<span>Energy ales</span><small>'+count+' in pack ›</small>',()=>aleShop(back),'ale-link')
}
function aleShop(back,msg=''){
 function trade(i,buy){
  const ale=ales[i]
  if(buy){
   if(s.gold<ale.price)return
   s.gold-=ale.price
   s.ales[i]++
   msg=ale.name+' added to your pack.'
  }else{
   if(!s.ales[i]||s.energy===100)return
   const before=s.energy
   s.energy=cap(s.energy+ale.energy)
   s.ales[i]--
   msg=ale.name+' restored '+(s.energy-before)+' energy.'
  }
  save()
  aleShop(back,msg)
 }
 page(()=>header()+`<div class="stack activities">
 <div class="row"><h2>Energy ales</h2>${btn('Back',back)}</div>
 <div>Alcohol-free festival ales. Drink from your pack without spending a week.</div>
 <div class="note" role="status">${msg||(s.energy===100?'Energy full. Stock up for later.':'Energy caps at 100.')}</div>
 ${ales.map((ale,i)=>`<div class="ale-row">
 ${tankard(ale)}<div><h3>${ale.name}</h3><small>+${ale.energy} energy · ${s.ales[i]} in pack</small></div>
 <div class="grid" role="group" aria-label="${ale.name}">
 ${btn('Buy · '+ale.price+'g',()=>trade(i,true),'midnight',s.gold<ale.price)}
 ${btn('Drink',()=>trade(i,false),'red',!s.ales[i]||s.energy===100)}</div></div>`).join('')}
 </div>`)
}
