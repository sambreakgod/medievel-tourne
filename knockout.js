// The first seat belongs to the player until elimination. Store the seed,
// opponents and every settled result so viewing a draw never rerolls it.
const stagesOfCup=['Round of 16','Quarter-final','Semi-final','Final']
const drawPurse=(rank,wins)=>[5,25,55,95,165][wins]+rank*wins*10
function drawEntry(i){
 const a=s.stats[i]
 page(matchday('sport'+i,i,null),()=>header()+`
 <h2>${cupName()} · Knockout</h2>
 <h3>${sports[i]} · 16 entrants</h3>
 <p>Win four matches. The quarter-final uses ${trialNames[i]}. The final averages both events. The opponent wins ties, so beat the target.</p>
 <div class="stack">${stagesOfCup.map((title,j)=>'<div class="row"><span>'+title+'</span><small>Win · '+drawPurse(a.rank,j+1)+'g total</small></div>').join('')}
 <p>One week · 35 energy · 10 health. Your last win sets the purse. An opening defeat pays 5g. No league points or seals.</p>
 ${dueGames().length?'<small>Forfeits due fixtures in '+dueGames().join(', ')+'.</small>':''}
 ${cupOpen()?btn('Join draw',()=>beginDraw(i),'red',s.energy<35||s.health<10):'<small>Opens in week '+cupWeek()+'</small>'}
 ${btn('Back',()=>cupEntry(i))}</div>`)
}
function beginDraw(i){
 if(s.draw)return drawPage()
 if(!cupOpen()||s.energy<35||s.health<10)return cupEntry(i)
 const pool=s.world.roster.slice()
 const entrants=[{id:-1,name:s.hero.name}]
 while(entrants.length<16){
  const r=pool.splice(roll(pool.length),1)[0]
  entrants.push({id:r.id,name:r.name,rating:r.ratings[i]})
 }
 s.draw={i,rank:s.stats[i].rank,week:s.week,name:cupName(),entrants,seats:entrants.map((_,j)=>j),rounds:[]}
 save()
 drawPage()
}
function knockoutEvent(d){
 const r=d.rounds.length
 const guest=d.entrants[d.seats[1]]
 const rival=s.world.roster.find(p=>p.id===guest.id)
 const target=[32,48,62,75][d.rank]+10*r+Math.floor(guest.rating/20)
 return {rival,target,final:r===3,name:stagesOfCup[r]}
}
function drawPage(){
 const d=s.draw,r=d.rounds.length,i=d.i
 const {rival,target,final,name}=knockoutEvent(d)
 page(matchday('sport'+i,i,rival),()=>`<h2>${name}</h2>
 <h3>${d.name} · ${sports[i]}</h3>
 ${introductions(i,rival)}
 <p>${final?'Average both legs':r===1?trialNames[i]:sports[i]} · Beat ${target} · Bonus ${signedBonus(s.stats[i])}</p>
 <p class="earned">Win for ${drawPurse(d.rank,r+1)}g · ${d.seats.length} left</p>
 ${matchBrief(i,rival)}
 ${btn('Play '+name,()=>play(i,false,r===1,null,{knockout:r,reply:replyChoice()}),'red')}
 ${btn('View bracket',()=>bracket(d,drawPage))}
 ${btn('Withdraw',()=>page('honours',()=>`<h2>Concede this round?</h2><p>The tournament will cost one week, 35 energy and 10 health. Keep ${drawPurse(d.rank,r)}g.</p>
 ${btn('Keep playing',drawPage,'red')}${btn('Concede',()=>finishDraw(i,0,[],null,{knockout:r},true))}`))}`)
}
function playPairs(d,playerScore,target){
 const scores=[],next=[]
 for(let j=0;j<d.seats.length;j+=2){
  const left=d.seats[j],right=d.seats[j+1]
  const score=n=>Math.round(.74*d.entrants[n].rating)+roll(34)+d.rounds.length*6
  const x=left===0?playerScore:score(left),y=left===0?target:score(right)
  const winner=x>y?left:right
  next.push(winner)
  scores.push({left,right,x,y,winner})
 }
 d.rounds.push(scores)
 d.seats=next
}
function finishDraw(i,points,rounds,firstLeg,options,concede=false){
 const d=s.draw
 if(!d||d.i!==i||d.week!==s.week||options.knockout!==d.rounds.length)return
 const {rival,target,final,name}=knockoutEvent(d)
 if(final&&firstLeg===null&&!concede)return
 const raw=final?Math.round((firstLeg+points/3)/2):Math.round(points/3)
 const score=concede?0:Math.max(0,raw+bonus(s.stats[i]))
 const win=score>target
 const entry={name:d.name+' · '+name,rank:d.rank,week:s.week,rival:rival.name,score,target,win,rounds,knockout:true}
 const reaction=resolveEncounter(i,rival,entry,options.reply??-1)
 recordDuel(i,rival,win)
 const a=s.stats[i]
 a.best=Math.max(a.best||0,score)
 a.history=[entry,...(a.history||[])].slice(0,5)
 playPairs(d,score,target)
 if(win&&!final){
  save()
  return bracket(d,drawPage)
 }
 d.wins=d.rounds.length-Number(!win)
 while(d.seats.length>1)playPairs(d)
 d.prize=drawPurse(d.rank,d.wins)
 s.lastDraw=d
 delete s.draw
 s.energy-=35
 s.health-=10
 s.gold+=d.prize
 s.estate.fame+=d.wins*4
 s.joy=cap(s.joy+(win?16:-3))
 if(win){
  remember(null,d.name+' champion',sports[i]+' · Four knockout victories')
  addTrophy(i,d.name+' Knockout',true)
 }
 const news=settleEquipment(i,win&&final)
 if(!advance({i,entry}))results(i,entry,d.wins+' wins · +'+d.prize+'g · +'+d.wins*4+' fame. '+news+' '+reaction,rival,options.replay)
}
function bracket(d,back,selected=Math.max(0,d.rounds.length-1)){
 const player=d.entrants[0]
 const row=(id,score,win)=>`<span class="row ${win?'earned':''}"><span>${id===0?'★ ':''}${escapeText(d.entrants[id].name)}</span><b>${score??'–'}</b></span>`
 const games=d.rounds[selected]||d.seats.flatMap((left,j)=>j%2?[]:[{left,right:d.seats[j+1]}])
 page('honours',()=>`<h2>${d.name} · ${sports[d.i]}</h2>
 <h3>${d.prize?'♛ '+escapeText(d.entrants[d.seats[0]].name)+' · Champion':escapeText(player.name)+' · '+d.seats.length+' left'}</h3>
 ${btn(d.prize?'Back':'Continue to '+stagesOfCup[d.rounds.length],back,'red')}
 <nav class="bracket-tabs">${['16','8','4','2'].map((n,j)=>btn(n,()=>bracket(d,back,j),j===selected?'chosen':'',j>d.rounds.length)).join('')}</nav>
 <h3>${stagesOfCup[selected]}</h3>
 <div class="draw-tree">${games.map(g=>'<div>'+row(g.left,g.x,g.winner===g.left)+row(g.right,g.y,g.winner===g.right)+'</div>').join('')}</div>
 <small>Gold marks each winner. On equal scores the right-hand seed advances.</small>`)
}
