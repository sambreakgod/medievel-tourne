const titles=['Peasant','Freeman','Squire','Knight','Baron','Earl','Duke']
const thresholds=[0,10,25,50,85,130,190]
const prices=[60,90,130,180,250]
const upkeep=[0,1,2,3,5,7]
const sponsors=[
 {name:'Turnip Guild',fame:0,fee:10,pay:6,target:1},
 {name:'Foxbridge Forge',fame:20,fee:25,pay:9,target:2},
 {name:'Royal Mint',fame:60,fee:50,pay:14,target:3}
]
function initEstate(){
 if(s.estate)return
 s.home=[0,1,3,5][s.home]
 s.estate={fame:s.stats.reduce((n,a)=>n+a.rank*5+(a.won?12:0),0),
  bed:false,staff:false,horses:[],mounts:{},contract:s.deal?{id:0,legacy:true}:null,
  banned:{},ledger:[],notice:''}
 delete s.deal
}
const standing=()=>thresholds.filter(n=>s.estate.fame>=n).length-1
const socialTitle=()=>crowns()===5?'Grand Champion':titles[standing()]
const expenses=()=>householdCost()+upkeep[s.home]+(s.estate.staff?3:0)
const payment=()=>s.estate.contract?sponsors[s.estate.contract.id].pay:0
const recovery=()=>30+s.home*10+(s.estate.bed?10:0)
function endContract(success){
 const e=s.estate,c=e.contract
 if(!success)e.banned[c.id]=s.week+6
 e.notice+=(e.notice?' ':'')+sponsors[c.id].name+(success?' offers a renewal.':' has withdrawn for six weeks.')
 e.contract=null
}
function settleWeek(match){
 const e=s.estate,c=e.contract,income=payment(),cost=expenses()
 const used=match&&mount(match.i)
 e.notice=''
 s.gold+=income
 const paid=Math.min(cost,s.gold)
 s.gold-=paid
 if(paid<cost){
  e.staff=false
  s.joy=cap(s.joy-8)
  e.notice='Short on upkeep. Staff leave and joy falls by 8.'
 }
 e.ledger.unshift({week:s.week,income,paid})
 e.ledger.length=Math.min(6,e.ledger.length)
 if(c&&!c.legacy){
  if(match?.entry.win)c.wins++
  if(--c.left===0)endContract(c.wins>=sponsors[c.id].target)
 }
 for(const h of e.horses){
  if(h.retired)continue
  if(h.injury)h.injury--
  if(s.week-h.bought>=144){h.retired=true;e.notice+=' '+h.name+' retired to pasture.'}
 }
 if(used&&!used.retired){
   const h=used
   if(!match.entry.win&&roll(h.fed?12:4)===0){
    h.injury=2
    e.notice+=' '+h.name+' needs two weeks of rest.'
   }
   h.loyalty=cap(horseTraits(h,e.horses.indexOf(h)).loyalty+(match.entry.win?4:1))
   h.fed=false
 }
}
function estate(msg=''){
 const e=s.estate,next=standing()+1
 page('estate',()=>districtHeader(5)+`<div class="row">${portrait(s.hero)}<h2>Fame &amp; fortune</h2></div>
 <h3>${socialTitle()} · ${reputation()}</h3>
 <small>Your last five replies shape your reputation. Ties favour the latest reply.</small>
 ${btn(invitationStatus(),invitations,'red')}
 <div class="note">Fame · ${e.fame}
 ${crowns()===5?'':next<titles.length?`<meter max="${thresholds[next]}" value="${e.fame}"></meter><small>${titles[next]} at ${thresholds[next]}</small>`:' · Earn five crowns to become Grand Champion'}</div>
 <p>Wins earn 5 fame in Opens, 8 in trials, 10 in cups and 12 in finals. Win all five crowns to become Grand Champion.</p>
 <div class="steps">${titles.map((t,j)=>'<small class="'+(j<=standing()?'earned':'')+'">'+t+' · '+thresholds[j]+'</small>').join('')}</div>
 <h3>${homes[s.home]} · Weekly accounts</h3>
 <small>Family share · ${householdCost()}g per week</small>
 <p>Sponsor +${payment()}g · Upkeep −${expenses()}g</p>
 ${e.contract?'<p>'+sponsors[e.contract.id].name+' · '+(e.contract.legacy?'Lifetime':e.contract.wins+'/'+sponsors[e.contract.id].target+' wins · '+e.contract.left+' weeks left')+'</p>':''}
 ${msg?'<p class="note">'+msg+'</p>':''}
 <div class="stack">${btn('Sponsor offers',()=>contracts(),'red')}
 ${btn('Public appearance · 15 energy · 1 week',()=>{
  if(s.energy<15)return estate('Rest before facing the crowd.')
  s.energy-=15;e.fame+=3
  if(!advance())estate('The crowd cheered. A goose heckled. +3 fame.')
 })}
 ${btn('Back to district',()=>hub())}</div>
 <hr><h3>Recent weekly payments</h3>
 ${e.ledger.map(row=>`<div class="row fixture"><span>${dateLine(row.week-1)}</span><span>+${row.income}g / −${row.paid}g</span></div>`).join('')||'No payments yet.'}`)
}
function sign(id){
 const e=s.estate,p=sponsors[id]
 if(e.contract||e.fame<p.fame||s.friends<2||e.banned[id]>s.week)return
 e.contract={id,left:12,wins:0}
 e.fame+=2;s.gold+=p.fee;e.notice=''
 save()
}
function contracts(){
 const e=s.estate,c=e.contract
 page('guild',()=>header()+`<h2>Sponsors</h2><p>${s.friends} friends · ${e.fame} fame</p>
 <p>Make two friends to sign. A deal lasts 12 weeks. Earn 2 fame on signing. Hit your target to sign again immediately. Miss it and that sponsor takes six weeks off.</p>
 ${sponsors.map((p,id)=>{
  const lock=e.banned[id]-s.week
  const reason=lock>0?'Returns in '+lock+' weeks':s.friends<2?'Needs two friends':e.fame<p.fame?'Needs '+p.fame+' fame':c?'One contract at a time':''
  return `<hr><h3>${p.name}</h3>`+(c?.id===id?
   `<p>Active · +${p.pay}g weekly · ${c.legacy?'Lifetime':c.wins+'/'+p.target+' wins · '+c.left+' weeks left'}</p>`+
   btn('End contract',()=>page('guild',()=>`<h2>Leave ${p.name}?</h2><p>Six weeks before they return. Lifetime terms cannot be recovered.</p><div class="stack">${btn('Confirm departure',()=>{endContract(false);save();contracts()})}${btn('Stay',contracts)}</div>`)):
   `<p>${p.fee}g on signing · +${p.pay}g weekly · ${p.target} win(s)</p>`+(reason?'<small>'+reason+'</small>':btn('Sign with '+p.name,()=>{sign(id);contracts()},'red')))
 }).join('')}<hr>${btn('Back',()=>estate())}`)
}
function property(back){
 const e=s.estate,cost=prices[s.home]
 function buy(price,apply){
  if(s.gold<price)return back('Save a little more gold.')
  s.gold-=price;apply();save();back()
 }
 return `<p>Rest restores ${recovery()} health. Upkeep ${expenses()}g a week. Miss a payment and lose 8 joy and any staff.</p>`+
 (cost?btn('Buy '+homes[s.home+1]+' · '+cost+'g<br><small>Base upkeep '+upkeep[s.home+1]+'g/week · +10 recovery · +1 weekly joy</small>',()=>buy(cost,()=>s.home++)):'')+
 (e.bed?'<small>Feather bed · +10 recovery</small>':btn('Feather bed · 35g · +10 recovery',()=>buy(35,()=>e.bed=true)))+
 btn(e.staff?'Dismiss steward':'Hire steward · 3g/week · +3 weekly joy',()=>{e.staff=!e.staff;save();back()})
}

const breeds=[
 {name:'Courser',color:'#b16337',price:45,stats:[4,2,3,1]},
 {name:'Destrier',color:'#534557',price:60,stats:[2,3,1,5]},
 {name:'Palfrey',color:'#ead7b1',price:85,stats:[3,4,4,3]}
]
const abilities=['Speed','Stamina','Jump','Temper']
function mount(i){
 const h=s.estate.horses[s.estate.mounts[i]]
 return readyHorse(h)?h:null
}
function horseStats(i){
 const h=mount(i)
 return h?h.stats.map((n,j)=>n+Number(h.fed)+horseBonus(h,j)):[0,0,0,0]
}
function horseCard(type,stats){
 const breed=breeds[type]
 return `<div class="row">
 <span>${breed.name}<br><small>${abilities.map((v,j)=>v+' '+stats[j]).join(' · ')}</small></span></div>`
}
function stable(msg=''){
 const e=s.estate
 page('stable',()=>header()+`<div class="feature">${tile(9)}<h2>My horses</h2></div><p>A free loan horse covers empty slots, injuries and retirement. Owned horses retire after 12 seasons.</p>
 ${msg?'<p class="note">'+msg+'</p>':''}
 <div class="stack">${btn('Horse market',()=>market(),'red')}${btn('Horse auction',auction)}${btn('Back to stables',()=>visit(3))}
 ${e.horses.map((h,id)=>btn(escapeText(h.name)+' · '+horseLabel(h)+'<br><small>'+[1,4].filter(i=>mount(i)===h).map(i=>sports[i]).join(' · ')+'</small>',()=>horseDetail(id))).join('')}</div>`)
}
function market(msg=''){
 page('market',()=>header()+`<div class="feature">${tile(9)}<h2>Horse market</h2></div><label>Name your horse<input id="horseName" maxlength="18" placeholder="Buttercup"></label>
 ${msg?'<p>'+msg+'</p>':''}
 ${breeds.map((b,type)=>'<hr>'+horseCard(type,b.stats)+btn('Buy '+b.name+' · '+b.price+'g',()=>{
  if(s.gold<b.price)return market('Not enough gold.')
  const name=document.querySelector('#horseName').value.trim()||'Buttercup'
  const id=addHorse(type,name,[...b.stats])
  s.gold-=b.price;save();horseDetail(id)
 })).join('')}<hr>${btn('Back',()=>stable())}`)
}
function horseDetail(id,msg=''){
 const e=s.estate,h=e.horses[id]
 const back=text=>horseDetail(id,text)
 const {nature,loyalty}=horseTraits(h,id)
 page({place:"stable",mount:h.type},()=>header()+`<h2 class="player">${escapeText(h.name)}</h2>${horseCard(h.type,h.stats)}
 <h3>${tempers[nature]} · Loyalty ${loyalty}/100</h3>
 <small>60 loyalty · +1 ${abilities[[3,0,2][nature]]}. 90 loyalty · +1 stamina.</small>
 ${h.parents?'<p class="player">'+h.parents.map(j=>escapeText(e.horses[j].name)).join(' × ')+'</p>':''}
 <p>${h.ready>s.week?horseLabel(h):h.retired?'Retired to pasture':h.injury?'Recovery · '+h.injury+' weeks':144+h.bought-s.week+' weeks until retirement'}</p>
 ${msg?'<p class="note">'+msg+'</p>':''}
 <div class="stack">${btn('Back to horses',()=>stable())}
 ${!readyHorse(h)?'':`
 ${[4,1].map(i=>btn((mount(i)===h?'Release from ':'Assign to ')+sports[i],()=>{
  if(mount(i)===h)delete e.mounts[i];else e.mounts[i]=id
  save();back()
 })).join('')}
 ${h.fed?'<small>Fed · +1 to all stats for the next event</small>':btn('Feed · 5g · +1 all stats next event',()=>{
  if(s.gold<5)return back('Not enough gold.')
  s.gold-=5;h.fed=true;save();back()
 })}
 <div class="grid">${btn('Groom',()=>horseCare(id),'',h.brush===s.week)}${btn('Mix supper',()=>horseCare(id,true),'',h.fed||h.meal===s.week)}</div>
 ${btn('Breed horses',()=>breedHorses(id))}
 <small>Speed, stamina and jump aid racing. Temper steadies a lance. Training costs 10 energy and one week.</small>
 <div class="grid">${abilities.map((v,j)=>btn(v+' '+h.stats[j]+'/5',()=>horseLesson(id,j),'',h.stats[j]>=5)).join('')}</div>`}</div>`)
}
