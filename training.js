// Keep the talent/legacy skill as a starting bonus. Only played drills earn
// stars. Reserve the same maximum +15 so championship balance still holds.
const levelCount=20
const cleared=a=>a.drills.filter((score,j)=>score>=targets(j+1)[0]).length
const skillPoints=a=>Math.round(3*a.skill+(15-3*a.skill)*cleared(a)/levelCount)
const handling=a=>1-(1-.06*a.skill)*(1-cleared(a)/levelCount)
const targets=n=>[30+Math.floor((n-1)*2.5),55+Math.floor((n-1)*1.8),75+Math.floor((n-1)*1.1)]
const starsFor=(n,score)=>targets(n).filter(goal=>score>=goal).length
const totalStars=a=>a.drills.reduce((sum,score,j)=>sum+starsFor(j+1,score),0)
const assists=['Steadier aim','Steadier lance','Longer defence windows','More forgiving throws','Quicker steering & higher jumps']
const exercises=['Moving marks','Shield charge','Sparring','Spinning blades','Fence run']
function stars(count){
 return `<span class="medals" role="img" aria-label="${count} of 3 stars">${[1,2,3].map(n=>'<i class="'+(n<=count?'earned':'')+'">'+glyph('star')+'</i>').join('')}</span>`
}
function goals(n,score=0){
 return '<div class="goals">'+targets(n).map((goal,j)=>`<div class="${score>=goal?'met':''}">${stars(j+1)}<span>${goal} pts</span></div>`).join('')+'</div>'
}
function training(){
 groundsSection('Training',()=>`
 <div>Earn one star to unlock the next drill. Replay cleared levels free to improve your best.</div>
 ${chooseSport(a=>cleared(a)+'/20 cleared · '+totalStars(a)+'/60 stars',i=>trainingSport(i))}`)
}
function course(i,n){
 const trial=n%2===1
 const difficulty=(n-1)/(levelCount-1)
 const count=trial?[5,4,2,3,5][i]+Math.floor(difficulty*[6,5,2,4,6][i]):[3,3,2,3,1][i]
 const fences=3+Math.floor(difficulty*4)
 const time=[1.9-1.19*difficulty,2.6-1.56*difficulty,0,0,2.1-1.23*difficulty][i]
 const task=trial?[
  count+' targets · '+time.toFixed(1)+'s per target',
  count+' rings · '+time.toFixed(1)+'s per ring',
  count+' patterns · Up to '+(2+Math.floor(3*difficulty)+count-1)+' strikes',
  count+' logs · Match aim and power',
  count+' gates · '+time.toFixed(1)+'s per gate'
 ][i]:[
  '3 arrows · Lead the target in the wind',
  n>=10?'3 passes · Watch for a shield switch':'3 passes · Match the shield and strike late',
  '2 bouts · Win with health to spare',
  n>=8?'3 throws · Moving target':'3 throws · Land the blade first',
  fences+' fences · Clear them and finish first'
 ][i]
 return {i,n,trial,difficulty,count,fences,time,task,name:trial?trialNames[i]:exercises[i]}
}
function trainingSport(i,n=Math.min(levelCount,cleared(s.stats[i])+1),msg='',back=training){
 const a=s.stats[i],done=cleared(a),drill=course(i,n)
 const best=a.drills[n-1],replay=n<=done
 const show=(level=n,text='')=>trainingSport(i,level,text,back)
 const practise=trial=>play(i,true,trial,null,{onPractice:text=>show(n,text)})
 function enter(){
  if(!replay&&s.energy<15)return show(n,'You need 15 energy. Rest or use an energy ale.')
  play(i,false,drill.trial,null,{drill:{...drill,back}})
 }
 page('sport'+i,()=>header()+`<div class="academy">
 ${sportHeading(i,sports[i],done+'/20 cleared · '+totalStars(a)+'/60 stars')}
 <div class="stack lesson">
 <div class="row"><h3>Level ${n} · ${drill.name}</h3>${btn('Back',back)}</div>
 <div>${drill.task}</div>
 ${goals(n,best)}
 <small>${best==null?'One star to pass · Raw score out of 100':'Best · '+best+'/100 · '+starsFor(n,best)+'/3 stars'}</small>
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${btn(replay?'Replay · Free':'Train · 15 energy · 1 week',enter,'red')}
 ${!replay&&week()===cupWeek()?'<small>Training this week skips the tournament.</small>':''}
 ${aleButton(()=>show())}
 </div>
 <div class="stack syllabus">
 <div class="row"><h3>Training levels</h3><span>+${skillPoints(a)} pts</span></div>
 <div class="level-map">${Array.from({length:levelCount},(_,j)=>{
  const k=j+1,locked=k>done+1
  return btn('<span>'+k+'</span>'+(locked?'<i class="lock" aria-hidden="true"></i>':stars(starsFor(k,a.drills[j]))),()=>show(k),'level'+(k===n?' current':k<=done?' cleared':''),locked)
 }).join('')}</div>
 <small>${assists[i]} · ${Math.round(handling(a)*100)}% mastery</small>
 <div class="grid">${btn('Practise sport',()=>practise(false))}${btn('Practise trial',()=>practise(true))}</div>
 ${btn('Return to district',()=>hub(),'midnight')}
 </div></div>`)
}
function horseLesson(id,j){
 const h=s.estate.horses[id],name=abilities[j],next=h.stats[j]+1
 const back=()=>horseDetail(id)
 if(next>5||h.retired||h.injury)return back()
 // Horse attributes keep their five ranks, with progressively harder tests.
 const i=j===3?1:4,n=next*4-(j===0||j===3?1:0)
 const drill=course(i,n)
 page('stable',()=>header()+sportHeading(i,escapeText(h.name),name+' · '+next+'/5')+`
 <div class="stack drills"><h3>${drill.name}</h3>${drill.task}
 ${goals(n)}<div>One star improves ${name.toLowerCase()} by one.</div>
 ${btn('Train · 10 energy · 1 week',()=>{
  if(s.energy<10)return horseDetail(id,'You need 10 energy.')
  play(i,false,drill.trial,null,{drill:{...drill,horse:h,attribute:j,back}})
 },'red')}
 ${btn('Back',back)}</div>`)
}
function gradeDrill(drill,score){
 if(drill.pupil!=null)return gradeLesson(drill,score)
 const {i,n,back,horse,attribute}=drill,a=s.stats[i]
 const earned=starsFor(n,score),passed=earned>0
 const previous=horse?0:a.drills[n-1]||0
 const replay=!horse&&previous>=targets(n)[0]
 if(horse){
  if(passed)horse.stats[attribute]++
 }else{
  a.drills[n-1]=Math.max(previous,score)
  if(passed&&!replay&&n===levelCount)remember('drills'+i,sports[i]+' mastery','Cleared all 20 training levels.')
 }
 const cost=horse?10:15
 if(replay)save()
 else{
  s.energy-=cost
  if(advance())return
 }
 const message=horse?(passed?abilities[attribute]+' improved!':'Try again at the stables.'):
  replay?(score>previous?'New personal best!':'Best kept · '+previous+' pts'):
  !passed?targets(n)[0]-score+' more points needed.':
  n===levelCount?'All 20 levels cleared!':'Level '+(n+1)+' unlocked · '+assists[i].toLowerCase()
 beep(passed?880:170)
 page('report'+i,()=>header()+`<div class="result report">
 <div class="result-scene">${scene(i)}${stars(earned)}<h2>${score} pts</h2></div>
 <h3>${horse?abilities[attribute]:'Level '+n} · ${drill.name}</h3>
 ${goals(n,score)}
 <div class="note">${message}<br><small>${replay?'Free replay':cost+' energy · 1 week spent'}</small></div>
 </div><div class="stack">
 ${horse?btn('Back to horse',back,'red'):btn(passed&&n<levelCount?'Next level':passed?'Review levels':'Review drill',()=>trainingSport(i,passed?Math.min(n+1,levelCount):n,'',back),'red')}
 ${btn('Return to district',()=>hub())}</div>`)
}
