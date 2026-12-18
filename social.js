// Ages are offsets from the player so the whole village ages with the season.
const villagers=[
 ['Nell','Mother',24,'Practical','garden walks','A good cabbage and a good shield both keep you alive.'],
 ['Oswin','Father',27,'Proud','hunting trips','I told the whole market about your last match. Twice.'],
 ['Bea','Sister',-3,'Mischievous','village festivals','I sold your old socks as lucky charms.'],
 ['Ada','Falconer',0,'Adventurous','hunting trips','My hawk brings back everything except the thing I sent her for.'],
 ['Robin','Bard',1,'Witty','tavern gatherings','I need a rhyme for jousting. How do you feel about housing?'],
 ['Mira','Baker',2,'Generous','village festivals','The secret ingredient is butter. The other one is also butter.'],
 ['Hugh','Tailor',0,'Ambitious','royal banquets','I can make you look like a duke. Walking is extra.']
]
const outings=[
 ['Tavern gathering',5,0,12,'A bard mistook your shield for a drum.'],
 ['Village festival',8,0,18,'You came second in the pie race. The pie won.'],
 ['Hunting trip',0,15,15,'You tracked a stag for hours. It was a hat.'],
 ['Royal banquet',18,0,22,'You ate with the King. His dog got the better chair.']
]
function initSocial(){
 if(s.social)return
 s.social={people:villagers.map(([name,role,offset,trait,interest,quote],i)=>({
  name,role,offset,trait,interest,quote,skin:i%4,coat:(i+2)%4,hair:Math.floor(i/2),
  family:i<3,friendship:i<3?60:0,trust:i<3?65:0,affection:i<3?70:0
 })),partner:null,wedding:null,children:[],book:[],response:null}
 remember('start',s.week?'The story so far':'A new challenger',
  s.hero.name+' of '+towns[s.hero.town]+' · '+socialTitle()+' · '+crowns()+' crowns')
}
function remember(key,title,story){
 const book=s.social.book
 if(key&&book.some(m=>m.key===key))return
 book.push({key,week:s.week,title,story})
}
function honours(){
 if(s.social&&s.estate&&standing()>=3)remember('knight','Knighted','The royal sword grazed one ear. A small price for a title.')
}
function recordMatch(i,entry){
 if(!entry.win)return
 remember('win','First victory',sports[i]+' against '+entry.rival+' · '+entry.score+' to '+entry.target)
 if(entry.monthly)remember(null,entry.name,sports[i]+' · defeated '+entry.rival)
 if(entry.final)remember(null,sports[i]+' championship',entry.name+' · defeated '+entry.rival)
 if(s.stats[i].won)remember('crown'+i,'Royal crown · '+sports[i],'A place in the King’s record book.')
 if(crowns()===5)remember('grand','Grand Champion','Five sports. Five crowns. One very crowded mantelpiece.')
}
function scrapbook(book=s.social.book,back=()=>hub(),offset=0){
 const recent=book.slice().reverse()
 page(()=>(s&&s.social?.book===book?districtHeader(6):'')+`<article class="paper journal"><div class="edition">✦ &nbsp; ${book.length} ${book.length===1?'memory':'memories'} &nbsp; ✦</div>
 <h2>Scrapbook</h2>
 ${recent.slice(offset,offset+6).map(m=>`<section class="player"><small>${dateLine(m.week)}</small><h3>${escapeText(m.title)}</h3><p>${escapeText(m.story)}</p></section>`).join('')}</article>
 <div class="row">${offset+6<book.length?btn('Older',()=>scrapbook(book,back,offset+6)):''}
 ${offset?btn('Newer',()=>scrapbook(book,back,offset-6)):''}${btn('Back',back)}</div>`)
}
const partner=()=>s.social.people[s.social.partner]
const householdCost=()=>s.social.wedding===null?0:2+s.social.children.length*2
function anniversaryDue(){
 const f=s.social
 return f.wedding!==null&&s.week>f.wedding&&(s.week-f.wedding)%12===0&&f.response!==s.week
}
function bond(p,friendship,trust,affection){
 p.friendship=cap(p.friendship+friendship)
 p.trust=cap(p.trust+trust)
 p.affection=cap(p.affection+affection)
 if(!p.family&&!p.counted&&p.friendship>=40){
  p.counted=true;s.friends++
  remember('friend'+p.name,'New friend',p.name+' joined your circle.')
 }
}
function familyWeek(match){
 const f=s.social,p=partner()
 if(match){
  f.people.filter(v=>v.family).forEach(v=>bond(v,1,1,match.entry.win?3:1))
  f.message=match.entry.win?'Oswin hung your score above the hearth.':'Nell saved you a bowl of stew after the loss.'
 }
 for(const child of f.children){
  child.joy=cap(child.joy-1)
  if(child.joy<35)s.joy=cap(s.joy-1)
 }
 if(!p)return
 if(anniversaryDue()){
  p.upset=true;bond(p,-8,-20,-15);s.joy=cap(s.joy-10)
  remember(null,'A missed anniversary',p.name+' waited by the bridge. You never came.')
 }
 if(p.affection>=70&&!p.upset)s.joy=cap(s.joy+2)
}
function anniversary(){
 const f=s.social,p=partner()
 if(!anniversaryDue())return hub()
 function celebrate(price){
  if(s.gold<price)return hub('Not enough gold.')
  s.gold-=price;f.response=s.week
  bond(p,5,10,15);s.joy=cap(s.joy+20)
  remember(null,'Wedding anniversary',price?'A feast with '+p.name+' after the tournament.':'A quiet day with '+p.name+' by the bridge.')
  if(price||!advance())hub('An anniversary to remember.')
 }
 page(()=>header(false)+`<h2>Your anniversary</h2><p>${p.name} wants a day together. This week’s ${eventName()} is on the same day.</p>
 <p>Spending the week elsewhere costs 20 trust, 15 affection and 10 joy.</p>
 <div class="stack">${btn('Celebrate together · 1 week',()=>celebrate(0),'red')}
 ${s.gold>=100?btn('Book a feast · 100g · keep this week',()=>celebrate(100)):'<small>A feast costs 100g and saves the week.</small>'}
 ${btn('Back to district',()=>hub())}</div>`)
}
function social(){
 const f=s.social
 const row=p=>btn(`<span class="row">${portrait(p)}<span>${p.name}<br><small>${p===partner()?f.wedding===null?'Dating':'Spouse':p.role}</small></span><small>${p.upset?'Upset':p.family?'♥ '+p.affection:p.friendship+' / 100'}</small></span>`,()=>contact(f.people.indexOf(p)),'contact')
 page(()=>districtHeader(3)+`<div class="row"><h2>Social Life</h2>${btn('Back',()=>hub())}</div>
 ${f.message?'<p class="note">'+f.message+'</p>':''}
 <h3>Family · ${householdCost()}g/week</h3>
 <div class="stack">${f.people.filter(p=>p.family||p===partner()).map(row).join('')}</div>
 ${f.children.map(child=>`<p class="note player">${escapeText(child.name)} · Age ${Math.floor((s.week-child.born)/12)} · Joy ${child.joy}</p>`).join('')}
 <hr><h3>Village friends</h3><div class="stack">${f.people.filter(p=>!p.family&&p!==partner()).map(row).join('')}
 ${btn('Scrapbook',()=>scrapbook(f.book,social))}</div>`)
}
function contact(i,msg=''){
 const f=s.social,p=f.people[i],dating=p===partner(),married=dating&&f.wedding!==null
 const adult=age()>=18&&age()+p.offset>=18
 const again=text=>contact(i,text)
 function spend(gold,energy,act){
  if(s.gold<gold||s.energy<energy)return again('You need '+gold+'g and '+energy+' energy.')
  s.gold-=gold;s.energy-=energy
  if(dating&&anniversaryDue()){
   f.response=s.week
   remember(null,'Wedding anniversary','You spent the day together with '+p.name+'.')
  }
  const text=act()
  if(!advance())again(text)
 }
 function outing(n){
  const [name,cost,energy,joy,story]=outings[n]
  spend(cost,energy,()=>{
   const favourite=p.interest===name.toLowerCase()+'s'
   bond(p,favourite?25:16,15,favourite?18:10)
   s.joy=cap(s.joy+joy)
   if(n===3)s.estate.fame+=3
   remember('outing'+n,name+' with '+p.name,story)
   return story+(favourite?' A favourite!':'')
  })
 }
 function romance(){
  if(p.family||(!dating&&partner()))return ''
  if(!adult)return '<small>Dating opens when both of you are 18.</small>'
  if(!dating){
   if(p.friendship<40||p.trust<30)return '<small>Dating needs 40 friendship and 30 trust.</small>'
   return btn('Ask on a date · 8g · 1 week',()=>spend(8,0,()=>{
    f.partner=i;bond(p,10,15,25)
    remember(null,'First date','A moonlit walk with '+p.name+'.')
    return p.name+' would love to see you again.'
   }),'red')
  }
  if(p.upset)return btn('Make amends · 1 week',()=>spend(0,0,()=>{
   p.upset=false;bond(p,10,20,15);s.joy=cap(s.joy+10)
   remember(null,'Made peace','You talked things through with '+p.name+'.')
   return 'The argument is over.'
  }),'red')
  if(!married)return btn('Go on a date · 8g · 1 week',()=>spend(8,0,()=>{
   bond(p,10,20,20);s.joy=cap(s.joy+15);return 'You shared a picnic and a very small umbrella.'
  }))+(p.trust>=70&&p.affection>=70?btn('Plan wedding',()=>ceremony(i),'red'):'<small>Marriage needs 70 trust and 70 affection.</small>')+
   btn('End courtship',()=>page(()=>`<h2>Part ways with ${p.name}?</h2><div class="stack">${btn('Part ways',()=>{f.partner=null;bond(p,-15,-20,-30);save();again('You parted as friends.')})}${btn('Stay together',()=>again())}</div>`))
  const last=f.children.at(-1)?.born??f.wedding
  return btn('Family day · 1 week',()=>spend(0,0,()=>{
   bond(p,10,10,10);s.joy=cap(s.joy+20)
   f.children.forEach(child=>child.joy=cap(child.joy+30))
   return 'A family picnic. Even the ants were invited.'
  }))+(f.children.length>=3?'':s.week-last>=4?btn('Grow your family',()=>adopt(i),'red'):'<small>Adoption opens four weeks after marriage or the last adoption.</small>')
 }
 page(()=>header()+`<div class="row">${portrait(p)}<span>${p.name} · Age ${age()+p.offset}<br><small>${p.trait} ${p.role.toLowerCase()}</small></span>${btn('Back',social)}</div><hr>
 <p>“${p.quote}”</p><small>Enjoys ${p.interest}</small>
 <div class="bonds">${['Friendship','Trust','Affection'].map(k=>`<label>${k} ${p[k.toLowerCase()]}<meter max="100" value="${p[k.toLowerCase()]}"></meter></label>`).join('')}</div>
 ${msg?'<div class="note">'+msg+'</div>':''}
 <div class="stack">${romance()}
 ${btn('Spend time · 1 week',()=>spend(0,0,()=>{
  bond(p,12,10,8);s.joy=cap(s.joy+10);return 'You took a walk through the garden.'
 }))}
 ${btn('Give a gift · 10g',()=>{
  if(p.gift===s.week)return again('One gift per person each week.')
  if(s.gold<10)return again('Not enough gold.')
  p.gift=s.week;s.gold-=10;bond(p,10,4,12);save();again('A hand-carved wooden goose. Perfect.')
 })}
 ${outings.map(([name,cost,energy],n)=>btn(name+' · '+(cost?cost+'g':energy+' energy')+' · 1 week',()=>outing(n))).join('')}</div>`)
}
function ceremony(i,msg=''){
 const f=s.social,p=partner()
 function marry(cost){
  if(s.gold<cost)return ceremony(i,'Not enough gold.')
  s.gold-=cost;f.wedding=s.week
  bond(p,10,15,20);s.joy=100
  if(cost===80)s.estate.fame+=8
  const story='You married '+p.name+(cost===80?' in the great hall.':' under the old oak.')
  remember(null,'Wedding bells',story)
  if(!advance())contact(i,story)
 }
 page(()=>header()+`<article class="paper"><div class="edition">✦ &nbsp; Wedding invitation &nbsp; ✦</div><h2 class="player">${escapeText(s.hero.name)} &amp; ${p.name}</h2>
 <p>One week · Household upkeep increases by 2g per week. Your anniversary falls in week ${week()} each season.</p>
 ${msg}</article><div class="stack">${btn('Oak grove ceremony · 25g',()=>marry(25),'red')}${btn('Great hall · 80g · +8 fame',()=>marry(80))}${btn('Back',()=>contact(i))}</div>`)
}
function adopt(i){
 const f=s.social
 page(()=>header()+`<h2>Welcome a child</h2><p>Adoption takes one week and adds 2g in weekly expenses. A family day raises everyone’s joy.</p>
 <div class="stack"><label>Child’s name<input id="childName" maxlength="18" placeholder="Pip"></label>
 ${btn('Adopt · 1 week',()=>{
  const name=document.querySelector('#childName').value.trim()||'Pip'
  if(anniversaryDue())f.response=s.week
  f.children.push({name,born:s.week,joy:90})
  remember(null,'A new arrival',name+' joined your family.')
  if(!advance())social()
 },'red')}${btn('Back',()=>contact(i))}</div>`)
}
function rivalSocial(r,back){
 if(r.age>=40)return ''
 const bondLevel=r.bond||0
 const label=bondLevel>=2?'Friend':bondLevel<=-2?'Bitter rival':'Acquaintance'
 function change(delta){
  r.bond=Math.max(-3,Math.min(3,bondLevel+delta))
  if(r.bond===2&&!r.friend){
   r.friend=true;s.friends++
   remember('ally'+r.id,'From foe to friend',r.name+' joined your circle.')
  }
  if(r.bond===-2)remember('feud'+r.id,'A bitter rivalry',r.name+' challenged your honour.')
  s.joy=cap(s.joy+(delta>0?8:-4))
  if(!advance())profile(r,back)
 }
 return `<hr><p>${label} · Rapport ${bondLevel}/3</p><div class="grid">${btn('Share a meal · 1 week',()=>change(1))}${btn('Trade insults · 1 week',()=>change(-1))}</div>`
}
