// The shared landscape continues behind the play surface and menu destinations.
// Positions along the depth axis are expressed as percentages of viewport height.
function countryside(k,{horizon=26,grass=0x85c744,night=false}={}){
 const {half,root,scene,sun,box,tube,ball,ground,depth,rand,tree,bush,batch}=k
 if(night){
  scene.children[0].color.set(0xa1a2ff)
  scene.children[0].groundColor.set(0xd77f96)
  sun.color.set(0xffc58c)
  sun.intensity=1.55
 }
 box(root,grass,0,-1,ground((horizon+120)/2),2*half+50,2,(120-horizon)*depth)
 for(let x=-half-12;x<half+14;x+=12){
  const z=ground(horizon)-5,h=6+rand()*9
  tube(root,night?0x463b77:0x7598d6,x,h/2,z-6,13,h,0,8)
  tube(root,night?0xc8baff:0xfffcf9,x,h*.88,z-6,3.2,h*.25,0,8)
  ball(root,night?0x393369:0x45b3a1,x,-1,z,14,6+rand()*5,5)
 }
 for(let x=-half;x<half+10;x+=18+rand()*13){
  const cloud=batch(root,x,9+rand()*7,ground(horizon)-7,(o,t)=>o.position.x=x+3*Math.sin(.14*t+x))
  for(let j=-1;j<=1;j++)ball(cloud,night?0x6a5491:0xfffaf7,j*2,1-j*j,0,3,2.2-j*j,2)
 }
 for(let x=-half-4;x<half+4;x+=2.5+rand()*3)tree(x,horizon+rand()*4,.5+rand()*.8,true)
 for(let x=-half-4;x<half+4;x+=4+rand()*3)bush(x,horizon+5+rand()*2,1+rand()*2)
}

function careerScene(k,context){
 const {place,hero,roll,mount,home,choices,rank}=context
 const {width:w,half,depth,ground,root,model,batch,rand,choose,box,tube,disc,beam,ball,leaf,
  flag,tree,bush,tower,cottage,market,rail,barrel,shield,person,sword,horse,target,
  red,blue,navy,gold,cream,timber,wood,dark,stone,iron,steel,green,teal,violet,orange,hues}=k
 const {sin,cos,PI}=Math
 const title=place==='title',wide=w>=108
 const festival=!!choices
 const night=context.conditions?.night||['inn','ale','alley','dice','pit','brawl','memories','press','forge'].includes(place)
 const sport=place.startsWith('sport')?Number(place.at(-1)):-1
 const outdoor=title||festival||wide
 const horizon=rank!=null?(wide?31:12):outdoor?29:21
 const x=title?0:wide?w*.227:0,y=title?72:wide?72:37
 const size=title?Math.min(w/36,2.85):wide?Math.min(3.65,w/41):Math.min(1.57,w/30)
 countryside(k,{horizon,night,grass:[0xbe8246,0x86bc41,0xc9b599,0xb66779][rank]??(night?0x886080:0x83ce49)})
 if(place==='wardrobe'||rank!=null)return presentation(k,context,cup,x,y,size,wide)
 function clearing(cx,row,r,d,color=0xf5c16e){
  const m=model(cx,row)
  m.scale.set(r,1,d*depth)
  tube(m,color,0,.025,0,1,.045,1,32)
 }
 function banner(cx,row,scale,c){
  const m=model(cx,row,scale)
  tube(m,timber,0,5,0,.18,10)
  box(m,gold,0,9.7,0,4.45,.2,.22)
  box(m,c,0,7,.04,3.8,5.32,.25)
  box(m,gold,0,4.4,.09,3.81,.3,.31)
  shield(m,0,7,.21,c,1.42)
  ball(m,gold,0,10.22,0,.4)
 }
 function keep(cx,row,r){
  box(root,stone,cx,4.1*r,ground(row),17*r,8.2*r,3*r)
  tower(cx,row-2,1.31*r,blue)
  for(const d of [-1,1]){
   tower(cx+8*d*r,row,r,blue)
   tower(cx+4.45*d*r,row-1,r*1.1,null)
  }
  for(let i=-3;i<=3;i++)box(root,cream,cx+i*r*1.67,r*8.6,ground(row),r,r*1.32,r*3)
  disc(root,timber,cx,4*r,ground(row)+1.6*r,2.2*r)
  box(root,timber,cx,2*r,ground(row)+1.6*r,4.4*r,4*r,.28)
  for(let i=-2;i<=2;i++)box(root,wood,cx+i*.84*r,2.28*r,ground(row)+1.79*r,.11,4.55*r,.13)
 }
 function cup(g){
  tube(g,navy,0,.58,0,2.8,1.16)
  tube(g,gold,0,1.31,0,2.25,.42)
  tube(g,gold,0,2.29,0,1.46,1.6,.58)
  ball(g,gold,0,4.28,0,2.31,1.81,2.31)
  tube(g,gold,0,5.44,0,2.16,1.93,2.79)
  tube(g,0xffea72,0,6.38,0,2.93,.43)
  tube(g,0xcd6620,0,6.6,0,2.5,.14)
  for(const d of [-1,1]){
   disc(g,gold,d*2.68,5.18,0,1.37,.5)
   disc(g,0xc86929,d*2.68,5.18,.21,.93,.21)
  }
  box(g,red,0,4.93,2.39,1.28,1.28,.35,0,0,.78)
 }
 function athlete(i,cx,row,r){
  const g=model(cx,row,r,-.37)
  if(i===0){
   target(cx+2.35*r,row-1,r*.94,-.22)
   const a=batch(g,-1,0,.45)
   a.rotation.y=1.15
   person(a,green,'bow')
  }else if(i===1||i===4){
   g.rotation.y=i===1?.93:-.95
   horse(g,i===1?red:blue,i===1?0xf4cc8b:0x97441e)
   const rider=batch(g,0,2.61,0)
   rider.scale.setScalar(.86)
   person(rider,i===1?red:blue,'ride')
   if(i===1)flag(g,-1,3,-1,red,1.93)
  }else if(i===2){
   person(g,blue,'sword')
  }else{
   barrel(g,.56,0,1.45)
   const axe=batch(g,.5,2.45,0,(o,t)=>o.rotation.z=.52+.045*sin(t*2))
   tube(axe,timber,0,1.9,0,.2,4.6)
   box(axe,iron,0,3.59,0,1.7,.96,.72)
   box(axe,steel,.93,3.59,0,.68,2,.72)
   box(axe,cream,1.32,3.59,0,.13,1.91,.74)
   disc(axe,gold,0,3.64,.36,.24)
  }
 }
 // Each sports choice occupies a physical spot on the field.
 if(festival){
  const royal=place==='monthly'
  if(place==='alley'||place==='friends'){
   const street=place==='alley',r=Math.min(w/42,2.19)
   for(const d of [-1,1]){
    cottage(w*.33*d,31,r,-d*.35,street?'inn':'home',street?navy:orange)
    for(const y of [52,72,93])tree(half*d,y,r*1.26)
   }
   if(street)keep(0,33,r*.65)
   else market(0,29,r*.83)
   clearing(0,74,half*.93,50,street?0x985855:0xf5c16e)
   for(const [i,[u,v]] of placeSpots(place,wide).entries()){
    const x=(u/100-.5)*w
    if(street){
     const g=model(x,v,r*(wide?1.55:1.04))
     if(i===0)dice(g,[5,3])
     if(i===1)flock(g)
     if(i===2)for(const d of [-1,1]){
      const knight=batch(g,4*d)
      knight.scale.setScalar(2.1)
      knight.rotation.y=-d*.98
      person(knight,d>0?blue:red,'sword',d*1.6)
     }
    }else{
     const id=s.social.people[i]
     const g=model(x,v,r*2.11,0,(o,t)=>o.rotation.y=-x/w+.18*sin(t+i))
     person(g,coats[id.coat],'portrait',i,id)
    }
   }
   for(const d of [-1,1])for(let i=0;i<6;i++)bush(d*(half-rand()*w*.12),39+i*11,r*1.36)
   return
  }
  if(royal)keep(0,32,1.16)
  else if(place==='leagues'){
   for(const d of [-1,1])tower(d*w*.28,32,1.24,blue)
   const prize=model(0,31,1.55,0,(o,t)=>o.rotation.y=.23*sin(1.7*t))
   cup(prize)
  }else{
   if(place==='rivals'){
    for(let j=-1;j<=1;j++){
     const g=model(j*w*.18,31,1.68,-j*.4)
     person(g,[orange,red,blue][j+1],'sword',j*1.67)
    }
   }
   rail(-half,half,34,3,true)
  }
  for(const d of [-1,1])banner(d*w*.39,33,1.3,royal?violet:blue)
  for(const [i,[u,v]] of placeSpots(place,wide).entries()){
   if(!choices.includes(i))continue
   const cx=(u/100-.5)*w,scale=wide?Math.min(w/44,3.3):Math.min(w/22,2.5)
   clearing(cx,v,scale*4.4,scale*2.3)
   athlete(i,cx,v,scale*(i===1||i===4?.79:1))
  }
  // The practice field has dotted turf, with wildflowers along the edges.
  for(let i=0;i<w*1.4;i++){
   const x=rand()*w,z=ground(36+rand()*60)
   leaf(root,choose([0xa6dc51,0x71b645]),x-half,.03,z,.19+rand()*.48,.07,.32)
  }
  for(const d of [-1,1]){
   tree(d*half,90,2.51)
   for(let j=0;j<6;j++)bush(d*half*(.43+rand()*.57),91+rand()*8,1.13+rand()*2.48)
   flag(root,d*w*.48,0,ground(64),d>0?blue:red,wide?4:2.36)
  }
  return
 }
 // Roads, distant landmarks and foreground planting frame the focal point.
 clearing(x,y+28,11*size,61)
 clearing(x,y+3,16*size,8*size)
 for(let i=0;i<60;i++)leaf(root,0xffdb8a,x+(rand()-.5)*19*size,.05,ground(y+rand()*31),.28+rand()*.66,.06,.47)
 for(const d of [-1,1]){
  for(let i=0;i<6;i++)tree(d*(half-rand()*w*.106),horizon+rand()*42,1.2+rand()*1.85,i%3===0)
  for(let j=0;j<10;j++)bush(d*half*(.32+rand()*.7),77+rand()*25,1.8+rand()*3.7)
 }
 if(title){
  keep(0,46,Math.min(2.14,size*1.18))
  for(const d of [-1,1]){
   const px=d*Math.min(w*.254,32)
   banner(px*1.35,57,size*1.14,d===1?blue:red)
   rail(d<0?-half:px*.74,d<0?px*.74:half,60,4,true)
   const rider=model(px,68,size*1.37,-d*.93)
   k.foreground(rider,size*3.5,size*2.35)
   horse(rider,d>0?blue:red,d>0?0xf5cd92:0xa15022,true)
   bush(d*half*.93,75,5)
  }
  return
 }
 if(wide){
  if(night)cottage(x-33,42,2.6,.4,'inn',red)
  else keep(x-35,38,1.55)
  for(let j=0;j<4;j++)tree(x-16-j*7,45+2*j,1.65)
 }
 const back=y-5*size
 const focus=model(x,y,size)
 function building(type,roof){
  cottage(x+size*5.2,back,size*1.11,-.28,type,roof)
  tree(x-8.47*size,back+1,size*1.31)
 }
 function citizen(delta,id=hero,action='portrait'){
  const personModel=model(x+delta*size,y,1.88*size,-.2-delta*.055,(o,t)=>o.rotation.y=-.21-delta*.056+.17*sin(1.4*t+delta))
  person(personModel,coats[id?.coat]||teal,action,delta,id||defaultHero())
  return personModel
 }
 function dice(focus,roll){
   tube(focus,timber,0,1.63,0,8,2.94,8,16)
   tube(focus,teal,0,3.19,0,7.9,.46,7.9,16)
   roll.forEach((n,j)=>{
    const cube=batch(focus,j?2.79:-2.79,5.39,0,(o,t)=>o.rotation.y=.14*sin(t+j)+.26*j)
    box(cube,cream,0,0,0,4,4,4)
    for(const [face,num] of [[0,n],[-PI/2,n===1||n===6?2:1],[PI/2,n===3||n===4?5:3]]){
     const side=batch(cube)
     if(face<0)side.rotation.x=face
     else side.rotation.y=face
     ;[[-1,1],[1,-1],[1,1],[-1,-1],[1,0],[-1,0],[0,0]].forEach(([a,b],i)=>{
      if(i<num-num%2||i===6&&num%2)disc(side,dark,a,b,2,.32,.12)
     })
    }
   })
 }
 function flock(focus){
  for(const d of [-1,1]){
   const bird=batch(focus,4*d,0,0,(o,t,pose)=>{
    const move=d<0?pose.player:pose.opponent
    const pulse=move>=0?sin(PI*Math.min(1,(t-pose.at)/.58)):0
    o.position.x=d*(3.7+.45*cos(t*3)+pulse*(move===1?2:move===0?-1.7:0))
    o.position.y=.24*Math.abs(sin(5*t))+(move===2?2.7*pulse:0)
    o.rotation.x=move===0?.41*pulse:0
    o.rotation.z=.11*sin(4*t+d)+d*(move===1?.35*pulse:0)
   })
   if(place==='pit')k.shadowOf(bird,2.45,1.87)
   bird.rotation.y=-d*.93
   ball(bird,d>0?blue:orange,0,2.24,0,1.88,1.77,2.33)
   ball(bird,cream,0,4,1.3,1.47,1.68,1.34)
   for(const side of [-1,1]){
    tube(bird,gold,side*.65,.7,0,.17,1.4)
    ball(bird,gold,side*.65,.16,.46,.32,.21,.83)
    ball(bird,dark,side*.72,4.38,2.49,.2)
    ball(bird,d>0?teal:red,side*1.48,2.5,0,.62,1.02,1.65)
   }
   for(let j=-1;j<=1;j++){
    ball(bird,red,0,5.58,1.35+j*.53,.38,.75,.46)
    ball(bird,teal,j*.54,3,-2.35,.38,1.79,.47,-.42)
   }
   tube(bird,gold,0,3.98,3,.48,1.41,0,7,PI/2)
  }
 }
 if(place==='trophies'){
  const t=context.prize
  for(const d of [-1,1])banner(x+d*7*size,back,size,t?hues[t.i]:navy)
  tube(focus,stone,0,1,0,6,2,5.6,16)
  tube(focus,gold,0,2,0,5.73,.32,5.73,16)
  if(t){
   const prize=batch(focus,0,2.2,0,(o,time)=>o.rotation.y=.42*sin(time*1.45))
   prize.scale.setScalar(t.grand?1.5:1.2)
   cup(prize)
   shield(prize,0,4.97,2.48,hues[t.i],1.26,{crest:(t.i+1)%4,trim:1})
   if(t.grand)for(let n=0;n<9;n++){
    const a=n*PI*2/9
    tube(prize,gold,2.58*cos(a),7.15,2.58*sin(a),.75,1.35,.05,6)
    ball(prize,hues[t.i],2.58*cos(a),7.92,2.58*sin(a),.23)
   }
  }
 }else if(sport>=0){
  rail(x-16*size,x+16*size,back,2.14*size,true)
  for(const d of [-1,1])banner(x+size*8*d,back,1.2*size,hues[sport])
  athlete(sport,x,y,size*(sport===4||sport===1?1.6:2.17))
 }else if(place.startsWith('report')||['honours','leagues','rankings'].includes(place)){
  keep(x,back,size*.67)
  for(const d of [-1,1])banner(x+d*6.7*size,y-2*size,size,d>0?blue:red)
  const prize=batch(focus,0,0,0,(o,t)=>o.rotation.y=.25*sin(t*1.5))
  prize.scale.setScalar(1.32)
  cup(prize)
 }else if(place==='stable'||place==='market'){
  building('stable',orange)
  for(const i of (place==='market'?[-1,0,1]:[0])){
   const m=model(x+i*5.85*size,y,size*(place==='market'?1.26:1.8),-.7+i*.3)
   horse(m,blue,breeds[mount??(i+1)].color)
  }
 }else if(['forge','inn','ale','guild'].includes(place)){
  building(place==='forge'?'forge':'inn',place==='forge'?blue:red)
  barrel(focus,-6,0,1.94)
  citizen(-2.2,place==='forge'?{coat:1,hair:3,skin:1}:{coat:2,hair:1,skin:2})
  if(place==='forge'){
   sword(focus,-6,3.4,0,1.95)
   shield(focus,2,2.41,1,red,2.8)
  }else{
   for(let j=0;j<3;j++){
    const g=batch(focus,1.7+j*2.8,0,1)
    barrel(g,0,0,1.24)
    tube(g,ales[j].color,0,3.56,0,1,2.17)
    for(const v of [2.56,4.43])tube(g,gold,0,v,0,1.07,.24)
    for(let a=-1;a<=1;a++)ball(g,cream,a*.55,4.63,.27,.59)
   }
  }
 }else if(['pit','dice','alley','brawl'].includes(place)){
  for(const d of [-1,1]){
   cottage(x+d*size*8.24,back,size,-d*.44,'inn',d<0?navy:violet)
   barrel(focus,d*7.46,0,1.66)
   const fire=batch(focus,d*7.46,3.54,0,(o,t)=>o.scale.y=1+.25*sin(t*7+d))
   tube(fire,orange,0,1,0,1.12,2.98,0)
   ball(fire,gold,0,.72,.44,.92,1.16,.83)
  }
  if(place==='pit'){
   const ring=batch(k.actors,x,0,ground(y))
   ring.scale.setScalar(size)
   flock(ring)
  }
  else if(place==='dice')dice(focus,roll)
  else{
   for(const d of [-1,1])person(model(x+d*size*3.6,y,size*1.93,-d*.98),d===1?blue:red,'sword',d*1.6)
  }
 }else if(['press','memories','letter','calendar'].includes(place)){
  building('home',teal)
  const book=batch(focus,0,4.4,0,(o,t)=>{o.rotation.x=.27+.08*sin(t);o.position.y=4.5+.31*sin(t*2)})
  for(const d of [-1,1]){
   const halfBook=batch(book,0,0,0)
   halfBook.rotation.y=-.23*d
   box(halfBook,place==='memories'?red:blue,d*3,0,0,6.12,8,.94)
   box(halfBook,cream,d*2.93,0,.64,5.57,7.58,.56)
   for(let j=0;j<6;j++)box(halfBook,j===0?red:timber,d*2.74,2.85-j*.93,.96,j===0?2.96:4.18,.18,.09)
  }
  box(book,gold,0,0,.6,.48,8.21,.57)
 }else if(place==='estate'||place==='atlas'){
  if(place==='atlas'||home>=4)keep(x,y,size*.74)
  else cottage(x,y,size,-.34,'home',[orange,red,teal,blue][home||0])
  for(const d of [-1,1])tree(x+size*8*d,y+1,size)
 }else if(place==='duels'||place==='challenger'){
  rail(x-size*12,x+size*12,back,size*2,true)
  for(const d of [-1,1])banner(x+size*6*d,back,size,d>0?blue:red)
  if(place==='challenger')citizen(0)
  else for(let i=-1;i<=1;i++)person(model(x+i*5.4*size,y-Math.abs(i)*size,size*(2-Math.abs(i)*.45),-.3-i*.54),[red,blue,green][i+1],'sword',i*2)
 }else{
  building('home',place==='wedding'?red:orange)
  if(place==='creator')citizen(0)
  else{
   citizen(-2.57)
   citizen(2.57,context.companion||s?.hero)
  }
  for(const d of [-1,1])bush(x+6*d*size,y+1,1.54*size)
 }
}
function placeSpots(place,wide){
 if(place==='friends')return wide?[[16,49],[50,49],[84,49],[21,75],[40,75],[60,75],[79,75]]:[[18,37],[50,37],[82,37],[26,58],[74,58],[26,78],[74,78]]
 if(place==='alley')return wide?[[22,63],[78,63],[50,72]]:[[25,44],[75,44],[50,75]]

 return wide?[[14,53],[32,77],[50,51],[68,77],[86,53]]:[[24,41],[76,41],[25,64],[75,64],[50,82]]
}
