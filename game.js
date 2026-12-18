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
icon();sound.onclick=()=>{muted=!muted;localStorage.quiet=muted?'yes':'no';icon();beep()}
let actions=[]
function btn(label,fn,cls='',disabled=false){return `<button ${disabled?'disabled ':''}class="${cls}" data-i="${actions.push(fn)-1}">${label}</button>`}
main.onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled){beep();actions[b.dataset.i]()}}
function page(render,home=false){
 cancelAnimationFrame(frame); actions=[]
 document.body.classList.toggle('landing',home)
 main.innerHTML=home?render():'<section class="panel">'+render()+'</section>'
 const panel=main.querySelector('.panel')
 if(panel){
  if(panel.querySelector('#arena'))panel.classList.add('playing')
  if(panel.querySelector('.grounds,.places'))panel.classList.add('wide')
 }
 scrollTo(0,0)
}
function title(){
 page(()=>`<div class="home">
 <h1><img fetchpriority="high" src="art/title.webp" alt="The Grand Tourney"><i></i><i></i><i></i></h1>
 <nav>${btn(glyph('play')+(s?'Continue':'Start Career'),s?()=>hub():createHero,'red')}
 ${btn(glyph('cup')+'Hall of Fame',hall)}</nav></div>`,true)
}
function start(hero,talent){
 s={hero,week:0,gold:30,health:100,energy:100,joy:80,friends:0,home:0,
 stats:sports.map(()=>({skill:0,item:0,rank:0,won:false}))}
 s.stats[talent].skill=1
 hub('Reach County with a top-two finish and 4 wins, including trials in 2 towns.')
}
const age=()=>16+Math.floor(s.week/12), crowns=()=>s.stats.filter(a=>a.won).length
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
 return `<div class="hud"><div class="row purse"><span>Age ${age()} · Week ${week()}</span>
 <span>${glyph('crown')}${crowns()}/5 &nbsp; ${glyph('coin')}${s.gold}g</span></div>
 <div class="row vitals">${['energy','health','joy'].map((a,i)=>`<div>${glyph(['bolt','heart','star'][i])}${['Energy','Health','Joy'][i]} ${s[a]}<meter aria-label="${a}" max="100" value="${s[a]}"></meter></div>`).join('')}</div></div>
 ${showReminder&&anniversaryDue()?btn('Your anniversary · Decide this week',anniversary,'red event'):''}`
}
function hub(msg=''){
 s.hero??=defaultHero()
 s.ales??=[1,0,0]
 for(const a of s.stats)a.drills??=[]
 initWorld()
 initEstate()
 initSocial()
 initCircuit()
 save()
 page(()=>header()+`<div class="grounds"><div class="stack">
 <div class="row player banner">${portrait(s.hero)}<span>${escapeText(s.hero.name)} of ${towns[s.hero.town]}<br><small>${socialTitle()} · ${s.estate.fame} fame</small></span>
 ${btn('Menu',title,'midnight')}</div>
 ${partner()?.upset?btn('Make amends with '+partner().name,()=>contact(s.social.partner)):''}
 ${s.estate.notice?'<div class="note player">'+escapeText(s.estate.notice)+'</div>':''}
 ${s.world.pending?btn(emblem(12)+'Letter · '+encounters[s.world.pending.index][0],letter,'red mail'):''}
 ${msg?'<div class="note">'+msg+'</div>':''}
 <div class="grid shortcuts">
 ${btn(emblem(0)+'Rest',rest)}${btn(emblem(1)+'Village',village)}${btn(emblem(2)+'Rivals',league)}
 ${btn(emblem(3)+'Times'+(s.world.unread?' ✦':''),()=>newspaper())}${btn(emblem(4)+'Social life',social)}${btn(emblem(5)+'Scrapbook',()=>scrapbook())}</div>
 <div class="grid offices">${btn(emblem(6)+'My leagues',leagueOffice,'midnight')}${btn(emblem(7)+'Fame & fortune',()=>estate(),'midnight')}</div></div>
 ${groundsEvents()}</div>`)
}
function rest(){
 s.energy=100;s.health=cap(s.health+recovery());s.joy=cap(s.joy+15)
 if(!advance())hub('A week off. The fleas missed you.')
}
function hall(){
 const list=JSON.parse(localStorage.hall||'[]')
 page(()=>`<div class="feature">${tile(5)}<h2>Hall of Fame</h2></div>`+(list.map(t=>typeof t==='string'?`<p class="player">${escapeText(t)}</p>`:
 `<p class="player">${escapeText(t.summary)}</p>${btn('View scrapbook',()=>scrapbook(t.book,hall))}<hr>`).join('')||'<p>Win the King’s Tournament in all five sports to become Grand Champion. Retired careers appear here.</p>')+btn('Back',title))
}
function retire(){
 const list=JSON.parse(localStorage.hall||'[]')
 remember('retirement','Retirement','Age '+age()+' · '+socialTitle()+' · '+crowns()+' crowns')
 list.unshift({book:s.social.book,summary:`${s.hero.name} of ${towns[s.hero.town]} · ${crowns()===5?'Grand Champion':'Retired at '+age()+' · '+socialTitle()} · ${crowns()}/5 crowns · ${homes[s.home]} · ${s.gold}g`})
 localStorage.hall=JSON.stringify(list);localStorage.removeItem('tourney');s=null;hall()
}
const bonus=a=>skillPoints(a)+a.item*4+(s.joy>=70?3:0)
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
  play(i,false,trial&&!final)
 }
 const l=a.league,n=l.games.length
 const seal=freshSeals(a).includes(venue())?'Already earned here this season':a.road.seals.includes(venue())?'Renew this seal for the finals':'New town seal available'
 page(()=>header()+`${sportHeading(i,sports[i],tiers[a.rank] + (a.won?' ♛':'')+' · '+nextGoal(a))}
 <div class="preparation"><div class="stack">
 ${final||!eligible(a)?'':'<div class="grid">'+btn('Open',()=>sport(i),'mode '+(!trial?'red':''))+btn('Town trial',()=>sport(i,'',true),'mode '+(trial?'red':''))+'</div>'}
 ${eligible(a)?`<div class="matchbill">
 <h3>${name}</h3>
 ${final?`<p>Both events · Average the two scores, then add your bonus. Score at least ${event.minimum} raw in each.</p>`:trial?`<p>${trialNames[i]} · ${seal}</p>`:'<p>Win for licence progress. Enter a town trial to earn a seal too.</p>'}
 ${trial||final?'<small>'+trialTips[i]+'</small>':''}
 <div class="row player challenger">${portrait(rival)}<span>${rival.name} · ${traits[rival.trait][0]}<br><small>Age ${rival.age} · Record ${rival.duels[i].join('–')}</small></span></div>
 <div class="payout"><span>Beat ${target}</span><span>+${bonus(a)} bonus</span><span>${glyph('coin')}${prize}g</span></div>
 <small>Health cost · ${health} on a win, ${loss} on a loss</small>
 </div>`:''}
 ${msg?'<div class="note">'+msg+'</div>':''}
 ${eligible(a)?btn('Compete · '+energy+' energy',compete,'red'):'<div class="note">'+(promotes(a)?'County promotion secured.':qualified(a)?'Your final is in week 12.':'Fixtures complete. Check the table and licence goals.')+'</div>'+btn('View calendar',calendar)}
 ${eligible(a)&&s.energy<energy?aleButton(()=>again()):''}
 ${!eligible(a)||final?'<div class="grid">'+btn('Practice sport',()=>practice(false))+btn('Practice trial',()=>practice(true))+'</div>':btn('Practice · '+(trial?trialNames[i]:sports[i]),()=>practice(trial))}
 </div><div class="stack kit">
 ${btn('<span class="row">League table · '+l.rows[0].pts+' pts<small>'+(n===7?'#'+placeOf(l):'Due week '+(5+n))+' ›</small></span>',()=>division(i,false,trial),'midnight')}
 ${btn('Licence card · '+(technique?technique[0]:a.careerWins>=2?'Pick a technique':'View goals'),()=>licenceCard(i,trial),'midnight')}
 <div class="grid">${btn('Back',()=>hub())}${btn('Leaderboard',()=>board(i))}</div>
 <div class="skills">
 <div class="row"><span>Training</span><span>${cleared(a)}/20 · +${skillPoints(a)} pts</span></div>
 <div class="row"><span>${gear[i]}</span>${pips(a.item,3)}</div>
 <small>Up to +15 from training, +4 per gear level, +3 for 70+ joy.<br>${gear[i]} · ${effects[i]}</small></div>
 ${i===1||i===4?'<small class="player">Mount · '+escapeText(mount(i)?.name||'Loan horse')+'</small>':''}
 ${btn('Training · '+totalStars(a)+'/60 stars',()=>trainingSport(i,undefined,'',()=>again()))}
 ${a.item<3?btn('Upgrade '+gear[i]+' · '+price+'g',()=>upgrade(i,again)):''}
 </div></div>`)
}
function finish(i,points,rounds=[],trial=false,firstLeg=null,monthly=false){
 const a=s.stats[i],event=monthly?cupRules(i):eventRules(i,trial)
 const {rival,final,target,name,energy,health,loss,minimum}=event
 const twoLeg=monthly||final
 if(!(monthly?cupOpen():eligible(a))||s.energy<energy||s.health<loss||twoLeg&&firstLeg===null){
  return monthly?tournaments():sport(i,'Entry requirements not met.')
 }
 const raw=Math.round(points/3)
 const score=(twoLeg?Math.round((firstLeg+raw)/2):raw)+bonus(a)
 const low=twoLeg&&Math.min(firstLeg,raw)<minimum
 const win=!low&&score>target
 const draw=!twoLeg&&score===target
 if(!draw)recordDuel(i,rival,win)
 const entry={name,rival:rival.name,week:s.week,score,target,rounds,win,draw,trial,final,monthly}
 if(!twoLeg)playRound(a.league,entry)
 a.best=Math.max(a.best||0,score)
 a.history=[entry,...(a.history||[])].slice(0,5)
 const prize=win?event.prize:5,fame=win?event.fame:0
 s.estate.fame+=fame
 s.gold+=prize;s.energy-=energy;s.health-=win?health:loss;s.joy=cap(s.joy+(win?10:-8))
 const msg=win?(monthly?name+' won!':awardVictory(i,event)):draw?'Draw · One league point.':low?'Each leg needs at least '+minimum+' before bonuses.':'Even the goose saw that.'
 recordMatch(i,entry)
 beep(win?880:150)
 if(!advance({i,entry}))results(i,entry,msg+' +'+prize+'g · +'+fame+' fame',rival)
}
title()
