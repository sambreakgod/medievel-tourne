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
 sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 8H7L13 3V21L7 16H2Z"/><path fill="none" stroke="currentColor" stroke-width="2" d="'+(muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg>'
 sound.setAttribute('aria-pressed',String(!muted))
}
icon();sound.onclick=()=>{muted=!muted;localStorage.quiet=muted?'yes':'no';icon();beep()}
let actions=[]
function btn(label,fn,cls=''){return `<button class="${cls}" data-i="${actions.push(fn)-1}">${label}</button>`}
main.onclick=e=>{let b=e.target.closest('button');if(b){beep();actions[b.dataset.i]()}}
function page(render,home=false){
 cancelAnimationFrame(frame); actions=[]
 main.innerHTML=home?render():'<section class="panel">'+render()+'</section>'
 scrollTo(0,0)
}
function title(){
 page(()=>`<div class="home"><div class="the">THE</div><h1>Grand<span>Tourney</span></h1><nav>${btn(s?'▶  Continue':'▶  Start Career',s?()=>hub():createHero,'red')}${btn('Hall of Fame',hall)}</nav></div>`,true)
}
function start(hero,talent){
 s={hero,week:0,gold:30,health:100,energy:100,joy:80,friends:0,home:0,
 stats:sports.map(()=>({skill:0,item:0,rank:0,won:false}))}
 s.stats[talent].skill=1
 hub('Win an Open to qualify for week 12. Tap the event banner to see the calendar.')
}
const age=()=>16+Math.floor(s.week/12), crowns=()=>s.stats.filter(a=>a.won).length
const cap=x=>Math.min(100,Math.max(0,x))
function save(){honours();localStorage.tourney=JSON.stringify(s)}
function advance(match){
 familyWeek(match)
 honours()
 s.week++;s.joy=cap(s.joy-2+s.home+(s.estate.staff?3:0))
 settleWeek(match)
 if(age()>=40){retire();return true}
 weeklyWorld(match)
 save();return false
}
function header(showReminder=true){
 return `<div class="row"><span>Age ${age()} · Week ${s.week%12+1}</span><span>♛ ${crowns()}/5 &nbsp; ${s.gold}g</span></div><hr>
 <div class="row">${['energy','health','joy'].map((a,i)=>`<div style="width:32%">${['Energy','Health','Joy'][i]} ${s[a]}<meter max="100" value="${s[a]}"></meter></div>`).join('')}</div><hr>${showReminder&&anniversaryDue()?btn('Your anniversary · Decide this week',anniversary,'red event'):''}`
}
function hub(msg=''){
 s.hero??=defaultHero()
 initWorld()
 initEstate()
 initSocial()
 save()
 page(()=>header()+`<div class="row player">${portrait(s.hero)}<span>${escapeText(s.hero.name)} of ${towns[s.hero.town]}<br><small>${socialTitle()} · ${s.estate.fame} fame</small></span>
 ${btn('Menu',title)}</div><hr>
 <div class="grid personal">${btn('Social life',social)}${btn('Scrapbook',()=>scrapbook())}</div>
 ${partner()?.upset?btn('Make amends with '+partner().name,()=>contact(s.social.partner),'event'):''}
 ${s.estate.notice?'<div class="note player">'+escapeText(s.estate.notice)+'</div>':''}
 ${btn('<span class="row">'+eventName()+'<small>Calendar ›</small></span>',calendar,'event')}
 ${s.world.pending?btn('✦ Letter · '+encounters[s.world.pending.index][0],letter,'red event'):''}
 ${msg?'<div class="note">'+msg+'</div>':''}<div class="stack">${sports.map((name,i)=>btn(`<span class="row">${name}<small>${(!eligible(s.stats[i])?'Out':(qualified(s.stats[i])?'✓ ':'')+(s.stats[i].won?'♛ Won':tiers[s.stats[i].rank]))}</small></span>`,()=>sport(i))).join('')}
 <div class="grid">${btn('Rest',rest,'red')}${btn('Village',village)}${btn('Rivals',league)}${btn('Times'+(s.world.unread?' ✦':''),()=>newspaper())}</div>${btn('Fame & fortune',()=>estate())}</div>`)
}
function rest(){
 s.energy=100;s.health=cap(s.health+recovery());s.joy=cap(s.joy+15)
 if(!advance())hub('A week off. The fleas missed you.')
}
function hall(){
 const list=JSON.parse(localStorage.hall||'[]')
 page(()=>'<h2>Hall of Fame</h2>'+(list.map(t=>typeof t==='string'?`<p class="player">${escapeText(t)}</p>`:
 `<p class="player">${escapeText(t.summary)}</p>${btn('View scrapbook',()=>scrapbook(t.book,hall))}<hr>`).join('')||'<p>Win the King’s Tournament in all five sports to become Grand Champion. Retired careers appear here.</p>')+btn('Back',title))
}
function retire(){
 const list=JSON.parse(localStorage.hall||'[]')
 remember('retirement','Retirement','Age '+age()+' · '+socialTitle()+' · '+crowns()+' crowns')
 list.unshift({book:s.social.book,summary:`${s.hero.name} of ${towns[s.hero.town]} · ${crowns()===5?'Grand Champion':'Retired at '+age()+' · '+socialTitle()} · ${crowns()}/5 crowns · ${homes[s.home]} · ${s.gold}g`})
 localStorage.hall=JSON.stringify(list);localStorage.removeItem('tourney');s=null;hall()
}
const bonus=a=>a.skill*3+a.item*4+(s.joy>=70?3:0)
function sport(i,msg=''){
 const a=s.stats[i],price=25*(a.item+1)
 const rival=opponent(i)
 const reward=a.rank<3?"the next licence":finalWeek()?"a royal crown":"a place in the final"
 page(()=>header()+`<h2>${sports[i]}</h2><h3>${tiers[a.rank]} Tournament ${a.won?'♛':''}</h3>
 <div class="row player">${portrait(rival)}<span>${rival.name}<br><small>Age ${rival.age} · ${traits[rival.trait][0]} · Record ${rival.duels[i].join('–')}</small></span></div>
 <p>${eventName()} · Beat ${rival.ratings[i]} for ${payout(a)}g and ${reward}.</p>
 <p>${!eligible(a)?'Missed qualification. Win an Open next season.':finalWeek()?'One final this season. Only King’s tier awards a crown.':qualified(a)?'Qualified for week 12.':'Win to qualify for week 12.'}</p>
 ${i===1||i===4?'<p class="player">Mount · '+escapeText(mount(i)?.name||'Loan horse')+'</p>':''}
 <p>Skill ${a.skill}/5 · ${gear[i]} ${a.item}/3 · Bonus +${bonus(a)}</p>
 <small>+3 per skill, +4 per gear level, +3 for 70+ joy. Each event costs 5 health, plus 5 on a loss.</small>
 ${msg?'<div class="note">'+msg+'</div>':''}<hr><div class="stack">
 ${eligible(a)?btn('Compete · 25 energy',()=>s.energy<25||s.health<10?sport(i,'Rest before competing.'):play(i),'red'):btn('View calendar',calendar)}
 <div class="grid">${btn('Practice',()=>play(i,true))}${btn('Leaderboard',()=>board(i))}</div>
 <small>${gear[i]} · ${effects[i]}</small>
 ${a.skill<5?btn('Train · 15 energy',()=>train(i,m=>sport(i,m))):''}
 ${a.item<3?btn('Upgrade '+gear[i]+' · '+price+'g',()=>upgrade(i,m=>sport(i,m))):''}
 ${btn('Back',()=>hub())}</div>`)
}
function finish(i,points,rounds=[]){
 const a=s.stats[i],score=Math.round(points/3)+bonus(a),rival=opponent(i),target=rival.ratings[i],win=score>target
 recordDuel(i,rival,win)
 const entry={name:eventName(),rival:rival.name,week:s.week,score,target,rounds,win}
 a.best=Math.max(a.best||0,score)
 a.history=[entry,...(a.history||[])].slice(0,5)
 let prize=win?payout(a):5
 const fame=win?(finalWeek()?12:5):0
 s.estate.fame+=fame
 s.gold+=prize;s.energy-=25;s.health-=win?5:10;s.joy=cap(s.joy+(win?10:-8))
 let msg=win?'':'Even the goose saw that.'
 if(win&&!finalWeek()){
  a.season=Math.floor(s.week/12)
  msg+=' Qualified for week 12!'
 }
 if(win&&a.rank<3)msg+=' '+tiers[++a.rank]+' licence earned!'
 else if(win&&finalWeek()){a.won=true;msg+=crowns()===5?' Grand Champion!':' Royal crown won!'}
 recordMatch(i,entry)
 beep(win?880:150)
 if(!advance({i,entry}))results(i,entry,msg+' +'+prize+'g · +'+fame+' fame')
}
title()
