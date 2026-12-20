const main=document.querySelector('main'), sound=document.querySelector('#sound')
const sports=['Archery','Jousting','Sword fighting','Axe throwing','Horse racing']
const gear=['Bow','Lance','Blade','Axe','Saddle']
const tiers=['Unlicensed','County','Royal',"King’s"]
const rivals=['Pip the Damp','Lady Turnip','Sir Loin','Edith the Swift']
const homes=['Cottage','Farmhouse','Townhouse','Manor','Keep','Castle']
let s=JSON.parse(localStorage.tourney||'null'), audio, muted=localStorage.quiet==='yes',frame
function beep(hz=440){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 let o=audio.createOscillator(),g=audio.createGain()
 o.type='square';o.frequency.value=hz;g.gain.value=.035
 g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.14)
}
function icon(){
 sound.innerHTML=glyph(muted?'mute':'volume')
 sound.setAttribute('aria-pressed',String(!muted))
}
icon();sound.onclick=()=>{muted=!muted;if(muted)stopProcession();localStorage.quiet=muted?'yes':'no';icon();beep()}
let actions=[]
function btn(label,fn,cls='',disabled=false){return `<button ${disabled?'disabled ':''}class="${cls}" data-i="${actions.push(fn)-1}">${label}</button>`}
main.onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled){beep();actions[b.dataset.i]()}}
// As a long list moves over the sky, keep its text readable without a panel.
window.addEventListener('scroll',()=>{
 document.body.classList.toggle('reading',scrollY>16)
},{passive:true})
function page(location,render){
 leaveWalk?.();leaveWalk=null
 stopProcession()
 cancelAnimationFrame(frame); actions=[]
 const context=typeof location==='string'?{place:location}:location
 const {place}=context,home=place==='title'
 if(place==='estate')context.home??=s.home
 if(place==='village'&&s.estate.fame>=5)context.supporters={coat:s.hero.coat,count:Math.min(5,1+Math.floor(s.estate.fame/20))}
 setSky(context.conditions)
 if(place==='garden'||place==='wedding')context.companion={...s.hero,age:age()}
 document.body.classList.toggle('landing',home)
 document.body.dataset.place=place
 if(context.rank==null)delete document.body.dataset.rank
 else document.body.dataset.rank=context.rank
 main.innerHTML=home?render():'<section class="panel">'+render()+'</section>'
 const panel=main.querySelector('.panel'),map=panel?.querySelector('.location-map')
 if(panel){
  panel.classList.add(map?'wide':place==='match'?'playing':'open')
  if(!map&&panel.querySelector('.district-nav'))panel.classList.add('district')
 }
 const spots=panel?.querySelectorAll('.activities .discipline')
 if(spots?.length){
  panel.classList.add('field')
  context.choices=[]
  spots.forEach((button,index)=>{
   const i=Number(button.querySelector('.scene')?.dataset.sport??index)
   context.choices.push(i)
   const [x,y]=placeSpots(place,false)[i],[u,v]=placeSpots(place,true)[i]
   button.style.cssText='--x:'+x+'%;--y:'+y+'%;--u:'+u+'%;--v:'+v+'%'
  })
 }
 document.body.classList.remove('reading')
 scrollTo(0,0)
 districts3D.show(map||document.getElementById('world'),context)
}
function title(){
 page('title',()=>`<div class="home">
 <h1><img fetchpriority="high" src="art/title.webp" alt="The Grand Tourney"></h1>
 <nav>${!s&&JSON.parse(localStorage.hall||'[]')[0]?.legacy?btn('Continue dynasty',succession,'red'):''}
 ${btn(glyph('play')+(s?'Continue':'Start Career'),s?()=>hub():createHero,'red')}
 ${btn(glyph('cup')+'Hall of Fame',hall)}</nav></div>`)
}
function freshCareer(hero){
 return {hero,week:0,gold:30,health:100,energy:100,joy:80,friends:0,home:0,
 stats:sports.map(()=>({skill:0,item:0,rank:0,won:false}))}
}
function start(hero,talent){
 s=freshCareer(hero)
 s.stats[talent].skill=1
 hub('Reach County with a top-two finish and 4 wins, including trials in 2 towns.')
}
const age=()=>(s.startAge||16)+Math.floor(s.week/12), crowns=()=>s.stats.filter(a=>a.won).length
const cap=x=>Math.min(100,Math.max(0,x))
function save(){honours();localStorage.tourney=JSON.stringify(s)}
function advance(match){
 familyWeek(match)
 honours()
 const leagueNews=settleLeagues()
 s.week++;s.joy=cap(s.joy-2+s.home+(s.estate.staff?3:0))
 settleWeek(match)
 if(leagueNews)s.estate.notice+=(s.estate.notice?' ':'')+leagueNews
 if(age()>=retirementAge){retire();return true}
 weeklyWorld(match)
 initLeagues()
 save();return false
}
function header(showReminder=true){
 const stats=`<div class="sky-stats">
 <span>Age ${age()} · Week ${week()}</span><span>${glyph('crown')}${crowns()}/5</span><span class="purse">${glyph('coin')}${s.gold}g</span>
 <div>${['energy','health','joy'].map((a,i)=>`<span aria-label="${a} ${s[a]}">${glyph(['bolt','heart','star'][i])}${s[a]}</span>`).join('')}</div></div>`
 return stats+(showReminder&&anniversaryDue()?btn('Your anniversary · Decide this week',anniversary,'red event'):'')
}
// Only the top-level career pages participate. Arena swipes belong to the sport.
const districts=[
 ['District',()=>hub(),6],['Village',village,1],['Rivals',league,2],
 ['Social Life',social,4],['My leagues',leagueOffice,8],['Fame & fortune',()=>estate(),7],
 ['Scrapbook',()=>scrapbook(),5],['Times',()=>newspaper(),3]
]
const districtIndex=n=>(n+districts.length)%districts.length
function moveDistrict(index,step){
 const next=districtIndex(index+step)
 districts[next][1]()
 const panel=main.firstElementChild
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  panel.animate([{translate:step*42+'px 0'},{translate:'0 0'}],{duration:190,easing:'ease-out'})
 }
}
function districtHeader(index){
 const adjacent=step=>{
  const name=districts[districtIndex(index+step)][0]
  const label=index===1&&step<0?'Return to district':name
  return btn(step<0?'‹ '+label:label+' ›',()=>moveDistrict(index,step),'midnight')
 }
 const alert=s.world.pending||anniversaryDue()||partner()?.upset
 const dots=districts.map((_,j)=>'<i class="'+(index===j?'here':'')+'"></i>').join('')
 return header(false)+`<nav class="district-nav" data-district="${index}" aria-label="Career pages">
 ${adjacent(-1)}${btn('Map'+(alert?' !':'')+'<span aria-hidden="true">'+dots+'</span>',()=>districtMap(index),alert?'red':'midnight')}${adjacent(1)}</nav>`
}
function districtMap(index){
 page('atlas',()=>header()+`<div class="stack activities">
 <div class="row"><h2>District map</h2>${btn('Back',districts[index][1])}</div>
 <div class="row player banner">${portrait(s.hero)}<span>${escapeText(s.hero.name)} of ${towns[s.hero.town]}<br><small>${socialTitle()} · ${s.estate.fame} fame</small></span>
 ${btn('Menu',title,'midnight')}</div>
 ${btn('My champion',()=>wardrobe(()=>districtMap(index)),'red')}
 <div class="grid">${btn('Explore on foot',()=>explore(index===1))}${btn('My dynasty',()=>familyTree())}</div>
 ${invitationOpen()?btn('Champions’ Invitational',invitations):''}
 ${partner()?.upset?btn('Make amends with '+partner().name,()=>contact(s.social.partner)):''}
 ${s.world.pending?btn(emblem(12)+'Letter · '+encounters[s.world.pending.index][0],letter,'red mail'):''}
 <div class="grid offices">${districts.map(([name,open,icon],j)=>btn(emblem(icon)+name+(j===7&&s.world.unread?' ✦':''),open,j===index?'red':'midnight')).join('')}</div>
 ${btn('Season calendar',calendar)}
 </div>`)
}
function currentDistrict(){
 const nav=main.querySelector('.district-nav')
 return nav?Number(nav.dataset.district):null
}
let gesture=null
main.addEventListener('pointerdown',e=>{
 const index=currentDistrict()
 gesture=e.isPrimary&&e.button===0&&index!==null?{id:e.pointerId,index,x:e.clientX,y:e.clientY,panel:main.firstElementChild}:null
})
main.addEventListener('pointercancel',()=>{gesture=null})
main.addEventListener('pointerup',e=>{
 const g=gesture
 gesture=null
 if(!g||g.id!==e.pointerId||g.panel!==main.firstElementChild)return
 const dx=e.clientX-g.x,dy=e.clientY-g.y
 if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.5)return
 // Remove the original target before a synthetic tap can activate it.
 e.preventDefault()
 moveDistrict(g.index,dx<0?1:-1)
})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.repeat)return
 const index=currentDistrict()
 if(index===null||!['ArrowRight','ArrowLeft'].includes(e.key))return
 e.preventDefault()
 moveDistrict(index,e.key==='ArrowRight'?1:-1)
})
function hub(msg=''){
 s.hero??=defaultHero()
 s.ales??=[1,0,0]
 for(const a of s.stats)a.drills??=[]
 initWorld()
 initEstate()
 initSocial()
 initHouse()
 initCircuit()
 if(s.draw)return drawPage()
 save()
 page('lists',()=>districtHeader(0)+groundsEvents(msg))
}
function rest(){
 delete s.injury
 s.energy=100;s.health=cap(s.health+recovery());s.joy=cap(s.joy+15)
 if(!advance())hub('A week off. The fleas missed you.')
}
function hall(){
 const list=JSON.parse(localStorage.hall||'[]')
 page('honours',()=>`<div class="feature">${tile(5)}<h2>Hall of Fame</h2></div>`+(!s&&list[0]?.legacy?btn('Continue dynasty',succession,'red'):'')+(list.map(t=>typeof t==='string'?`<p class="player">${escapeText(t)}</p>`:
 `<p class="player">${escapeText(t.summary)}</p>${btn('View scrapbook',()=>scrapbook(t.book,hall))}<hr>`).join('')||'<p>Win the King’s Tournament in all five sports to become Grand Champion. Retired careers appear here.</p>')+btn('Back',title))
}
function retire(){
 const list=JSON.parse(localStorage.hall||'[]')
 remember('retirement','Retirement','Age '+age()+' · '+socialTitle()+' · '+crowns()+' crowns')
 list.unshift({legacy:inheritance(),book:s.social.book,summary:`${s.hero.name} of ${towns[s.hero.town]} · ${crowns()===5?'Grand Champion':'Retired at '+age()+' · '+socialTitle()} · ${crowns()}/5 crowns · ${homes[s.home]} · ${s.gold}g`})
 localStorage.hall=JSON.stringify(list);localStorage.removeItem('tourney');s=null;hall()
}
const bonus=a=>skillPoints(a)+a.item*4+craftBonus(a)+(s.joy>=70?3:0)-(injuryWeeks()?3:0)
function pips(value,max){
 return `<span class="pips">${Array.from({length:max},(_,j)=>'<i class="'+(j<value?'filled':'')+'"></i>').join('')}${value}/${max}</span>`
}
function sport(i,msg='',trial=false){
 const a=s.stats[i],price=25*(a.item+1),event=eventRules(i,trial)
 const {rival,final,energy,health,loss,prize,target,name}=event
 const again=text=>sport(i,text,trial)
 const practice=mode=>play(i,true,mode)
 const technique=techniques[i][a.technique]
 const compete=()=>{
  if(s.energy<energy||s.health<loss)return again('You need '+energy+' energy and '+loss+' health.')
  play(i,false,trial&&!final,null,{reply:replyChoice()})
 }
 const l=a.league,n=l.games.length
 const seal=freshSeals(a).includes(venue())?'Already earned here this season':a.road.seals.includes(venue())?'Renew this seal for the finals':'New town seal available'
 const lineup=matchday('sport'+i,i,eligible(a)?rival:null)
 page(lineup,()=>header()+`${sportHeading(i,sports[i],tiers[a.rank] + (a.won?' ♛':'')+' · '+nextGoal(a))}
 <div class="preparation"><div class="stack">
 ${final||!eligible(a)?'':'<div class="grid">'+btn('Open',()=>sport(i),'mode '+(!trial?'red':''))+btn('Town trial',()=>sport(i,'',true),'mode '+(trial?'red':''))+'</div>'}
 ${eligible(a)?`<div class="matchbill">
 ${introductions(i,rival,name)}
 ${final?`<p>Both events · Average the scores plus your bonus. At least ${event.minimum} raw per leg.</p>`:trial?`<p>${trialNames[i]} · ${seal}</p>`:''}
 ${matchBrief(i,rival)}
 <div class="payout"><span>Beat ${target}</span><span>${signedBonus(a)} bonus</span><span>${glyph('coin')}${prize}g</span></div>
 <small>Health cost · ${health} on a win, ${loss} on a loss</small>
 </div>`:''}
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${eligible(a)?btn('Compete · '+energy+' energy',compete,'red'):'<div class="note">'+(promotes(a)?'County promotion secured.':qualified(a)?'Your final is in week 12.':'Fixtures complete. Check the table and licence goals.')+'</div>'+btn('View calendar',calendar)}
 ${eligible(a)?`<div class="row player challenger">${portrait(lineup.guest)}<span>${rival.name} · ${traits[rival.trait][0]}<br><small>Age ${rival.age} · Record ${rival.duels[i].join('–')}</small></span></div>
 <small>${trial||final?trialTips[i]:'Win for licence progress. Enter a town trial to earn a seal too.'}</small>`:''}
 ${eligible(a)&&s.energy<energy?aleButton(()=>again()):''}
 ${!eligible(a)||final?'<div class="grid">'+btn('Practice sport',()=>practice(false))+btn('Practice trial',()=>practice(true))+'</div>':btn('Practice · '+(trial?trialNames[i]:sports[i]),()=>practice(trial))}
 </div><div class="stack kit">
 ${btn('<span class="row">League table · '+l.rows[0].pts+' pts<small>'+(n===7?'#'+placeOf(l):'Due week '+(5+n))+' ›</small></span>',()=>division(i,false,trial),'midnight')}
 ${btn('Licence card · '+(technique?technique[0]:a.careerWins>=2?'Pick a technique':'View goals'),()=>licenceCard(i,trial),'midnight')}
 <div class="grid">${btn('Back',()=>hub())}${btn('Leaderboard',()=>board(i))}</div>
 ${btn('Royal forge · '+(working(a)?patterns[i][a.pattern]+' · '+a.mods[a.pattern]+' uses':s.forge.ore+' ore'),()=>smithy(i))}
 <div class="skills">
 <div class="row"><span>Training</span><span>${cleared(a)}/20 · +${skillPoints(a)} pts</span></div>
 <div class="row"><span>${gear[i]}</span>${pips(a.item,3)}</div>
 <small>Up to +15 from training, +4 per gear level, +3 for 70+ joy.<br>${gear[i]} · ${effects[i]}</small></div>
 ${i===1||i===4?'<small class="player">Mount · '+escapeText(mount(i)?.name||'Loan horse')+'</small>':''}
 ${btn('Training · '+totalStars(a)+'/60 stars',()=>trainingSport(i,undefined,'',()=>again()))}
 ${a.item<3?btn('Upgrade '+gear[i]+' · '+price+'g',()=>upgrade(i,again)):''}
 </div></div>`)
}
function finish(i,points,rounds=[],trial=false,firstLeg=null,monthly=false,options={}){
 if(options.knockout!=null)return finishDraw(i,points,rounds,firstLeg,options)
 const {ticket,reply=-1,replay}=options
 const a=s.stats[i],event=ticket?guestEvent(i,ticket):monthly?cupRules(i):eventRules(i,trial)
 if(!event)return hub('That challenge is no longer available.')
 const {rival,final,target,name,energy,health,loss,minimum}=event
 const twoLeg=monthly||final||event.invite
 if((!ticket&&!(monthly?cupOpen():eligible(a)))||s.energy<energy||s.health<loss||twoLeg&&firstLeg===null){
  return monthly?tournaments():sport(i,'Entry requirements not met.')
 }
 const raw=Math.round(points/3)
 const score=Math.max(0,(twoLeg?Math.round((firstLeg+raw)/2):raw)+bonus(a))
 const low=twoLeg&&Math.min(firstLeg,raw)<minimum
 const win=!low&&score>target
 const draw=!twoLeg&&score===target
 const entry={name,rank:a.rank,rival:rival.name,week:s.week,score,target,rounds,win,draw,trial,final,monthly}
 if(ticket)entry[event.invite?'invite':'challenge']=true
 const story=resolveEncounter(i,rival,entry,reply)
 if(!draw)recordDuel(i,rival,win)
 if(!twoLeg&&!ticket)playRound(a.league,entry)
 a.best=Math.max(a.best||0,score)
 a.history=[entry,...(a.history||[])].slice(0,5)
 const prize=win?event.prize:5,fame=win?event.fame:0
 s.estate.fame+=fame
 s.gold+=prize;s.energy-=energy;s.health-=win?health:loss;s.joy=cap(s.joy+(win?10+(event.joy||0):-8))
 const msg=win?(monthly||ticket?name+' won!':awardVictory(i,event)):draw?(ticket?'Draw.':'Draw · One league point.'):low?'Each leg needs at least '+minimum+' before bonuses.':'Even the goose saw that.'
 if(win&&(monthly||event.final||event.invite))addTrophy(i,name,!!event.final)
 const workshop=settleEquipment(i,win&&event.final)
 recordMatch(i,entry)
 beep(win?880:150)
 if(!advance({i,entry}))results(i,entry,msg+' +'+prize+'g · +'+fame+' fame '+story+' '+workshop,rival,replay)
}
title()
