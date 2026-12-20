// Town seals last for a licence. A fresh set each season earns a finals berth.
const retirementAge=60
const ladder=[
 {wins:4,towns:2,fresh:0,finals:0},
 {wins:7,towns:3,fresh:1,finals:1},
 {wins:10,towns:5,fresh:2,finals:2},
 {wins:0,towns:0,fresh:3,finals:1}
]
const techniques=[
 [['Wind reader','Halve wind drift. Gain more time to shoot pop-ups.'],['Still eye','Slow target movement by 30%. Enlarge pop-ups.']],
 [['Steady seat','Halve lance sway. Slow approaching rings.'],['Quick hands','Reduce early strike penalties by 25%. Widen rings.']],
 [['Iron guard','Block without taking damage. Slow the parry pattern.'],['Riposte','Counters deal 10 more damage. Recover one missed parry.']],
 [['Keen edge','Reduce glancing penalties by 40%. Widen the chop zone.'],['Patient throw','Slow axe spin by 30%. Slow the axe above the log.']],
 [['Light saddle','Each sprint costs 8 less stamina. Steer faster through gates.'],['High step','Jump 10 units higher. Leap over one missed gate.']]
]
const trialNames=['Pop-up range','Ring tilting','Parry drill','Split the log','Mounted slalom']
const trialTips=[
 'Tap the red targets before they drop. Spare the blue shields.',
 'Drag the lance tip inside each gold ring as it reaches you.',
 'Watch the sword strikes, then repeat their directions in order.',
 'Lock the axe over the gold notch, then chop in the green zone.',
 'Steer through the gold gates. Pick the correct lane before the line reaches your horse.'
]
const seasonIndex=()=>Math.floor(s.week/12)
const freshSeals=a=>a.road.year===seasonIndex()?a.road.fresh:[]
const completedHeats=a=>a.road.wins>=ladder[a.rank].wins&&a.road.seals.length>=ladder[a.rank].towns
const qualified=a=>a.rank>0&&(a.legacyFinal||topTwo(a)&&completedHeats(a)&&freshSeals(a).length>=ladder[a.rank].fresh)
const eligible=a=>finalWeek()?qualified(a):a.league.games.length<7
const licenceGoal=rank=>rank===3?'Royal crown':tiers[rank+1]+' licence'
const progress=(value,goal)=>Math.min(value,goal)+'/'+goal
function newRoad(){
 return {wins:0,seals:[],finals:0,year:seasonIndex(),fresh:[]}
}
function initCircuit(){
 for(const a of s.stats){
  if(a.road)continue
  a.road=newRoad()
  // Honour an already earned final in a save from before town trials.
  if(a.rank>0&&a.season===seasonIndex()){
   a.legacyFinal=true
   const gate=ladder[a.rank]
   a.road.wins=gate.wins
   a.road.seals=towns.slice(0,gate.towns)
   a.road.fresh=towns.slice(0,gate.fresh)
  }
  a.careerWins=Math.max(a.rank?2:0,(a.history||[]).filter(e=>e.win).length)
  delete a.season
 }
 initLeagues()
}
function nextGoal(a){
 const r=a.road,g=ladder[a.rank]
 if(promotes(a))return 'Promotion secured'
 if(qualified(a))return finalWeek()?'Final ready':'Qualified · Week 12'
 if(a.league.games.length===7)return 'Season complete'
 if(r.seals.length<g.towns)return progress(r.seals.length,g.towns)+' town seals'
 if(r.wins<g.wins)return progress(r.wins,g.wins)+' wins'
 if(freshSeals(a).length<g.fresh)return progress(freshSeals(a).length,g.fresh)+' seals this season'
 return 'Finish in the top two'
}
// Monthly cups use the same two-leg scoring as finals, with their own purse
// and opponent. They never grant league points, seals or a royal crown.
function cupRules(i){
 const a=s.stats[i],rank=a.rank
 const rival=ordered(a.league).find(row=>row.id!==-1)
 return {name:cupName(),rival:s.world.roster.find(r=>r.id===rival.id),
  minimum:[30,45,60,70][rank],target:[62,82,99,112][rank],
  energy:35,health:8,loss:14,prize:80+20*rank,fame:10,final:false}
}
function eventRules(i,trial=false){
 const a=s.stats[i],rival=opponent(i),rank=a.rank
 const final=finalWeek(),hard=trial||final
 // The opponent's form matters inside each division, but a weak draw cannot
 // bypass its standard and even the hardest opponent can be beaten.
 const floor=(final?[0,86,108,118]:trial?[57,78,96,108]:[31,48,65,78])[rank]
 const champion=rival.id===a.league.holder
 const form=Math.round((rival.ratings[i]-(34+rank*11))/3)+(champion?4:0)
 const target=Math.min(120,Math.max(floor,floor+Math.min(5,form)))
 const name=final&&rank===3?'King’s Tournament':trial&&!final?venue()+' Trial':eventName()
 return {rival,hard,final,name,target,minimum:[0,50,65,75][rank],energy:hard?35:25,health:hard?8:5,loss:hard?14:10,
  prize:payout(a)+(trial&&!final?20:0),fame:final?12:hard?8:5}
}
function awardVictory(i,event){
 const a=s.stats[i],r=a.road,g=ladder[a.rank],updates=[]
 a.careerWins++
 if(a.careerWins===2)updates.push('Techniques unlocked! Choose one on your licence card.')
 if(event.final){
  r.finals++
  if(a.rank===3){
   a.won=true
   return crowns()===5?'Grand Champion!':'Royal crown won!'
  }
  updates.push(progress(r.finals,g.finals)+' championships.')
 }else{
  if(a.rank<3)r.wins++
  if(event.hard){
   if(r.year!==seasonIndex()){r.year=seasonIndex();r.fresh=[]}
   if(!r.fresh.includes(venue())){
    r.fresh.push(venue())
    updates.push(venue()+' seal earned.')
   }
   if(a.rank<3&&!r.seals.includes(venue()))r.seals.push(venue())
  }
 }
 if(event.final&&r.finals>=g.finals)updates.push(promote(i))
 else if(!event.final)updates.push(nextGoal(a)+'.')
 return updates.join(' ')
}
function promote(i){
  const a=s.stats[i]
  a.rank++
  a.road=a.reserve?.[a.rank]||newRoad()
  if(a.reserve)delete a.reserve[a.rank]
  const title=tiers[a.rank]+' licence earned!'
  remember('licence'+i+'-'+a.rank,title,sports[i]+' · '+a.careerWins+' career wins')
  return title
}
function sealRow(a){
 return '<div class="seals">'+towns.map(t=>{
  const fresh=freshSeals(a).includes(t),earned=a.road.seals.includes(t)
  return '<span class="'+(fresh?'fresh':earned?'earned':'')+'">'+(fresh?'★ ':earned?'✓ ':'')+t+'</span>'
 }).join('')+'</div>'
}
function licenceCard(i,trial=false){
 const a=s.stats[i],r=a.road
 function select(n){
  a.technique=n
  save()
  licenceCard(i,trial)
 }
 page('sport'+i,()=>header()+`${sportHeading(i,sports[i],a.careerWins+' career wins')}
 <div class="row"><h3>Road to the crown</h3>${btn('Back',()=>sport(i,'',trial))}</div>
 <p>Finish in the top two. Win town trials in different places. A trial also counts as a win. Your wins and seals last until promotion.</p>
 ${sealRow(a)}
 <small>★ This season · ✓ Earlier seasons</small>
 ${ladder.map((g,j)=>{
  const active=j===a.rank,done=j<a.rank||j===3&&a.won
  const mark=(n,total)=>active?progress(n,total):total
  const goals=[]
  if(g.wins)goals.push(mark(r.wins,g.wins)+' wins',mark(r.seals.length,g.towns)+' towns')
  if(g.finals)goals.push(mark(r.finals,g.finals)+' final'+(g.finals>1?'s':''))
  return `<div class="rung ${active?'current':''}">${emblem(8+j)}<div class="row"><span>${done?'✓ ':''}${licenceGoal(j)}</span><small>${active?'NOW':done?'Earned':'Locked'}</small></div>
  ${done?'':`<small>${goals.join(' · ')}${g.fresh?'<br>For each final · '+mark(freshSeals(a).length,g.fresh)+' towns this season':''}</small>`}</div>`
 }).join('')}
 <p>Finish in the league’s top two with all goals met. County promotion happens at season end. Only one championship per season. Your career ends at ${retirementAge}.</p>
 <h3>Techniques</h3>
 ${a.careerWins<2?'<p>Win twice to unlock both techniques.</p>':'<p>Equip one at a time. Swap freely between events.</p>'}
 <div class="stack">${techniques[i].map(([name,desc],n)=>{
  const label=name+'<br><small>'+desc+'</small>'
  return a.careerWins<2?'<div class="note">'+label+'</div>':btn((a.technique===n?'✓ ':'')+label,()=>select(n),a.technique===n?'midnight':'')
 }).join('')}${btn('Return to sport',()=>sport(i,'',trial),'red')}</div>`)
}
