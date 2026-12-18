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
 const palette={k:'#302039',s:complexions[hero.skin],h:locks[hero.hair],c:coats[hero.coat],g:'#ffca42',w:'#fff2bc'}
 const sprite=[
 '     kkkkk    ','   kkhhhhhk   ','  khhhhhhhhk  ','  khhhhhhshk  ',
 '  khhhsssshk  ','  khsksskskk  ','  kssssssssk  ','   kssssssk   ',
 '  kcckkkkcck  ',' kwwccggccwwk ',' kcckcccckcck ',' ksskggggkssk ',
 '  kkkcccckkk  ','    kksskk    ','   khhkkhhk   ','   kkk  kkk   ']
 const pixels=sprite.flatMap((row,y)=>Array.from(row,(ch,x)=>ch===' '?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[ch]}"/>`))
 return `<svg aria-hidden="true" class="portrait" viewBox="0 0 14 16" shape-rendering="crispEdges">${pixels.join('')}</svg>`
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

// Each location has a separate pixel illustration and action.
function building(place){
 const roofs=['#ac3646','#387091','#8a4b3d','#477459','#c87538']
 const wall=['#ffe5a6','#b3b5c1','#e7ae68','#cd9956','#ffdf92']
 const extras=[
 '<circle cx="9" cy="19" r="6" fill="#fff0bc" stroke="#34213c"/><circle cx="9" cy="19" r="4" fill="#c4303c"/><circle cx="9" cy="19" r="2" fill="#ffcb48"/>',
 '<path fill="#413447" d="M21 4h4v10h-4zM5 18h10l-3 3h-2v2h3v2H6v-2h2v-2z"/>',
 '<path fill="#fff2bd" d="M6 15h7v8H6zM13 16h3v5h-3z"/><path fill="#e9892d" d="M7 17h5v5H7z"/>',
 '<path fill="#743e32" d="M9 12l3 3v9H6v-4H3v-3z"/><path d="M8 16h2v2H8z"/>',
 '<path fill="#593348" d="M7 14h6v6H7z"/><path fill="#ffd853" d="M8 15h4v4H8z"/>']
 return `<svg viewBox="0 0 32 28" aria-hidden="true" shape-rendering="crispEdges">
 <path fill="#7c9542" d="M1 23h30v3H1z"/>
 <path stroke="#34213c" stroke-width="2" fill="${wall[place]}" d="M5 11h22v13H5z"/>
 <path stroke="#34213c" stroke-width="2" fill="${roofs[place]}" d="M2 12L12 3h9l9 9z"/>
 <path fill="#633540" d="M17 15h7v9h-7zM4 12h24v2H4z"/><path fill="#ffce52" d="M18 19h2v2h-2z"/>
 ${extras[place]}</svg>`
}
function village(){
 const places=['Training grounds','Blacksmith','Tavern','Stables',homes[s.home]]
 page(()=>header()+`<h2>${towns[s.hero.town]} Village</h2>
 <div class="grid places">${places.map((name,i)=>btn(building(i)+name,()=>visit(i))).join('')}
 ${btn('Return to grounds',()=>hub(),'red')}</div><hr><div class="stack">${btn('Meet villagers',social)}</div>`)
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
 page(()=>header()+`<h2>${['Training grounds','Blacksmith','Tavern','Stables',homes[s.home]][place]}</h2>
 ${msg?'<p class="note">'+msg+'</p>':''}<div class="stack">${services()}${btn('Back to village',village,'red')}</div>`)
}
