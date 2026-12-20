const tempers=['Calm','Fiery','Playful']
const readyHorse=h=>h&&!h.retired&&!h.injury&&!h.sold&&!(h.ready>s.week)
function horseTraits(h,id){
 return {nature:h.nature??(id+h.type)%3,loyalty:h.loyalty??20}
}
function addHorse(type,name,stats,extra={}){
 return s.estate.horses.push({type,name,stats,bought:s.week,fed:false,injury:0,nature:roll(3),loyalty:20,...extra})-1
}
function horseLabel(h){
 return h.retired?'Retired':h.ready>s.week?'Foal · '+(h.ready-s.week)+' wk':h.injury?'Injured':breeds[h.type].name
}
function horseBonus(h,j){
 const {nature,loyalty}=horseTraits(h,s.estate.horses.indexOf(h))
 return Number(loyalty>=60&&j===[3,0,2][nature])+Number(loyalty>=90&&j===1)
}
// One care exercise of each kind per horse per week. A missed step
// changes the sequence, without spending energy or advancing the season.
function horseCare(id,food=false){
 const h=s.estate.horses[id],key=food?'meal':'brush'
 if(!readyHorse(h)||h[key]===s.week||food&&h.fed)return horseDetail(id)
 const names=food?['Apple','Oats','Carrot']:['Mane','Coat','Tail']
 const pattern=Array.from({length:food?5:6},()=>roll(3))
 let step=0
 function press(n){
  if(n!==pattern[step])return horseCare(id,food)
  if(++step<pattern.length)return show()
  if(h[key]===s.week)return
  h[key]=s.week
  if(food)h.fed=true
  h.loyalty=cap(horseTraits(h,id).loyalty+(food?8:12))
  save()
  horseDetail(id,food?'Perfect mix! Fed · +8 loyalty.':'A mirror finish! +12 loyalty.')
 }
 function show(){
  page({place:'stable',mount:h.type},()=>header()+`
  <h2 class="player">${escapeText(h.name)} · ${food?'Supper':'Grooming'}</h2>
  <p>${food?'Mix the feed':'Brush each spot'} in order. A mistake starts a new sequence.</p>
  <div class="care-track">${pattern.map((n,j)=>'<span class="'+(j<step?'earned':j===step?'current':'')+'">'+(j<step?'✓':names[n])+'</span>').join('')}</div>
  <h3>${step}/${pattern.length}</h3>
  <div class="responses">${names.map((label,n)=>btn(label,()=>press(n))).join('')}</div>
  ${btn('Back to horse',()=>horseDetail(id))}`)
 }
 show()
}
function breedHorses(id){
 const horses=s.estate.horses,parent=horses[id]
 if(!readyHorse(parent))return stable()
 const kin=n=>[n,...(horses[n].line||[])]
 const mates=horses.map((h,j)=>j).filter(j=>readyHorse(horses[j])&&!kin(id).some(n=>kin(j).includes(n)))
 function pair(j){
  if(!mates.includes(j)||s.gold<45)return
  const mate=horses[j]
  const name=document.querySelector('#foal').value.trim()||'Chestnut'
  const stats=parent.stats.map((x,k)=>Math.min(5,Math.max(1,Math.round((x+mate.stats[k])/2)+roll(3)-1)))
  s.gold-=45
  const foal=addHorse(roll(2)?parent.type:mate.type,name,stats,{
   line:[...new Set([...kin(id),...kin(j)])],parents:[id,j],ready:s.week+5,nature:roll(2)?horseTraits(parent,id).nature:horseTraits(mate,j).nature
  })
  remember(null,'A new foal',name+' joined the stables.')
  if(!advance())horseDetail(foal)
 }
 page({place:'stable',mount:parent.type},()=>header()+`
 <h2>Breed ${escapeText(parent.name)}</h2>
 <p>Choose an unrelated mount. The foal inherits a parent’s temperament and the average of each ability, with up to one point of variation.</p>
 <small>45g · One week · Four more weeks to grow</small>
 <label>Foal name<input id="foal" placeholder="Chestnut" maxlength="18"></label>
 ${mates.map(j=>btn(escapeText(horses[j].name)+' · Breed for 45g',()=>pair(j),'red',s.gold<45)).join('')||'<p>No eligible mates. Buy another mount at the market.</p>'}
 ${btn('Back to horse',()=>horseDetail(id))}`)
}
function auction(){
 const e=s.estate
 if(e.auction?.week!==s.week){
  const type=roll(3),name=['Cinnamon','Moonbeam','Thunder','Sir Oats'][roll(4)]
  const stats=breeds[type].stats.map(n=>Math.min(5,n+roll(2)))
  const price=breeds[type].price
  e.auction={week:s.week,type,name,stats,bid:price-20,limit:price-10+roll(9)*5}
  save()
 }
 const lot=e.auction
 function bid(){
  const price=lot.bid+5
  if(lot.closed||price>s.gold||lot.week!==s.week)return
  if(price<=lot.limit){
   lot.bid=price+5
   lot.counter=true
   save();return auction()
  }
  lot.closed=true
  s.gold-=price
  const id=addHorse(lot.type,lot.name,lot.stats)
  save()
  horseDetail(id,'Sold to you for '+price+'g!')
 }
 page({place:'stable',mount:lot.type},()=>header()+`<h2>Horse auction</h2>
 ${lot.closed?'<p>Sold! Come back next week.</p>':`<h3>${lot.name}</h3>${horseCard(lot.type,lot.stats)}
 <p>${lot.counter?'The miller has outbid you!':'The miller opens the bidding.'} · ${lot.bid}g</p>
 <small>Each bid raises the price by 5g. Only a winning bid spends gold. One horse goes under the hammer each week.</small>
 ${btn('Bid '+(lot.bid+5)+'g',bid,'red',lot.bid+5>s.gold)}`}
 ${btn('Back to horses',()=>stable())}`)
}
