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
 // Keep the defending champion in the draw until they retire. A new tier
 // starts with the strongest local contender defending its title.
 const defender=a.holders?.[a.rank]
 const champion=defender===-1?entrants[0]:s.world.roster.find(r=>r.id===defender)||
  pool.reduce((x,y)=>x.ratings[i]>y.ratings[i]?x:y)
 if(champion.id!==-1){
  entrants.push(champion)
  if(pool.includes(champion))pool.splice(pool.indexOf(champion),1)
 }
 while(entrants.length<8)entrants.push(pool.splice(roll(pool.length),1)[0])
 if(champion.id!==-1){
  const slot=2+roll(6)
  entrants[1]=entrants[slot]
  entrants[slot]=champion
 }
 return {season:seasonIndex(),rank:a.rank,games:[],holder:champion.id,results:[],rows:entrants.map(r=>({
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
 l.results??=[]
 l.results[round]=[]
 const seat=n=>l.rows[1+(7+round+n)%7]
 for(let n=1;n<=3;n++){
  const left=seat(n),right=seat(-n)
  const form=row=>row.rating+roll(23)+(row.id===l.holder?5:0)
  const u=form(left),v=form(right)
  pair(left,right,u,v)
  l.results[round].push({left:left.id,right:right.id,u,v})
 }
}
function initLeagues(){
 s.stats.forEach((a,i)=>{
  if(a.league?.season===seasonIndex()){
   a.league.holder??=a.league.rows.slice(1).sort((x,y)=>y.rating-x.rating)[0].id
   return
  }
  if(a.league)a.lastLeague=a.league
  a.league=newLeague(i)
  while(a.league.games.length<week()-5)playRound(a.league)
 })
}
const atRisk=l=>l.rank>0&&l.games.filter(Boolean).length>=3&&placeOf(l)>=7
function settleLeagues(){
 const news=[]
 s.stats.forEach((a,i)=>{
  const l=a.league
  if(l.games.length<week()-4&&l.games.length<7){
   if(l.games.some(Boolean))news.push(sports[i]+' fixture forfeited.')
   playRound(l)
  }
  if(!finalWeek())return
  const table=ordered(l),position=placeOf(l),played=l.games.filter(Boolean).length
  a.holders??={}
  a.holders[l.rank]=table[0].id
  l.awards=[]
  const award=(title,gold)=>{
   l.awards.push({title,gold})
   s.gold+=gold
   remember(null,title,sports[i]+' · '+l.rows[0].pts+' points · +'+gold+'g')
   news.push(sports[i]+' · '+title+' +'+gold+'g.')
  }
  if(promotes(a))news.push(sports[i]+' · '+promote(i))
  else if(atRisk(l)&&a.rank===l.rank){
   a.reserve??={}
   a.reserve[a.rank]=a.road
   a.rank--
   a.road=newRoad()
   l.relegated=true
   const message=sports[i]+' relegated to '+tiers[a.rank]+'.'
   news.push(message)
   remember(null,'Relegation',message+' Licence progress held in reserve.')
  }
  if(played&&position===1&&l.holder!==-1&&l.rank>=2){
   const holder=l.rows.find(row=>row.id===l.holder)
   if(holder){
    award('Legend dethroned',25)
    l.dethroned=holder.name
   }
  }
  if(played&&position===1)award(tiers[l.rank]+' league title',30)
  if(played&&position===2)award('Runner-up',15)
  if(l.rows[0].w===7)award('Perfect season',20)
  if(played>=3&&l.rows[0].l===0&&l.rows[0].d>0)award('Unbeaten season',10)
  delete a.legacyFinal
 })
 return news.join(' ')
}
function division(i,previous=false,trial=false,back=()=>sport(i,'',trial)){
 const a=s.stats[i],l=previous?a.lastLeague:a.league
 const n=l.games.length
 page('rankings',()=>`${sportHeading(i,tiers[l.rank]+' League',sports[i]+' · Season '+(l.season+1))}
 <div class="row"><span>${n}/7 fixtures · ${l.rows[0].pts} pts</span>${btn('Back',back)}</div>
 ${!previous&&l.rank>=2&&l.holder!==-1?'<small>League legend · Take first to dethrone them for an extra 25g.</small>':''}
 <h3>♛ ${previous?'Season winner':'Defending champion'} · ${escapeText((previous?ordered(l)[0]:l.rows.find(r=>r.id===l.holder)||ordered(l)[0]).name)}</h3>
 ${previous?(l.awards||[]).map(m=>'<span class="earned">'+m.title+' · +'+m.gold+'g</span>').join(''):''}
 ${l.relegated?'<p>Relegated · Licence progress saved</p>':!previous&&atRisk(l)?'<p class="danger">Relegation zone · Finish sixth or higher</p>':''}
 <table class="league"><thead><tr><th>#</th><th>Challenger</th><th>W</th><th>D</th><th>L</th><th>±</th><th>Pts</th></tr></thead>
 <tbody>${ordered(l).map((r,j)=>`<tr class="${r.id===-1?'mine':l.rank&&j>=6?'danger':''}"><td>${j+1}</td><td class="player">${r.id===l.holder?'♛ ':''}${escapeText(r.name)}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.diff}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table>
 <small>Win 3 · Draw 1 · Loss 0. Ties go to most wins, then score difference, then entrant ID. First wins 30g, second wins 15g.</small>
 <p class="note">Finish in the top two and meet the licence goals for ${l.rank===0?'automatic County promotion at season end.':'a week 12 final.'}</p>
 ${l.rank?'<small>After three played fixtures, seventh and eighth drop a division. Crowns stay yours.</small>':''}
 <div class="stack">${l.results?.some(Boolean)?btn('Watch other results',()=>roundReport(i,l,()=>division(i,previous,trial,back)),'red'):''}
 ${previous?'':btn('Check licence goals',()=>licenceCard(i,trial),'midnight')}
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
 <div>Season ${seasonIndex()+1} of ${retirementAge-(s.startAge||16)} · Choose a sport to see its table.</div>
 ${chooseSport(a=>{
  const l=a.league,n=l.games.length
  return tiers[a.rank]+' · '+(n?'#'+placeOf(l)+' · ':'')+l.rows[0].pts+' pts<br>'+(n===7?nextGoal(a):'Play by week '+(5+n))
 },i=>division(i,false,false,leagueOffice))}</div>`)
}
function leagueRules(){
 page('rankings',()=>header()+`<div class="row"><h2>League rules</h2>${btn('Back',leagueOffice)}</div>
 <p>One fixture per rival. Choose an Open or a trial. Trials also award town seals.</p>
 <p>Seven matches share eleven weeks. The first is due in week 5, then one each week. An unplayed fixture counts as a loss in that sport.</p>
 <p>Above Unlicensed, finishing seventh or eighth after playing at least three fixtures sends you down. Earn promotion to restore your saved licence progress. Crowns and equipment are permanent.</p><p>Win all seven for an extra 20g. Finish unbeaten with a draw for 10g. Only one final fits in week 12.</p>`)
}
function leagueLabel(a){
 const l=a.league,n=l.games.length
 if(atRisk(l))return tiers[l.rank]+' · #'+placeOf(l)+' · At risk'
 if(a.won)return '♛ '+tiers[a.rank]+' · '+l.rows[0].pts+' pts'
 const details=qualified(a)?'Final ready':promotes(a)?'Promotion':n===7?'Season over':n+5===week()?'Due now':n?'#'+placeOf(l)+' · '+l.rows[0].pts+' pts':'League'
 return tiers[a.rank]+' · '+details
}

// Reveal the scores already used by the table. Watching never rolls a match.
function roundReport(i,l,back,round=l.results.length-1,selected=0){
 const name=id=>l.rows.find(row=>row.id===id).name
 const matches=l.results[round]
 const show=n=>roundReport(i,l,back,n)
 const {left,right,u,v}=matches[selected]
 const entrant=id=>{
  const r=s.world.roster.find(r=>r.id===id)||s.world.retired.find(r=>r.id===id)
  return {skin:r.skin,coat:r.coat,hair:r.hair,style:id%4,item:l.rank,crest:id%4,discipline:i}
 }
 const hero=entrant(left),guest=entrant(right)
 if(guest.coat===hero.coat)guest.coat=(hero.coat+1)%4
 const context={place:'standings',rank:l.rank,hero,guest,outcome:u>v?'Victory!':u===v?'Draw':'Defeat'}
 page(context,()=>`<h2>Elsewhere in the league</h2>
 <h3>${sports[i]} · Season ${l.season+1} · Round ${round+1}</h3>
 <small>Tap a score to watch the ceremony</small>
 <div class="results-feed ${selected?'review':''}">${matches.map(({left,right,u,v},j)=>`
 <div style="--delay:${j*.58}s">
 ${btn(`<span class="scoreline"><span class="${u>v?'earned':''}">${name(left)}</span><b>${u} – ${v}</b><span class="${v>u?'earned':''}">${name(right)}</span></span>`,()=>roundReport(i,l,back,round,j),j===selected?'highlight':'midnight')}
 <small>${u===v?'Points shared':name(u>v?left:right)+' wins'+((u>v?right:left)===l.holder?' against the champion!':' · +3 pts')}</small>
 </div>`).join('')}</div>
 <div class="row">${btn('‹ Earlier',()=>show(round-1),'',!l.results[round-1])}
 ${btn('Table',back,'red')}${btn('Later ›',()=>show(round+1),'',!l.results[round+1])}</div>`)
}
