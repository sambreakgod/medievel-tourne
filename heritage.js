// The original four upgrade levels stay with the weapon. A pattern adds
// attributes on top, so an old save or a worn-out pattern keeps its base kit.
const rarities=['Common','Rare','Epic','Legendary']
const patterns=[
 ['Village','Yew longbow','Stormstring','Bow of the Dawn'],
 ['Village','Ash lance','Dragonspine','Sunbreaker'],
 ['Village','Foxbridge foil','Moonsabre','Oathkeeper'],
 ['Village','Hickory axe','Frostbite','King’s Talon'],
 ['Village','Trail saddle','Windrunner','Golden Stirrup']
]
const suits=['House colours','Ranger leathers','Lion plate']
const enchantments=['Standard equipment','Steady · +12% handling','Power · +4 points','Royal · +15% handling and +6 points']
const suitPerks=['Standard protection','+8% handling','Recover 3 health after competing']
const kitTints=[null,0x4cdad5,0xc177ff,0xffc226]
const working=a=>a.mods?.[a.pattern]>0?a.pattern:0
const armour=()=>s.forge?.suits[s.forge.worn]>0?s.forge.worn:0
const craftBonus=a=>[0,0,4,6][working(a)]
const gripBonus=a=>[0,.12,0,.15][working(a)]+(armour()===1?.08:0)
function initHouse(){
 s.forge??={ore:2,suits:{},worn:0}
 s.house??={ancestors:[],trophies:[]}
 for(const a of s.stats){
  a.mods??={}
  a.pattern??=0
 }
}
function settleEquipment(i,champion){
 const a=s.stats[i],forge=s.forge,news=[]
 forge.ore++
 if(armour()===2)s.health=cap(s.health+3)
 if(armour()&&!--forge.suits[forge.worn])news.push('Armour needs repair.')
 if(working(a)&&!--a.mods[a.pattern])news.push('Weapon needs repair.')
 if(champion){
  a.mods[3]=18
  news.push(patterns[i][3]+' earned! Equip at the forge.')
 }
 return news.join(' ')
}
function smithy(i=0,msg=''){
 const a=s.stats[i],f=s.forge,back=text=>smithy(i,text)
 function option(j,suit){
  const items=suit?f.suits:a.mods,selected=suit?f.worn:a.pattern
  const name=suit?suits[j]:j?patterns[i][j]:'Village '+gear[i]
  const durability=items[j],max=suit?24:6*j
  const select=()=>{if(suit)f.worn=j;else a.pattern=j}
  const equip=()=>{select();save();back(name+' equipped.')}
  const make=durability==null,cost=make?j*18:Math.ceil((max-durability)*1.5),ore=make?j*2:0
  const craft=()=>{
   if(s.gold<cost||f.ore<ore)return
   s.gold-=cost;f.ore-=ore
   items[j]=max
   select();save();back(name+' ready.')
  }
  return `<section class="recipe tier${j}">
   <h3>${suit?'':rarities[j]+' · '}${name}</h3>
   <small>${suit?suitPerks[j]:enchantments[j]}${make?'':' · '+durability+'/'+max+' uses'}</small>
   <div>${selected===j?'<strong>'+(durability===0?'Worn out':'Equipped')+'</strong>':!j||durability?btn('Equip '+name,equip):''}
   ${!j?'':j===3&&make?'<small>Win a knockout or season championship</small>':
     make?btn('Craft · '+cost+'g + '+ore+' ore',craft,'red',s.gold<cost||f.ore<ore):
     durability<max?btn('Repair · '+cost+'g',craft,'',s.gold<cost):''}</div>
  </section>`
 }
 page({place:'wardrobe',hero:outfit(i)},()=>header()+`<h2>Royal forge</h2>
 <div class="row"><span>Ore · ${f.ore}</span>${btn('Back to smith',()=>visit(1))}</div>
 <nav class="smith-tabs">${gear.map((g,n)=>btn(g,()=>smithy(n),n===i?'chosen':'')).join('')}</nav>
 ${msg?'<p class="note">'+msg+'</p>':''}
 <small>One ore per competition. Each competition uses one charge. Basic upgrades always work. Practice is free.</small>
 ${patterns[i].map((_,j)=>option(j,false)).join('')}
 <h2>Armour sets</h2><small>Worn across all five sports.</small>
 ${suits.map((_,j)=>option(j,true)).join('')}${btn('Back to village',village)}`)
}
function addTrophy(i,name,grand){
 const list=s.house.trophies
 const existing=list.find(t=>t.i===i&&t.name===name)
 if(existing)existing.count++
 else list.unshift({i,name,grand,count:1,first:s.hero.name})
}
function trophyRoom(index=0){
 const awards=s.house.trophies,t=awards[index]
 page({place:'trophies',prize:t},()=>header()+`<h2>Trophy room</h2>
 ${t?`<h3>${sports[t.i]} · ${escapeText(t.name)}</h3>
 <p class="player">First won by ${escapeText(t.first)} · ${t.count} victories</p>
 <div class="row">${btn('‹ Previous',()=>trophyRoom(index-1),'',!index)}
 <span>${index+1}/${awards.length}</span>${btn('Next ›',()=>trophyRoom(index+1),'',index+1===awards.length)}</div>`:
 '<p>Win a cup, knockout, invitational or season championship to bring home a trophy.</p>'}
 ${s.lastDraw?btn('Last knockout bracket',()=>bracket(s.lastDraw,()=>trophyRoom(index))):''}
 ${btn('Back home',()=>visit(4),'red')}`)
}
const childAge=child=>Math.floor((s.week-child.born)/12)
function familyTree(msg=''){
 const house=s.house
 page('estate',()=>header()+`<h2>My dynasty</h2>
 <h3 class="player">Generation ${house.ancestors.length+1} · ${escapeText(s.hero.name)}</h3>
 <p>Your heir inherits the family home, treasury, colours, trophies and equipment. They earn their own licences and crowns.</p>
 ${msg?'<p class="note">'+msg+'</p>':''}
 <div class="stack">${s.social.children.map((child,n)=>btn(escapeText(child.name)+' · Age '+childAge(child)+' · Coach ›',()=>coach(n))).join('')||
 '<small>After marriage, choose Grow your family on your spouse’s page to adopt a child.</small>'}
 ${btn('Trophy room',()=>trophyRoom())}${btn('Back home',()=>visit(4),'red')}</div>
 ${house.ancestors.slice().reverse().map(a=>'<p class="player">'+escapeText(a.name)+' · '+a.crowns+' crowns · '+a.fame+' fame</p>').join('')}`)
}
function coach(n){
 const child=s.social.children[n],ageNow=childAge(child)
 page('practice',()=>header()+`<h2 class="player">Coach ${escapeText(child.name)}</h2>
 <p>Age ${ageNow} · Joy ${child.joy}</p>
 <small>Lessons start at six. Earn a star to give your heir a skill point in that sport. Each lesson costs 10 energy and one week.</small>
 <div class="stack">${sports.map((name,i)=>{
  const level=child.skills?.[i]||0
  return btn(name+' · '+level+'/3',()=>lesson(n,i),'',ageNow<6||s.energy<10||level>=3)
 }).join('')}${s.energy<10?'Rest to recover energy.':''}${btn('Back',()=>familyTree())}</div>`)
}
function lesson(n,i){
 const child=s.social.children[n],level=child.skills?.[i]||0
 if(childAge(child)<6||level>=3||s.energy<10)return coach(n)
 const drill=course(i,1+level*3)
 page('practice',()=>header()+`<h2>${drill.name}</h2><p>${drill.task}</p>
 <h3>Pass · ${targets(drill.n)[0]} pts</h3>
 ${btn('Teach · 10 energy · 1 week',()=>play(i,false,drill.trial,null,{drill:{...drill,pupil:n}}),'red')}
 ${btn('Back',()=>coach(n))}`)
}
function gradeLesson(drill,score){
 const child=s.social.children[drill.pupil],passed=score>=targets(drill.n)[0]
 child.skills??=[0,0,0,0,0]
 if(passed)child.skills[drill.i]++
 child.joy=cap(child.joy+10)
 s.energy-=10
 if(!advance())familyTree(score+' pts · '+(passed?'Lesson passed! +1 '+sports[drill.i]:'Keep practising.'))
}
function inheritance(){
 if(!s.social.children.length)return
 return {hero:s.hero,parentAge:age(),home:s.home,gold:s.gold,forge:s.forge,bed:s.estate.bed,
  house:{...s.house,ancestors:[...s.house.ancestors,{name:s.hero.name,crowns:crowns(),fame:s.estate.fame}]},
  kit:s.stats.map(({item,mods,pattern})=>({item,mods,pattern})),
  heirs:s.social.children.map(c=>({name:c.name,ageAtRetirement:childAge(c),age:Math.max(16,childAge(c)),skills:c.skills||[0,0,0,0,0]}))}
}
function succession(){
 const legacy=JSON.parse(localStorage.hall||'[]')[0]?.legacy
 if(s||!legacy)return hall()
 page({place:'estate',home:legacy.home},()=>`<h2>Choose an heir</h2>
 <p>${homes[legacy.home]} · ${legacy.gold}g · Generation ${legacy.house.ancestors.length+1}</p>
 <p>Children under 16 grow up before their first season. Each heir starts unlicensed. Choose one to continue this line.</p>
 ${legacy.heirs.map((c,j)=>btn(escapeText(c.name)+' · Age '+c.age+'<br><small>'+c.skills.map((v,i)=>v?sports[i]+' +'+v:'').filter(Boolean).join(' · ')+'</small>',()=>inherit(j),'red')).join('')}
 ${btn('Back',hall)}`)
}
function inherit(j){
 const list=JSON.parse(localStorage.hall||'[]'),legacy=list[0]?.legacy
 if(s||!legacy?.heirs[j])return
 const child=legacy.heirs[j]
 s=freshCareer({...legacy.hero,name:child.name})
 s.gold=legacy.gold
 s.startAge=child.age
 s.house=legacy.house;s.forge=legacy.forge
 s.stats.forEach((a,i)=>Object.assign(a,legacy.kit[i],{skill:child.skills[i]}))
 initEstate()
 s.home=legacy.home
 s.estate.bed=legacy.bed
 initSocial()
 const {name,skin,coat,hair}=legacy.hero
 Object.assign(s.social.people[1],{name,skin,coat,hair,role:'Parent',offset:legacy.parentAge-child.ageAtRetirement})
 remember('legacy','A new generation','Inherited the '+homes[s.home].toLowerCase()+' from '+legacy.hero.name+'.')
 hub('A new generation takes the field.')
 delete list[0].legacy
 localStorage.hall=JSON.stringify(list)
}
