const main=document.querySelector('main'), sound=document.querySelector('#sound')
const sports=['Archery','Jousting','Sword fighting','Axe throwing','Horse racing']
const gear=['Bow','Lance','Blade','Axe','Saddle']
const tiers=['Unlicensed','County','Royal',"King’s"]
const rivals=['Pip the Damp','Lady Turnip','Sir Loin','Edith the Swift']
const homes=['Cottage','Farmhouse','Manor','Castle']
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
 page(()=>`<div class="home"><div class="the">THE</div><h1>Grand<span>Tourney</span></h1><nav>${btn(s?'▶  Continue':'▶  Start Career',s?()=>hub():start,'red')}${btn('Hall of Fame',hall)}</nav></div>`,true)
}
function start(){
 s={week:0,gold:30,health:100,energy:100,joy:80,friends:0,home:0,deal:false,
 stats:sports.map(()=>({skill:0,item:0,rank:0,won:false}))}
 hub('Age 16. One cottage, no licence, big ambitions. Win each tier to advance.')
}
const age=()=>16+Math.floor(s.week/12), crowns=()=>s.stats.filter(a=>a.won).length
const cap=x=>Math.min(100,Math.max(0,x))
function save(){localStorage.tourney=JSON.stringify(s)}
function advance(){
 s.week++;s.joy=cap(s.joy-2+s.home);if(s.deal)s.gold+=6
 if(age()>=40){retire();return true}
 save();return false
}
function header(){
 return `<div class="row"><span>Age ${age()} · Week ${s.week%12+1}</span><span>♛ ${crowns()}/5 &nbsp; ${s.gold}g</span></div><hr>
 <div class="row">${['energy','health','joy'].map((a,i)=>`<div style="width:32%">${['Energy','Health','Joy'][i]} ${s[a]}<meter max="100" value="${s[a]}"></meter></div>`).join('')}</div><hr>`
}
function hub(msg=''){
 save()
 page(()=>header()+`<h2>${crowns()===5?'Grand Champion':crowns()?'Royal Champion':'Tourney Grounds'}</h2>
 ${msg?'<div class="note">'+msg+'</div>':''}<div class="stack">${sports.map((name,i)=>btn(`<span class="row">${name}<small>${s.stats[i].won?'♛ Won':tiers[s.stats[i].rank]}</small></span>`,()=>sport(i))).join('')}
 <div class="grid">${btn('Rest',rest,'red')}${btn('Village',village)}${btn('Rivals',league)}${btn('Menu',title)}</div></div>`)
}
function rest(){
 s.energy=100;s.health=cap(s.health+30+10*s.home);s.joy=cap(s.joy+15)
 if(!advance())hub('A week off. The fleas missed you.')
}
function village(msg=''){
 const cost=[60,130,250][s.home]
 page(()=>header()+`<h2>Village · ${homes[s.home]}</h2>
 <p>Friends ${s.friends} · ${s.deal?'Turnip Guild pays 6g per week':'Make 2 friends to earn a sponsor.'}</p>
 <p>Better homes restore more health during rest and boost weekly joy.</p>
 ${msg?'<p>'+msg+'</p>':''}<div class="stack">
 ${btn('Visit tavern · 5g',()=>{if(s.gold<5)return village('Short on gold!');s.gold-=5;s.friends++;s.joy=cap(s.joy+35);if(!advance())village('You made a friend over turnip stew.')})}
 ${!s.deal&&s.friends>=2?btn('Sign with Turnip Guild',()=>{s.deal=true;save();village()}):''}
 ${cost?btn('Buy '+homes[s.home+1]+' · '+cost+'g',()=>{if(s.gold<cost)return village('Save a little more gold.');s.gold-=cost;s.home++;save();village()}):''}
 ${btn('Work the fields · +15g',()=>{if(s.energy<15)return village('Rest first.');s.energy-=15;s.gold+=15;if(!advance())village()})}
 ${btn('Retire at age '+age(),()=>page(()=>'<h2>End this career?</h2><div class="stack">'+btn('Enter Hall of Fame',retire,'red')+btn('Keep playing',village)+'</div>'))}
 ${btn('Back',()=>hub())}</div>`)
}
const difficulty=i=>34+11*i+Math.min(10,age()-16)
function league(){
 page(()=>`<h2>Rivals</h2><p>Each season lasts 12 weeks. Rivals gain skill as you age. You retire at 40.</p>${rivals.map((n,i)=>`<hr>${n} · Age ${age()+i+1}<br><small>${tiers[i]} · Score to beat ${difficulty(i)}</small>`).join('')}<hr>${btn('Back',()=>hub())}`)
}
function hall(){
 const list=JSON.parse(localStorage.hall||'[]')
 page(()=>'<h2>Hall of Fame</h2>'+(list.map(t=>`<p>${t}</p>`).join('')||'<p>Win the King’s Tournament in all five sports to become Grand Champion. Retired careers appear here.</p>')+btn('Back',title))
}
function retire(){
 const list=JSON.parse(localStorage.hall||'[]')
 list.unshift(`${crowns()===5?'Grand Champion':'Retired at '+age()} · ${crowns()}/5 crowns · ${homes[s.home]} · ${s.gold}g`)
 localStorage.hall=JSON.stringify(list);localStorage.removeItem('tourney');s=null;hall()
}
const bonus=a=>a.skill*3+a.item*4+(s.joy>=70?3:0)
function sport(i,msg=''){
 const a=s.stats[i],price=25*(a.item+1)
 page(()=>header()+`<h2>${sports[i]}</h2><h3>${tiers[a.rank]} Tournament ${a.won?'♛':''}</h3>
 <p>Beat ${rivals[a.rank]}’s ${difficulty(a.rank)} to win ${30+a.rank*20}g${a.rank<3?' and the next licence':a.won?'':' and a crown'}.</p>
 <p>Skill ${a.skill}/5 · ${gear[i]} ${a.item}/3 · Bonus +${bonus(a)}</p>
 <small>+3 per skill, +4 per gear level, +3 for 70+ joy. Each event costs 5 health, plus 5 on a loss.</small>
 ${msg?'<div class="note">'+msg+'</div>':''}<hr><div class="stack">
 ${btn('Compete · 25 energy',()=>s.energy<25||s.health<10?sport(i,'Rest before competing.'):play(i),'red')}
 ${a.skill<5?btn('Train · 15 energy',()=>{if(s.energy<15)return sport(i,'Rest first.');a.skill++;s.energy-=15;if(!advance())sport(i,'Skill up!')}):''}
 ${a.item<3?btn('Upgrade '+gear[i]+' · '+price+'g',()=>{if(s.gold<price)return sport(i,'Not enough gold.');s.gold-=price;a.item++;save();sport(i)}):''}
 ${btn('Back',()=>hub())}</div>`)
}
function finish(i,points){
 const a=s.stats[i],score=Math.round(points/3)+bonus(a),target=difficulty(a.rank),win=score>target
 let prize=win?30+a.rank*20:5
 s.gold+=prize;s.energy-=25;s.health-=win?5:10;s.joy=cap(s.joy+(win?10:-8))
 let msg=win?'Victory!':'Defeat. Even the goose saw that.'
 if(win&&a.rank<3)msg+=' '+tiers[++a.rank]+' licence earned!'
 else if(win){a.won=true;msg+=crowns()===5?' Grand Champion!':' Royal crown won!'}
 beep(win?880:150)
 if(!advance())hub(msg+' '+score+' vs '+target+' · +'+prize+'g')
}
title()

function play(i){
 const tips=['Tap the moving bullseye. Aim for the gold!','Strike as the lance crosses the shield’s gold stripe.','Parry from the side of the red attack before the bar runs out.','Tap to set the angle, then power. Hit both gold marks.','Jump just before each fence. Land the horse safely beyond it.']
 page(()=>`<h2>${sports[i]}</h2><p>${tips[i]}</p><div id="round"></div>
 <canvas id="arena" width="240" height="130"></canvas><div class="stack" id="controls"></div>`)
 const canvas=document.querySelector('#arena'),c=canvas.getContext('2d'),controls=document.querySelector('#controls')
 let turn=0,total=0,begin,side,x,y,angle,locked,jump,last=''
 const ink='#332439',red='#cf3340',cream='#fff1b7',gold='#ffc536'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function label(str,x,y){c.fillStyle=ink;c.font='18px Jersey';c.textAlign='center';c.fillText(str,x,y)}
 function ring(x,y,r,color){for(let j=-r;j<=r;j++){let a=Math.floor(Math.sqrt(r*r-j*j));rect(x-a,y+j,a*2+1,1,color)}}
 function next(){
  locked=false;angle=null;jump=null;side=Math.random()<.5?0:1;begin=performance.now()
  document.querySelector('#round').textContent='Round '+(turn+1)+'/3 · Beat '+difficulty(s.stats[i].rank)+' average'
  controls.innerHTML=[
   '<p>Tap inside the field to shoot</p>',
   btn('Strike',()=>score(100-3*Math.abs(y-65)),'red'),
   '<div class="grid">'+[0,1].map((n)=>btn(n?'Right':'Left',()=>score(n===side?100:0),'red')).join('')+'</div>',
   btn('Set angle',axe,'red'),
   btn('Jump',()=>{if(!locked&&jump===null)jump=performance.now()},'red')
  ][i]
  draw()
 }
 function score(n){
  if(locked)return
  locked=true;cancelAnimationFrame(frame);n=Math.max(0,Math.round(n));total+=n;turn++
  beep(260+n*5);last=n+' points'
  controls.innerHTML=btn(last+' · '+(turn===3?'Results':'Next round'),turn===3?()=>finish(i,total):next,'red')
 }
 function axe(){
  if(angle===null){angle=x;controls.firstChild.textContent='Set power'}
  else score(100-1.2*(Math.abs(angle-120)+Math.abs(x-166)))
 }
 canvas.onpointerdown=e=>{
  if(i!==0||locked)return
  let r=canvas.getBoundingClientRect(),a=(e.clientX-r.left-3)*240/canvas.clientWidth,b=(e.clientY-r.top-3)*130/canvas.clientHeight
  rect(a-2,b-2,5,5,ink);score(100-3*Math.hypot(x-a,y-b))
 }
 function draw(){
  if(locked)return
  const now=performance.now(),t=(now-begin)/1000
  rect(0,0,240,130,'#92ddfa');rect(0,91,240,39,'#91c34a');rect(0,98,240,24,'#dfa261')
  for(let j=0;j<240;j+=24){rect(j,76,4,22,'#924e39');rect(j,81,24,4,'#b87446')}
  if(i===0){
   x=Math.round(120+75*Math.sin(t*1.9+turn));y=Math.round(62+26*Math.cos(t*2.4))
   rect(x-3,y,6,55,'#814239');[ink,cream,red,cream,red,gold].forEach((color,j)=>ring(x,y,[33,30,24,18,12,6][j],color))
  }else if(i===1){
   y=65+49*Math.sin(t*3.25+turn)
   for(let j=0;j<64;j++){
    let a=Math.min(28,64-j)
    rect(185-a,33+j,a*2,1,ink);if(a>3&&j>2)rect(188-a,33+j,2*a-6,1,red)
   }
   rect(160,60,50,10,gold);rect(181,36,8,54,gold)
   rect(0,y-3,145,6,ink);rect(0,y-2,145,3,'#f39d55')
   for(let a=0;a<15;a++)rect(140+a,y-7+a/2,1,15-a,cream)
  }else if(i===2){
   rect(30,15,180,9,ink);rect(32,17,Math.max(0,176*(1-t/1.65)),5,red)
   rect(95,61,50,40,ink);rect(101,36,38,33,ink);rect(104,39,32,25,'#bfcce2');rect(104,48,32,8,ink)
   let a=side?178:62
   rect(a-4,32,8,49,red);rect(a-14,76,28,6,ink);rect(a-3,82,6,15,ink)
   label(side?'RIGHT':'LEFT',a,117)
   if(t>1.65)return score(0)
  }else if(i===3){
   x=120+90*Math.sin(t*(angle===null?2.7:3.6))
   for(let j=0;j<2;j++){
    let a=44+48*j
    label(j?'Power':'Angle',120,a-8);rect(25,a,190,14,ink);rect(j?155:109,a,22,14,gold)
    if(!j||angle!==null)rect((!j&&angle!==null?angle:x)-2,a-3,5,20,red)
   }
  }else{
   const speed=86+turn*14
   x=245-t*speed
   const elapsed=jump===null?0:(now-jump)/1000
   y=96-Math.max(0,50*Math.sin(Math.min(1,elapsed/1.02)*Math.PI))
   rect(x,74,9,32,ink);rect(x-2,74,13,6,red)
   rect(43,y-13,35,15,'#783a32');rect(69,y-24,16,16,'#783a32');rect(80,y-20,9,9,'#783a32')
   rect(80,y-22,2,2,cream);rect(53,y-24,11,13,red);rect(52,y-34,12,11,ink)
   for(let j of [45,69])rect(j,y,5,9,ink)
   if(x<=78&&x>=34&&y>65)return score(0)
   if(x<34)return score(100)
  }
  frame=requestAnimationFrame(draw)
 }
 next()
}
