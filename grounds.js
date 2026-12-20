// Three four-week months fit in each existing twelve-week season.
const cups=['Spring Cup','Harvest Cup','Winter Cup']
const cupWeek=()=>Math.ceil(week()/4)*4
const cupName=()=>cups[cupWeek()/4-1]
const championship=()=>finalWeek()&&s.stats.some(qualified)
const cupOpen=()=>week()===cupWeek()&&!championship()
const dueGames=()=>sports.filter((_,i)=>!finalWeek()&&s.stats[i].league.games.length+5===week())

// Text floats above each destination, with a larger transparent touch target.
function mapSign(name,open,place,caption=''){
 return btn('<span>'+name+(caption?'<small>'+caption+'</small>':'')+'</span>',open,'map-sign '+place)
}
function locationTitle(title){
 return `<h2>${title}</h2>`
}
function groundsEvents(msg){
 const due=dueGames()
 const weekly=finalWeek()?'Season break · Returns next week':due.length?due.length+(due.length===1?' fixture':' fixtures')+' due now':venue()+' · Opens & trials'
 const monthly=championship()?'Season finals · Enter now':cupName()+(cupOpen()?' · Enter now':' · Week '+cupWeek())
 const alert=anniversaryDue()?'Anniversary today · Open Map':partner()?.upset?'Make amends · Open Map':s.world.pending?'Letter waiting · Open Map' :''
 return `<div class="grounds">
 ${locationTitle('Tournament District')}
 <div class="location-map entries">
 <picture>
 <source media="(max-aspect-ratio: 7/10)" srcset="art/lists-portrait.webp">
 <source media="(min-aspect-ratio: 4/3)" srcset="art/lists-wide.webp">
 <img loading="lazy" draggable="false" src="art/lists.webp" alt="Two jousters charge past the royal box. Archers and swordsmen practise among racks of armour.">
 </picture>
 ${mapSign('Training',training,'range-pin')}
 ${mapSign('Weekly Tournaments',weeklyGames,'lists-pin',weekly)}
 ${mapSign('Monthly Tournaments',tournaments,'royal-pin'+(week()===cupWeek()?' ready':''),monthly)}
 </div>
 <div class="field-info" tabindex="0">
 ${injuryWeeks()?'<small>'+fitnessNote()+'</small>':''}
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${s.estate.notice?'<div class="note player">'+escapeText(s.estate.notice)+'</div>':''}
 ${alert?'<small>'+alert+'</small>':''}
 </div>
 </div>`
}
function groundsSection(title,content,back=()=>hub()){
 const place=title==='Weekly Tournaments'?'weekly':title==='Monthly Tournaments'?'monthly':'practice'
 page(place,()=>header(false)+'<div class="stack activities"><div class="row"><h2>'+title+'</h2>'+btn('Back',back)+'</div>'+content()+'</div>')
}
function chooseSport(detail,open){
 return sports.map((name,i)=>btn(scene(i)+'<span>'+name+'<small>'+detail(s.stats[i],i)+'</small></span>',()=>open(i),'discipline')).join('')
}
function weeklyGames(){
 groundsSection('Weekly Tournaments',()=>`
 ${finalWeek()?'<div class="note">Leagues resume next week. '+btn('Monthly Tournaments',tournaments,'red')+'</div>':
 '<div>'+eventName()+' · One fixture per week. Pick an Open for points or a trial for points and a town seal.</div>'}
 ${chooseSport(leagueLabel,i=>sport(i))}
 ${btn('Season calendar',calendar)}
 ${btn('My leagues',leagueOffice,'midnight')}`)
}
function tournaments(){
 const finals=championship(),due=cupOpen()?dueGames():[]
 groundsSection('Monthly Tournaments',()=>`
 <div class="cup-ribbon">${glyph('cup')}<span>${finals?'Season Championship':cupName()}<small>Week ${cupWeek()} · ${cupWeek()===week()?'Open now':'Opens in '+(cupWeek()-week())+' '+(week()+1===cupWeek()?'week':'weeks')}</small></span></div>
 ${finals?'<div>Choose one qualified sport for the season championship. Your final takes the place of the Winter Cup.</div>':
 '<div>Pick a sport, then a two-leg cup or a 16-player knockout. No league points or seals.</div>'}
 ${due.length?'<div class="note">Entry forfeits due fixtures in '+due.join(', ')+'.</div>':''}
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
  play(i,false,false,null,{monthly:true,reply:replyChoice()})
 }
 const lineup=matchday('sport'+i,i,cupOpen()?rival:null,a.rank,forecast(s.week+cupWeek()-week()))
 page(lineup,()=>header()+sportHeading(i,name,sports[i]+' · Week '+cupWeek())+`
 <div class="stack drills">
 <div class="matchbill">
 <h3>${sports[i]} + ${trialNames[i]}</h3>
 ${cupOpen()?introductions(i,rival)+matchBrief(i,rival):''}
 <p>Score at least ${minimum} in each leg. Your average plus your ${signedBonus(a)} bonus must beat ${target}.</p>
 ${cupOpen()?'<div class="row challenger">'+portrait(lineup.guest)+'<span>'+rival.name+' · '+traits[rival.trait][0]+'</span></div>':'<small>Opponent announced on tournament day.</small>'}
 <div class="payout"><span>${glyph('coin')}${prize}g</span><span>+${fame} fame</span><span>1 week</span></div>
 <small>${energy} energy · ${health} health on a win, ${loss} on a loss</small></div>
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${cupOpen()?btn('Enter cup · '+energy+' energy',enter,'red'):'<div class="note">Opens in week '+cupWeek()+'.</div>'}
 ${btn('Knockout · 16 entrants',()=>drawEntry(i))}
 ${aleButton(()=>cupEntry(i))}
 <div class="grid">${btn('Back',tournaments)}${btn('District',()=>hub(),'midnight')}</div></div>`)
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
 page('ale',()=>header()+`<div class="stack activities">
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
