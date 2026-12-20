// Only the appearance options live in the save. Rebuild the kit from the
// selected discipline so changing the preview never changes career progress.
const venues=['Muddy Meadows','Market Green','Highcourt Keep','The Golden Lists']
const trims=['#ffc333','#fff2d2','#62f4dc','#25244b']
const metals=[0xa95328,0x7d92b1,0xb4edff,0xffbb28]
const kitNames=['Leather','Iron','Steel','Gilded']
const crests=['Cross','Sun','Diamond','Crown']
function outfit(i,hero=s.hero){
 return {...hero,age:age(),item:s.stats[i].item,pattern:working(s.stats[i]),armour:armour(),discipline:i}
}
function matchday(place,i,rival,rank=s.stats[i].rank,conditions=forecast()){
 const legend=rank>=2&&rival?.id===s.stats[i].league.holder
 const guest=rival&&{skin:rival.skin,hair:rival.hair,age:rival.age,coat:rival.coat===s.hero.coat?(rival.coat+1)%4:rival.coat,
  item:legend?3:rank,style:rival.id%4||0,crest:legend?3:rival.id%4||0,trim:legend?0:1,discipline:i}
 return {place,sport:i,rank,hero:outfit(i),guest,conditions}
}
function hairColour(hero){
 return hero.age>=51?'#f2e8d7':hero.age>=42?'#a19aa7':locks[hero.hair]
}
function wardrobe(back){
 const draft={style:0,beard:0,trim:0,crest:0,...s.hero}
 let sport=0
 const context=()=>({place:'wardrobe',hero:outfit(sport,draft)})
 const select=(key,title,options)=>`<label>${title}<select id="look-${key}">${options.map((v,j)=>
  '<option value="'+j+'" '+(j===draft[key]?'selected':'')+'>'+v+'</option>').join('')}</select></label>`
 page(context(),()=>`<h2>My champion</h2>
 <h3>${escapeText(draft.name)} · Age ${age()}</h3>
 <div class="fitting">
 ${select('style','Hairstyle',['Waves','Curls','Braid','Topknot'])}
 ${select('hair','Hair colour',['Chestnut','Gold','Auburn','Black'])}
 ${select('beard','Facial hair',['Clean shaven','Moustache','Full beard','Goatee'])}
 ${select('crest','Family crest',crests)}
 ${select('coat','House colour',['Scarlet','Azure','Forest','Plum'])}
 ${select('trim','Trim',['Gold','Ivory','Mint','Midnight'])}
 </div>
 ${select('kit','Show equipment',gear.map((g,i)=>kitNames[s.stats[i].item]+' · '+g+' '+s.stats[i].item+'/3'))}
 <small>Upgrade at the blacksmith or stables.${age()>=42?' Your hair has silvered with age.':''}</small>
 <div class="grid">${btn('Cancel',back)}${btn('Save look',()=>{s.hero=draft;save();back()},'red')}</div>
 <div id="hero"></div>`)
 function preview(){
  const hero=outfit(sport,draft)
  document.querySelector('#hero').innerHTML=heraldicPortrait(hero)
 }
 preview()
 for(const field of main.querySelectorAll('select'))field.onchange=()=>{
  const key=field.id.slice(5)
  if(key==='kit')sport=Number(field.value)
  else draft[key]=Number(field.value)
  preview()
  districts3D.show(document.getElementById('world'),context())
 }
}
// A matching small portrait is also available with hardware acceleration off.
function heraldicPortrait(h){
 const trim=trims[h.trim??0],hair=hairColour(h),skin=complexions[h.skin],coat=coats[h.coat]
 const symbol=['M-1-5H1V-1H5V1H1V5H-1V1H-5V-1H-1Z','M0-5 1-2 4-4 3-1 5 0 2 1 4 4 1 3 0 5 -1 3 -4 4 -3 1 -5 0 -3-1 -4-4 -1-2Z','M0-5 4 0 0 5 -4 0Z','M-5-3 -2 0 0-4 2 0 5-3 4 3 -4 3Z']
 const styles=['M10 27Q6 4 31 6T54 27L42 18Q32 25 19 19Z','M10 27Q0 15 15 12Q16 1 29 6Q42-2 46 10Q60 9 54 26Q43 17 34 22Q24 16 10 27','M10 34Q4 1 32 7Q59 3 54 32L40 16Q23 27 16 22L14 38Z','M10 29Q7 12 23 11C15-3 44-3 41 10Q55 12 54 30L42 19L32 21L22 19Z']
 return `<svg class="portrait custom-face" viewBox="0 0 64 64" aria-hidden="true">
 <circle cx="32" cy="32" r="30" fill="${coat}" stroke="${trim}" stroke-width="3"/>
 ${h.style===2?'<path fill="'+hair+'" d="M38 18Q60 21 53 42L57 55H44Z"/>':''}
 <ellipse cx="32" cy="31" rx="21" ry="20" fill="${skin}"/>
 <path fill="${hair}" d="${styles[h.style??0]}"/>
 <path stroke="#31182c" stroke-width="4" stroke-linecap="round" d="M24 29v3m16-3v3"/>
 <path fill="none" stroke="#702932" stroke-width="2" d="M28 40q4 4 8 0"/>
 ${h.beard?'<path fill="'+hair+'" d="'+['','M19 41Q32 30 45 41Q35 43 32 39Q28 43 19 41','M11 30Q18 41 32 37Q47 41 53 30Q52 52 32 54Q11 51 11 30','M26 44H38L32 53Z'][h.beard]+'"/>':''}
 <path transform="translate(32 57)" fill="${trim}" d="${symbol[h.crest??0]}"/></svg>`
}

// Build the stands behind the playable strip. Crowd sections share a joint,
// so a hundred spectators can react with just a few extra draw calls.
function leagueGround(k,rank,back,hero,centre=0){
 const {width,half,ground,root,actors,batch,model,box,tube,leaf,beam,disc,flag,barrel,tree,
  blazon,rail,cottage,tower,market,rand,choose,hues,gold,red,cream,blue,steel,navy,iron,wood,timber,stone}=k
 const {sin,cos,PI}=Math
 const royal=rank>=2,kings=rank===3
 const z=ground(back),house=coats[hero.coat],cloth=kings?0x8a114c:royal?blue:red
 const size=Math.min(1,(back-5)/33),r=Math.min(half*.6,23)
 if(rank===0){
  cottage(centre-r,back-12,1.36*size,.34,'inn',0xd46a27)
  for(const side of [-1,1]){
   const x=centre+side*r
   tree(x+side*6,back-9,1.72*size)
   tree(x+side*9,back-13,2*size)
   for(let j=0;j<3;j++){
    const bx=x+3*(j%2)
    box(root,0xf9ac29,bx,1+j*1.64,z-11,5,2.4,3,0,.12*j)
    for(const d of [-1,1])box(root,timber,bx+d*1.65,1+j*1.64,z-11,.23,2.53,3.14,0,.12*j)
   }
   barrel(root,x-3.71,z-4,1.43)
  }
  // Thatched mill and crossed sails.
  const mill=model(centre+r*.63,back-14,1.56*size)
  tube(mill,cream,0,4.6,0,3,9.2,1.94)
  tube(mill,red,0,10.63,0,2.67,3.4,0)
  for(let j=0;j<4;j++){
   const a=.55+j*PI/2
   box(mill,timber,-3*sin(a),8+3*cos(a),3,.24,7,.32,0,0,a)
   box(mill,0xffd77a,-4.8*sin(a),8+4.8*cos(a),3.13,1.52,3.64,.28,0,0,a)
  }
  for(let j=0;j<width/3;j++){
   const x=width*(rand()-.5),p=ground(back+2+rand()*44)
   leaf(root,0x945438,x,.035,p,1+rand()*3,.053,1+rand()*2)
   if(j%3===0)leaf(root,0xba9072,x,.087,p,1,.035,.82)
  }
 }else if(rank===1){
  for(const d of [-1,1]){
   cottage(centre+r*1.33*d,back-16,1.58*size,-d*.32,'home',d>0?red:blue)
   market(centre+r*d*.61,back-12,1.43*size)
  }
  for(let a=-half-1;a<half;a+=18){
   tube(root,timber,a,8*size,z-10,.18,16*size)
   for(let j=0;j<9;j++){
    const y=(14+.1*(j-4)**2)*size
    beam(root,timber,a+2*j,y,z-10,a+2*j+2,(14+.1*(j-3)**2)*size,z-10,.09)
    tube(root,hues[j%6],a+2*j+1,y-1,z-10,.015,2,.94,4)
   }
  }
 }else{
  const h=(kings?18:13)*size,edge=kings?gold:cream
  box(root,kings?0x5c4074:stone,0,h/2,z-20,width+5,h,4)
  for(const y of [h,h*.6])box(root,edge,0,y,z-20,width+6,.76,4.68)
  for(let x=-half;x<half+2;x+=4)box(root,edge,x,h+.9,z-20,2,2.1,4)
  for(let x=-half;x<half+5;x+=7){
   box(root,navy,x,h*.56,z-17.9,3.5,h*.67,.45)
   disc(root,navy,x,h*.89,z-17.9,1.75,.46)
  }
  for(const d of [-1,1]){
   tower(centre+r*d,back-9,1.72*size,kings?gold:blue)
   if(width>92)tower(centre+2.24*r*d,back-12,2*size,kings?red:blue)
   const a=centre+d*r*.5
   box(root,cloth,a,h*.72,z-16,4,h*.76,.24)
   box(root,edge,a,h*.43,z-15.8,4,.48,.2)
   blazon(root,a,h*.85,z-15.6,2,hero)
  }
  if(kings){
   // The King's viewing gallery, with a domed canopy and large crown.
   for(const d of [-1,1]){
    tube(root,gold,centre+d*6,h*.69,z-13,.56,h*1.38)
    box(root,red,centre+d*5,h*.9,z-13,1.96,h*.9,1.7)
   }
   tube(root,cloth,centre,h*1.36,z-13,8,5,2,12)
   tube(root,gold,centre,h*1.36-2.48,z-13,8.17,.64,8.17,12)
   blazon(root,centre,h*1.14,z-5.5,5,{trim:0,crest:3})
   fireworks(k,centre,r,back)
  }
 }
 const rows=[1,3,2,3][rank]
 const sections=Array.from({length:3},(_,j)=>batch(actors||root,0,0,0,(o,t,pose,time,cheer)=>{
  o.position.y=(.13+cheer*.93)*Math.abs(sin(time*5+j))
  o.position.x=rank===0?.43*sin(time*2+j):0
 }))
 for(let j=0;j<rows;j++){
  const base=rank?1.42+j*1.61:0,p=z-3.6-j*2.45
  if(rank)box(root,royal?iron:wood,0,base/2,p,width+4,base,2.67)
  for(let x=-half-1;x<half;x+=rank?2.34:3.32){
   if(!rank&&rand()<.28)continue
   const g=choose(sections),y=base+rand()*.56,c=choose(hues)
   tube(g,c,x,y+1,p,1,2,.62,7)
   leaf(g,choose([0xffc384,0xb16949,0x874538]),x,y+2.52,p,.86)
   leaf(g,choose([timber,navy,red,gold]),x,y+2.98,p-.24,.96,.72,.94)
   if(rand()<.35){
    beam(g,c,x+.52,y+1.41,p,x+1.23,y+2.8,p+.34,.23)
    if(!rank){
     tube(g,wood,x+1.23,y+3,p+.34,.42,1)
     leaf(g,cream,x+1.23,y+3.5,p+.34,.45,.29,.45)
    }
   }
  }
 }
 rail(-half-3,half+3,back,2.58,false)
 if(rank){
  box(root,cloth,0,1.28,z,width+4,2.56,.66)
  box(root,kings?gold:cream,0,2.57,z,width+4,.33,.85)
  for(let x=-half;x<half;x+=6){
   box(root,house,x,1.38,z+.41,3.11,2.46,.14)
   blazon(root,x,1.48,z+.54,1.42,hero)
  }
 }
 for(const d of [-1,1]){
  const x=centre+d*r*1.31
  flag(root,x,0,z,house,3)
  if(royal){
   const c=kings?gold:steel
   tube(root,iron,x,1.82,z+1,1.26,3.68,.95)
   leaf(root,c,x,4.43,z+1,1.48,1.59,1.42)
   box(root,navy,x,4.25,z+2.3,1.85,.39,.38)
   leaf(root,cloth,x,6.33,z+1,.5,1.19,.65)
   tube(root,timber,x+d*1.75,4,z+1,.16,8)
   tube(root,c,x+d*1.75,8.4,z+1,.62,1.9,.01)
   k.shield(root,x,2.24,z+2,house,1.3,hero)
  }
 }
}
function fireworks(k,x,r,back){
 const {batch,actors,root,box,gold,cream,ground}=k
 for(let j=0;j<3;j++){
  const row=Math.max(9,back-23)+j%2*4
  const burst=batch(actors||root,x+(j-1)*r,12,ground(row+10),(o,t,pose,time)=>{
   const u=(time*.48+j*.35)%1
   o.scale.setScalar(.12+Math.sqrt(u))
   o.position.y=16-u*u*8
   o.visible=u<.81
  })
  for(let n=0;n<16;n++){
   const a=n*Math.PI/8,radius=5+n%2*2
   box(burst,n%2?cream:[gold,0xff7ee0,0x8affee][j],Math.cos(a)*radius,Math.sin(a)*radius,0,1.32,.31,.28,0,0,a)
  }
 }
}

function introductions(i,rival,name){
 return `<div class="lineup"><small>${name?name+' · ':''}${venues[s.stats[i].rank]}</small>
 <div><span>${escapeText(s.hero.name)}</span><b>vs</b><span>${escapeText(rival.name)}</span></div></div>`
}

// Present the actual equipment, using the same materials as the playable models.
function paradeKit(k,g,id){
 const {batch,beam,box,tube,disc,sword,shield,cream,gold,timber}=k
 const metal=kitTints[id.pattern]??metals[id.item],coat=coats[id.coat],trim=trims[id.trim??0]
 const prop=batch(g,-1.21,1.3,.76)
 prop.rotation.z=.17
 shield(g,1.1,1.21,1,coat,.91,id)
 switch(id.discipline){
 case 0:
  for(let j=0;j<8;j++){
   const a=-1.48+j*.37,b=a+.37
   beam(prop,metal,-Math.cos(a)*.55,Math.sin(a)*1.69,0,-Math.cos(b)*.55,Math.sin(b)*1.69,0,.103)
  }
  box(prop,cream,0,0,0,.037,3.4,.04)
  break
 case 1:
  tube(prop,metal,0,1.53,0,.15,5.65,.072)
  for(let j=0;j<6;j++)tube(prop,j%2?coat:trim,0,.7+j*.43,0,.16,.42)
  tube(prop,gold,0,4.43,0,.22,.93,.01)
  tube(prop,metal,0,.2,0,.46,.61,.17)
  break
 case 2:
  sword(prop,0,-.33,0,1.05,metal)
  break
 case 3:
  tube(prop,timber,0,.56,0,.128,3.55)
  box(prop,metal,0,1.89,0,1.42,.55,.35)
  box(prop,metal,-.68,1.89,0,.46,1.19,.4)
  box(prop,cream,-.93,1.89,0,.1,1.23,.41)
  disc(prop,trim,0,1.89,.18,.14)
  break
 case 4:
  box(prop,coat,0,0,0,1.28,1.6,.7)
  tube(prop,timber,0,.81,0,.49,1.61,.49,10,0,0,Math.PI/2)
  box(prop,metal,0,.14,.37,1,.84,.14)
  k.blazon(prop,0,.14,.47,.53,id)
 }
}
function presentation(k,context,cup,x,y,size,wide){
 const {hero,guest,rank,outcome,place}=context
 const {model,person,batch,tube,box,shield,gold,navy,cream,timber,tree,cottage}=k
 const wardrobe=place==='wardrobe',won=outcome==='Victory!',tie=outcome==='Draw'
 const radius=wardrobe?size*3.32:Math.min(size*2.58,k.width*(wide?.066:.107))
 if(rank===3)k.sun.intensity=2.15
 if(wardrobe){
  cottage(x-7*size,y-8*size,size*1.24,.24,'forge',navy)
  for(const d of [-1,1]){
   const post=model(x+d*8*size,y-4*size,size)
   tree(x+d*12*size,y-6*size,1.68*size)
   tube(post,timber,0,5,0,.19,10)
   box(post,gold,0,10,0,4.7,.26,.33)
   box(post,coats[hero.coat],0,7,0,4.2,6,.29)
   box(post,trims[hero.trim],0,4.22,.1,4.22,.42,.25)
   shield(post,0,7,.23,coats[hero.coat],1.68,hero)
  }
 }else{
  const back=wide?y-5*size:y-7*size
  leagueGround(k,rank,back,hero,x)
  arenaClimate(k,context.conditions,back)
 }
 for(const [n,id] of (guest?[hero,guest]:[hero]).entries()){
  const side=guest?n?1:-1:0
  const winner=outcome&&!tie&&(n===0)===won
  const cx=x+side*radius*2.12,stage=model(cx,y,radius)
  if(k.actors)k.foreground(stage,1.63*radius,1.58*radius)
  const height=winner?.98:outcome?.37:.2
  tube(stage,navy,0,height/2,0,1.54,height,1.48,18)
  tube(stage,winner?gold:cream,0,height,0,1.51,.12,1.51,18)
  tube(stage,coats[id.coat],0,height+.061,0,1.41,.05,1.41,18)
  const actor=batch(stage,0,height+.08,0,(o,t)=>{
   const enter=outcome||wardrobe?0:Math.max(0,1-t/.88)
   o.position.x=side*3.5*enter**2
   o.position.z=-enter*2.47
   o.position.y=height+.08+.25*enter*Math.abs(Math.sin(t*14))+(winner?.21*Math.abs(Math.sin(t*5)):0)
   o.rotation.y=wardrobe?-.19+.42*Math.sin(t*1.18):-side*(.31+enter*.43)+.08*Math.sin(t*2+n)
   o.rotation.x=outcome&&!winner&&!tie?.21:0
  })
  if(winner&&!n)actor.scale.x=-1
  const {torso}=person(actor,coats[id.coat],winner?'salute':'portrait',n,id)
  if(!outcome){
   const gear=batch(actor)
   if(n)gear.scale.x=-1
   paradeKit(k,gear,id)
  }
  if(winner){
   const prize=batch(torso,1.63,1.11,.47,(o,t)=>{
    const lift=Math.min(1,t*1.48)
    o.position.y=1.12+lift*1.18+.09*Math.sin(5*t)
    o.rotation.y=.19*Math.sin(t*2)
   })
   prize.scale.setScalar(.237)
   cup(prize)
  }
 }
}

// Short original lute phrases and crowd swells, scheduled on the game's
// audio clock. One output for the whole cue lets mute silence it immediately.
let procession
function stopProcession(){
 procession?.disconnect()
 procession=null
}
function matchMusic(cue,rank){
 if(muted||!audio)return
 stopProcession()
 const bus=procession=audio.createGain(),now=audio.currentTime
 bus.connect(audio.destination)
 function note(hz,start,length,volume,type){
  const v=audio.createGain(),wave=audio.createOscillator(),at=now+start
  wave.type=type
  wave.frequency.value=hz
  v.gain.setValueAtTime(.0001,at)
  v.gain.exponentialRampToValueAtTime(volume,at+.018)
  v.gain.exponentialRampToValueAtTime(.0001,at+length)
  wave.connect(v).connect(bus)
  wave.start(at)
  wave.stop(at+length)
 }
 if(cue!=='crowd'){
  const win=cue==='win'
  const tune=win?[392,494,587,784,740,587,784]:[294,440,392,349,330,294,440,494]
  tune.forEach((hz,j)=>{
   const at=j*(win?.155:.19)
   note(hz,at,.64,.055,'triangle')
   note(hz*2,at,.24,.009,'sine')
   if(j%3===0){
    note(win?196:147,at,.86,.061,'triangle')
    note(78,at,.25,.082,'sine')
   }
  })
 }
 if(cue==='entry')return
 const duration=cue==='win'?1.9:1
 const roar=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate)
 const data=roar.getChannelData(0)
 for(let n=0;n<data.length;n++)data[n]=Math.random()*2-1
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain()
 source.buffer=roar
 filter.type='bandpass'
 filter.frequency.setValueAtTime(470,now)
 filter.frequency.linearRampToValueAtTime(910,now+.24)
 filter.frequency.linearRampToValueAtTime(580,now+duration)
 volume.gain.setValueAtTime(0,now)
 volume.gain.linearRampToValueAtTime(.074+.038*rank,now+.18)
 volume.gain.linearRampToValueAtTime(0,now+duration)
 source.connect(filter).connect(volume).connect(bus)
 source.start()
 for(let i=0;i<=rank;i++)note(570+i*61,i*.09,.51,.007,'sine')
}
