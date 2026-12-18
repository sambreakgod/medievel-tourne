// Career identity and seasonal events
const towns=['Willowford','Highmere','Foxbridge','Oakfield','Dunwick']
const coats=['#cc3344','#2677aa','#318161','#85499e']
const complexions=['#ffca91','#d68b56','#945037','#633736']
const locks=['#61332c','#edac40','#b24a25','#292238']
const defaultHero=()=>({name:'Rowan',town:0,coat:0,hair:0,skin:0})
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const week=()=>s.week%12+1
const finalWeek=()=>week()===12
const venue=()=>finalWeek()?'Crown Keep':towns[s.week%towns.length]
const eventName=()=>finalWeek()?'Season Championship':venue()+' Open'
const qualified=a=>a.season===Math.floor(s.week/12)
const eligible=a=>!finalWeek()||qualified(a)
const payout=a=>30+20*a.rank+(finalWeek()?50:venue()===towns[s.hero.town]?10:0)

function portrait(hero){
 const hair=locks[hero.hair],tunic=coats[hero.coat],skin=complexions[hero.skin]
 const fringe=[
  'M4 10V6H6V4H9V3H16V4H18V8H16V6H14V8H11V9H8V12H6V10Z',
  'M4 12V6H6V4H9V3H16V4H18V8H17V6H13V8H12V7H10V9H8V13H6V12Z',
  'M4 9V6H6V4H9V3H16V4H18V9H16V7H14V9H10V8H8V11H6V9Z',
  'M4 10V6H6V4H9V3H16V4H18V9H16V7H14V6H12V8H9V10H8V12H6V10Z'
 ][hero.hair]
 return `<svg aria-hidden="true" class="portrait" viewBox="0 0 22 27" shape-rendering="crispEdges">
 <ellipse cx="11" cy="25" rx="10" ry="1.5" fill="#301630" opacity=".28"/>
 <path fill="#23192e" d="M3 6H5V4H7V2H11V1H16V2H18V4H19V6H20V10H19V14H17V16H16V17H18V19H19V22H17V23H16V24H18V26H12V23H10V26H4V24H6V23H4V22H2V19H3V17H5V15H4V13H3Z"/>
 <path fill="${skin}" d="M5 10H7V6H17V9H18V14H16V15H8V14H7V13H5ZM3 20H5V21H3ZM16 20H18V21H16Z"/>
 <path fill="${hair}" d="${fringe}"/>
 <path fill="#190b30" opacity=".4" d="M4 6H6V9H8V13H7V11H6V10H4ZM8 9H11V10H8ZM8 14H16V15H8Z"/>
 <path fill="#ffde8b" opacity=".46" d="M7 5H10V4H14V5H11V6H7ZM5 7H7V8H5ZM12 10H14V11H12Z"/>
 <path fill="#23192e" d="M9 10H11V12H9ZM15 10H17V12H15ZM12 13H15V14H12Z"/>
 <path fill="#fff9da" d="M10 10H11V11H10ZM16 10H17V11H16ZM4 18H6V19H4ZM16 18H17V19H16Z"/>
 <path fill="${tunic}" d="M4 17H7V16H15V17H17V19H15V20H7V19H4ZM7 21H15V23H7Z"/>
 <path fill="#ffc445" d="M7 16H10V17H13V16H15V17H13V18H12V19H10V18H9V17H7ZM10 20H13V22H10ZM3 19H6V20H3ZM16 19H18V20H16Z"/>
 <path fill="#fff9ce" d="M10 17H12V18H10ZM10 20H12V21H10Z"/>
 <path fill="#6f3940" d="M6 24H9V25H6ZM13 24H16V25H13Z"/>
 </svg>`
}
function createHero(){
 const hero=defaultHero()
 function swatches(label,key,palette,names){
  return `<div class="row"><span>${label}</span>${palette.map((color,i)=>btn(
   `<span aria-label="${label} ${names[i]}" style="background:${color}"></span>`,()=>{
    hero[key]=i
    document.querySelector('#hero').innerHTML=portrait(hero)
    mark(key)
   },'swatch '+key)).join('')}</div>`
 }
 function mark(key){
  document.querySelectorAll('.'+key).forEach((b,i)=>b.setAttribute('aria-pressed',String(hero[key]===i)))
 }
 function begin(){
  hero.name=document.querySelector('#name').value.trim()||'Rowan'
  hero.town=Number(document.querySelector('#town').value)
  start(hero,Number(document.querySelector('#talent').value))
 }
 page(()=>`<h2>Create your champion</h2><h3>Peasant · Age 16</h3>
 <div class="row identity"><div id="hero">${portrait(hero)}</div><div class="stack">
 ${swatches('Skin','skin',complexions,['light','tan','brown','dark'])}
 ${swatches('Hair','hair',locks,['brown','gold','red','black'])}
 ${swatches('Tunic','coat',coats,['red','blue','green','purple'])}</div></div>
 <div class="stack"><label>Name<input id="name" placeholder="Rowan" maxlength="18" autocomplete="off"></label>
 <label>Birthplace · +10g on home wins<select id="town">${towns.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
 <label>Starting talent · +1 skill<select id="talent">${sports.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
 <div class="grid">${btn('Back',title)}${btn('Begin career',begin,'red')}</div></div>`)
 for(const key of ['skin','hair','coat'])mark(key)
}
function calendar(){
 const first=s.week-week()+1
 const entries=sports.filter((_,i)=>qualified(s.stats[i]))
 page(()=>`<div class="row"><h2>Season ${age()-15}</h2>${btn('Back',()=>hub())}</div>
 <p>Win an Open in a sport to enter its final. Choose one final in week 12. Qualification resets each season. Licences stay with you.</p>
 <div class="note">Qualified · ${entries.join(', ')||'None yet'}</div>
 ${Array.from({length:12},(_,i)=>{
  const venueName=i===11?'Crown Keep':towns[(first+i)%towns.length]
  const now=i+1===week()
  return `<div class="row fixture ${now?'today':i<week()-1?'past':''}"><span>${i+1}. ${venueName}</span><small>${now?'NOW · ':''}${i===11?'Final · +50g':venueName===towns[s.hero.town]?'Home · +10g':'Open'}</small></div>`
 }).join('')}<hr>${btn('Return to grounds',()=>hub(),'red')}`)
}

function village(){
 const places=['Training grounds','Blacksmith','Tavern','Stables',homes[s.home],'Meet villagers']
 page(()=>header()+`<h2>${towns[s.hero.town]} Village</h2>
 <div class="grid places">${places.map((name,i)=>btn(tile(6+i)+'<span>'+name+'</span>',i===5?social:()=>visit(i))).join('')}</div>
 <hr>${btn('Return to grounds',()=>hub(),'red event')}`)
}
function train(i,done){
 if(s.energy<15)return done('Rest first. You need 15 energy.')
 if(s.stats[i].skill>=5)return done('Fully trained.')
 s.stats[i].skill++;s.energy-=15
 if(!advance())done(sports[i]+' skill up!')
}
function upgrade(i,done){
 const a=s.stats[i],price=25*(a.item+1)
 if(a.item>=3)return done('Fully upgraded.')
 if(s.gold<price)return done('Not enough gold.')
 s.gold-=price;a.item++;save();done(gear[i]+' upgraded!')
}
function visit(place,msg=''){
 const back=text=>visit(place,text)
 function services(){
  if(place===0)return '<p>Each session costs 15 energy and one week.</p>'+sports.map((name,i)=>btn(name+' · '+s.stats[i].skill+'/5',()=>train(i,back))).join('')
  if(place===1||place===3){
   const ids=place===1?[0,1,2,3]:[4]
   return '<p>Upgrade equipment for +4 per level.</p>'+ids.map(i=>{
    const level=s.stats[i].item
    return btn(gear[i]+' '+level+'/3 · '+(level===3?'Max':25*(level+1)+'g'),()=>upgrade(i,back))
   }).join('')+(place===3?btn('My horses',()=>stable(),'red')+btn('Riding lesson · 15 energy',()=>train(4,back)):'')
  }
  if(place===2)return `<p>Friends ${s.friends} · ${s.estate.contract?sponsors[s.estate.contract.id].name+' pays '+payment()+'g per week':'Make 2 friends to earn a sponsor.'}</p>`+
   btn('Visit tavern · 5g · 1 week',()=>{if(s.gold<5)return back('Short on gold!');s.gold-=5;s.friends++;s.joy=cap(s.joy+35);if(!advance())back('You made a friend over turnip stew.')})+
   (!s.estate.contract&&s.friends>=2&&!(s.estate.banned[0]>s.week)?btn('Sign with Turnip Guild<br><small>10g + 6g/week · 1 win in 12 weeks</small>',()=>{sign(0);back()}):'')+
   btn('Compare sponsors',contracts)
  return property(back)+btn('Rest · 1 week',rest)+
   btn('Work the fields · +15g · 1 week',()=>{if(s.energy<15)return back('Rest first.');s.energy-=15;s.gold+=15;if(!advance())back()})+
   btn('Retire at age '+age(),()=>page(()=>'<h2>End this career?</h2><div class="stack">'+btn('Enter Hall of Fame',retire,'red')+btn('Keep playing',()=>back())+'</div>'))
 }
 page(()=>header()+`<div class="feature">${tile(6+place)}<h2>${['Training grounds','Blacksmith','Tavern','Stables',homes[s.home]][place]}</h2></div>
 ${msg?'<p class="note">'+msg+'</p>':''}<div class="stack">${services()}${btn('Back to village',village,'red')}</div>`)
}
