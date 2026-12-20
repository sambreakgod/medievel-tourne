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
const payout=a=>30+20*a.rank+(finalWeek()?50:venue()===towns[s.hero.town]?10:0)

function portrait(hero){
 if(hero.style!=null||hero===s?.hero)return heraldicPortrait(hero===s?.hero?{...hero,age:age()}:hero)
 const n=hero.skin*4+hero.hair
 return `<span aria-hidden="true" class="portrait" style="${atlasCell(n)};--coat:${coats[hero.coat]}"></span>`
}
function createHero(){
 const hero=defaultHero()
 function swatches(label,key,palette,names){
  return `<div class="row"><span>${label}</span>${palette.map((color,i)=>btn(
   `<span aria-label="${label} ${names[i]}" style="background:${color}"></span>`,()=>{
    hero[key]=i
    document.querySelector('#hero').innerHTML=portrait(hero)
    districts3D.show(document.getElementById('world'),{place:'creator',hero})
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
 page({place:"creator",hero},()=>`<h2>Create your champion</h2><h3>Peasant · Age 16</h3>
 <div class="row identity"><div id="hero">${portrait(hero)}</div><div class="stack">
 ${swatches('Skin','skin',complexions,['light','tan','brown','dark'])}
 ${swatches('Hair','hair',locks,['brown','gold','red','black'])}
 ${swatches('Tunic','coat',coats,['red','blue','green','purple'])}</div></div>
 <div class="stack"><label>Name<input id="name" placeholder="Rowan" maxlength="18" autocomplete="off"></label>
 <label>Birthplace · +10g on home wins<select id="town">${towns.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
 <label>Starting talent · +3 points<select id="talent">${sports.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
 <div class="grid">${btn('Back',title)}${btn('Begin career',begin,'red')}</div></div>`)
 for(const key of ['skin','hair','coat'])mark(key)
}
function calendar(){
 const first=s.week-week()+1
 const entries=sports.filter((_,i)=>qualified(s.stats[i]))
 page('calendar',()=>`<div class="row"><h2>Season ${seasonIndex()+1}</h2>${btn('Back',()=>hub())}</div>
 <p>Each league has 7 fixtures. Play early or by each deadline. Finish top two and meet the licence goals. Weeks 4, 8 and 12 bring a cup. A qualified final replaces the Winter Cup. Save 35 energy and 14 health.</p>
 <div class="note">Qualified · ${entries.join(', ')||'None yet'}</div>
 ${Array.from({length:12},(_,i)=>{
  const venueName=i===11?'Crown Keep':towns[(first+i)%towns.length]
  const now=i+1===week()
  const cup=(i+1)%4===0?cups[Math.floor(i/4)]:''
  return `<div class="row fixture ${now?'today':i<week()-1?'past':''}"><span>${i+1}. ${venueName}<br><small>${forecastLabel(first+i)}</small>${cup?'<br><strong>'+cup+'</strong>':''}</span><small>${now?'NOW · ':''}${i===11?'Cup or final':(i>=4?'Game '+(i-3)+' due':'Open')+(venueName===towns[s.hero.town]?' · +10g':'')}</small></div>`
 }).join('')}<hr>${btn('Return to district',()=>hub(),'red')}`)
}

function village(){
 page('village',()=>districtHeader(1)+`<div class="places">
 ${locationTitle(towns[s.hero.town]+' Village')}
 <div class="location-map street">
 <picture>
 <source media="(max-aspect-ratio: 7/10)" srcset="art/village-portrait.webp">
 <source media="(min-aspect-ratio: 4/3)" srcset="art/village-wide.webp">
 <img loading="lazy" draggable="false" src="art/village.webp" alt="A village square with a well, a market and a stone arch between the tavern and the forge.">
 </picture>
 ${mapSign(homes[s.home],()=>visit(4),'home-pin')}
 ${mapSign('Training grounds',()=>visit(0),'yard-pin')}
 ${mapSign('Tavern',()=>visit(2),'inn-pin')}
 ${mapSign('Dirty Alley',dirtyAlley,'alley-pin')}
 ${mapSign('Blacksmith',()=>visit(1),'smith-pin')}
 ${mapSign('Stables',()=>visit(3),'stable-pin')}
 ${mapSign('Meet villagers',social,'market-pin')}
 </div>
 ${villageGreeting()}<div class="village-care">${btn('Rest · 1 week',rest,'midnight')}${aleButton(village)}</div>
 </div>`)
}
function upgrade(i,done){
 const a=s.stats[i],price=25*(a.item+1)
 if(a.item>=3)return done('Fully upgraded.')
 if(s.gold<price)return done('Not enough gold.')
 s.gold-=price;a.item++;save();done(gear[i]+' upgraded!')
}
function visit(place,msg=''){
 const back=text=>visit(place,text)
 if(place===0)return groundsSection('Training grounds',()=>
  '<div>Earn a star to advance. Cleared levels are free to replay.</div>'+
  chooseSport(a=>cleared(a)+'/20 cleared',i=>trainingSport(i,undefined,'',()=>back())),village)
 function services(){

  if(place===1||place===3){
   const ids=place===1?[0,1,2,3]:[4]
   return (place===1?btn('Royal forge · '+s.forge.ore+' ore',()=>smithy(),'red'):'')+btn('My champion',()=>wardrobe(()=>back()))+'<p>Upgrade equipment for +4 per level.</p>'+ids.map(i=>{
    const level=s.stats[i].item
    return btn(gear[i]+' '+level+'/3 · '+(level===3?'Max':25*(level+1)+'g'),()=>upgrade(i,back))
   }).join('')+(place===3?btn('My horses',()=>stable(),'red')+btn('Riding lesson',()=>trainingSport(4,undefined,'',()=>back())):'')
  }
  if(place===2)return aleButton(()=>back())+`<p>Friends ${s.friends} · ${s.estate.contract?sponsors[s.estate.contract.id].name+' pays '+payment()+'g per week':'Make 2 friends to earn a sponsor.'}</p>`+
   btn('Visit tavern · 5g · 1 week',()=>{if(s.gold<5)return back('Short on gold!');s.gold-=5;s.friends++;s.joy=cap(s.joy+35);if(!advance())back('You made a friend over turnip stew.')})+
   (!s.estate.contract&&s.friends>=2&&!(s.estate.banned[0]>s.week)?btn('Sign with Turnip Guild<br><small>10g + 6g/week · 1 win in 12 weeks</small>',()=>{sign(0);back()}):'')+
   btn('Compare sponsors',contracts)
  return '<p>'+fitnessNote()+'</p>'+(injuryWeeks()?btn('See healer · 12g',()=>treatInjury(back),'red',s.gold<12):'')+
   btn('My champion',()=>wardrobe(()=>back()))+btn('My dynasty',()=>familyTree())+btn('Trophy room',()=>trophyRoom())+property(back)+btn('Rest · 1 week',rest)+
   btn('Work the fields · +15g · 1 week',()=>{if(s.energy<15)return back('Rest first.');s.energy-=15;s.gold+=15;if(!advance())back()})+
   btn('Retire at age '+age(),()=>page('honours',()=>'<h2>End this career?</h2><div class="stack">'+btn('Enter Hall of Fame',retire,'red')+btn('Keep playing',()=>back())+'</div>'))
 }
 page(['practice','forge','inn','stable','estate'][place],()=>header()+`<div class="feature">${tile(6+place)}<h2>${['Training grounds','Blacksmith','Tavern','Stables',homes[s.home]][place]}</h2></div>
 ${msg?'<p class="note">'+msg+'</p>':''}<div class="stack">${services()}${btn('Back to village',village,'red')}</div>`)
}
