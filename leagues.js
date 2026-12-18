// Eight entrants, seven rounds. Keep the hero fixed at index 0, rotating
// the other seven seats so each pair meets exactly once.
const ordered=l=>l.rows.slice().sort((a,b)=>b.pts-a.pts||b.w-a.w||b.diff-a.diff||a.id-b.id)
const placeOf=l=>ordered(l).findIndex(row=>row.id===-1)+1
const topTwo=a=>a.league.games.length===7&&placeOf(a.league)<=2
const promotes=a=>a.rank===0&&topTwo(a)&&completedHeats(a)
function newLeague(i){
 const a=s.stats[i],goal=34+a.rank*11+Math.min(10,age()-16)
 const pool=s.world.roster.slice().sort((x,y)=>Math.abs(x.ratings[i]-goal)-Math.abs(y.ratings[i]-goal)).slice(0,14)
 const entrants=[{id:-1,name:s.hero.name}]
 while(entrants.length<8)entrants.push(pool.splice(roll(pool.length),1)[0])
 return {season:seasonIndex(),rank:a.rank,games:[],rows:entrants.map(r=>({
  id:r.id,name:r.name,rating:r.ratings?.[i]||0,w:0,d:0,l:0,pts:0,diff:0
 }))}
}
function opponent(i){
 const l=s.stats[i].league
 const row=l.rows[l.games.length+1]||ordered(l).find(r=>r.id!==-1)
 return s.world.roster.find(r=>r.id===row.id)
}
function playRound(l,entry=null){
 const round=l.games.length
 if(round>=7)return
 function pair(a,b,x,y){
  a.diff+=x-y;b.diff+=y-x
  if(x===y){a.d++;b.d++;a.pts++;b.pts++}
  else{
   const [winner,loser]=x>y?[a,b]:[b,a]
   winner.w++;winner.pts+=3;loser.l++
  }
 }
 const x=entry?.score??0,y=entry?.target??30
 pair(l.rows[0],l.rows[round+1],x,y)
 l.games.push(entry?{x,y,trial:entry.trial,week:week()}:null)
 const seat=n=>l.rows[1+(7+round+n)%7]
 for(let n=1;n<=3;n++){
  const left=seat(n),right=seat(-n)
  pair(left,right,left.rating+roll(23),right.rating+roll(23))
 }
}
function initLeagues(){
 s.stats.forEach((a,i)=>{
  if(a.league?.season===seasonIndex())return
  if(a.league)a.lastLeague=a.league
  a.league=newLeague(i)
  while(a.league.games.length<week()-5)playRound(a.league)
 })
}
function settleLeagues(){
 const news=[]
 s.stats.forEach((a,i)=>{
  const l=a.league
  if(l.games.length<week()-4&&l.games.length<7){
   if(l.games.some(Boolean))news.push(sports[i]+' fixture forfeited.')
   playRound(l)
  }
  if(!finalWeek())return
  if(promotes(a))news.push(sports[i]+' · '+promote(i))
  if(placeOf(l)===1&&l.games.some(Boolean)){
   s.gold+=30
   remember(null,tiers[l.rank]+' league title',sports[i]+' · '+l.rows[0].pts+' points · +30g')
   news.push(sports[i]+' league champion +30g.')
  }
  delete a.legacyFinal
 })
 return news.join(' ')
}
function division(i,previous=false,trial=false,back=()=>sport(i,'',trial)){
 const a=s.stats[i],l=previous?a.lastLeague:a.league
 const n=l.games.length
 page('rankings',()=>`${sportHeading(i,tiers[l.rank]+' League',sports[i]+' · Season '+(l.season+1))}
 <div class="row"><span>${n}/7 fixtures · ${l.rows[0].pts} pts</span>${btn('Back',back)}</div>
 <table class="league"><thead><tr><th>#</th><th>Challenger</th><th>W</th><th>D</th><th>L</th><th>±</th><th>Pts</th></tr></thead>
 <tbody>${ordered(l).map((r,j)=>`<tr class="${r.id===-1?'mine':''}"><td>${j+1}</td><td class="player">${escapeText(r.name)}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.diff}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table>
 <small>Win 3 · Draw 1 · Loss 0. Ties go to most wins, then score difference, then entrant ID. First place wins 30g.</small>
 <p class="note">Finish in the top two and meet the licence goals for ${l.rank===0?'automatic County promotion at season end.':'a week 12 final.'}</p>
 <div class="stack">${previous?'':btn('Check licence goals',()=>licenceCard(i,trial),'midnight')}
 ${a.lastLeague?btn(previous?'Current season':'Previous season',()=>division(i,!previous,trial,back)):''}</div>
 <hr><h3>Fixtures</h3><p>Play early or by the deadline shown. Miss it and you forfeit 0–30.</p>
 ${l.rows.slice(1).map((r,j)=>{
  const game=l.games[j]
  return `<div class="fixture row ${n===j?'today':''}"><span>${r.name}</span><small>${game?(game.trial?'Trial':'Open')+' '+game.x+'–'+game.y:game===null?'Forfeit':'By week '+(j+5)}</small></div>`
 }).join('')}<hr>${btn('Go to sport',()=>sport(i,'',trial),'red event')}`)
}

function leagueOffice(){
 page('leagues',()=>districtHeader(4)+`<div class="activities">
 <div class="crossroads">${btn('Return to district',()=>hub())}<h2>My leagues</h2>${btn('Rules',leagueRules)}</div>
 <div>Season ${seasonIndex()+1} of ${retirementAge-16} · Choose a sport to see its table.</div>
 ${chooseSport(a=>{
  const l=a.league,n=l.games.length
  return tiers[a.rank]+' · '+(n?'#'+placeOf(l)+' · ':'')+l.rows[0].pts+' pts<br>'+(n===7?nextGoal(a):'Play by week '+(5+n))
 },i=>division(i,false,false,leagueOffice))}</div>`)
}
function leagueRules(){
 page('rankings',()=>header()+`<div class="row"><h2>League rules</h2>${btn('Back',leagueOffice)}</div>
 <p>One fixture per rival. Choose an Open or a trial. Trials also award town seals.</p>
 <p>Seven matches share eleven weeks. The first is due in week 5, then one each week. An unplayed fixture counts as a loss in that sport.</p>
 <p>Each sport keeps its licence. Focus on one league or divide your weeks between them. Only one final fits in week 12.</p>`)
}
function leagueLabel(a){
 const l=a.league,n=l.games.length
 if(a.won)return '♛ Won'
 const details=qualified(a)?'Final ready':promotes(a)?'Promotion':n===7?'Season over':n+5===week()?'Due now':n?'#'+placeOf(l)+' · '+l.rows[0].pts+' pts':'League'
 return tiers[a.rank]+' · '+details
}
