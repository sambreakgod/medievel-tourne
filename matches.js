// Project the original 320 × 180 hit coordinates into the full-screen world.
// The transparent input canvas in theme.css uses the same width and height.
function matchScene(k,{sport:i,trial,brawl,breed,hero,guest,rank,conditions}){
 const {width,half,angle,ground,root,actors,shadowOf,batch,bush,rail,cottage,barrel,
  box,tube,disc,leaf,person,horse,shield,rand,choose,cream,gold,red,blue,green,
  iron,steel,navy,timber,wood,orange}=k
 const {sin,cos,PI}=Math
 const ux=Math.min(132,width)/320,uy=Math.max(.2,ux)
 const X=u=>(u-160)*ux,Y=v=>50+(v-90)*uy
 const scale=Math.sqrt(ux*uy)
 const color=coats[hero.coat],coat=breeds[breed]?.color||0xac5427
 const rival=guest?coats[guest.coat]:hero.coat===1?red:blue
 const metal=kitTints[hero.pattern]??metals[hero.item]??steel
 const course=trial&&(i===1||i===4),range=i===0||i===3
 countryside(k,{horizon:28,grass:brawl?0x9f5862:[0xb77c42,0x80bd3f,0x88bfa6,0xbd7480][rank],night:brawl||conditions?.night})
 if(rank===3)k.sun.intensity=2.15
 // Keep a clear silhouette behind the action and track markers.
 const back=Y(66)
 if(brawl){
  for(const d of [-1,1])cottage(d*half*.61,back-5,Math.min(width/32,3),-.46*d,'inn',navy)
  rail(-half-3,half+3,back,3,true)
 }else leagueGround(k,rank,back,hero)
 for(const d of [-1,1]){
  for(let j=0;j<6;j++)bush(d*half*(.43+.11*j),96-rand()*4,2+rand()*3)
  if(width>153)barrel(root,d*half*.87,ground(76),3)
 }
 if(!brawl&&rank>0){
  const sand=[null,0xf2b95f,0xdab797,0xffcd80][rank]
  const field=batch(root,0,.026,ground(65))
  field.scale.set(half*(course?.73:1.4),1,course?82:38)
  tube(field,sand,0,0,0,1,.04,1,40)
  if(!course)for(const side of [-1,1]){
   box(root,cream,0,.075,ground(65+side*15),width,.045,.32)
   box(root,rank===3?red:wood,0,.075,ground(65+side*15)+side*.71,width,.045,.56)
  }
 }
 for(let n=0;n<width;n++){
  const x=(rand()-.5)*width
  leaf(root,choose(rank===0?[0xd69354,0xb26132]:[0xe19e54,0xffd27c]),x,.09,ground(49+rand()*34),.7,.04,.43)
 }
 arenaClimate(k,conditions,back)
 function at(node,u,v){
  node.position.set(X(u),0,ground(Y(v)))
 }
 function lift(node,u,v,floor=158){
  node.position.set(X(u),(floor-v)*uy/cos(angle),ground(Y(floor)))
 }
 function prop(size=1){
  const g=batch(actors)
  g.scale.setScalar(scale*size)
  return g
 }
 function fighter(c,yaw,identity){
  const g=prop(13.8)
  g.rotation.y=yaw
  shadowOf(g,scale*18,scale*12)
  const {weapon,torso}=person(g,c,'sword',0,identity)
  return {g,weapon,torso}
 }
 function rider(c,skin,yaw,size=10,identity){
  const g=prop(size)
  g.rotation.y=yaw
  shadowOf(g,scale*size*(trial?1.5:3.2),scale*size*(trial?3:1.36))
  const mounted=horse(g,c,skin,true,false,identity)
  return {g,mounted}
 }
 function bullseye(radius){
  const face=prop(),post=prop()
  box(post,timber,0,.5,0,4,1,4)
  face.rotation.x=-angle
  for(const [j,c] of [timber,cream,red,cream,red,gold].entries())disc(face,c,0,0,j*.036,1-j*.16,.06)
  return (x,y,r=radius)=>{
   lift(face,x,y)
   face.scale.set(r*ux,r*uy,r*ux)
   at(post,x,158)
   post.scale.y=(158-y)*uy/cos(angle)
  }
 }
 function axe(g){
  tube(g,timber,0,0,0,1.71,29)
  box(g,iron,0,10,0,12,6,4.5)
  box(g,metal,6,10,0,5,12,4.7)
  box(g,cream,8.65,10,0,1,12.3,4.8)
  disc(g,gold,0,10,2.31,1.53)
 }
 if(range&&(!trial||i===0)){
  const bowman=prop(trial?14:13.2)
  bowman.rotation.y=trial?2.21:1.13
  shadowOf(bowman,scale*17,scale*12)
  at(bowman,trial?47:39,151)
  const arms=person(bowman,color,i===0?'bow':'idle',0,hero)
  const target=bullseye(33),dummy=[]
  if(trial)for(let j=0;j<3;j++){
   const g=prop(21)
   shield(g,0,0,0,blue)
   g.rotation.x=-angle
   dummy.push(g)
  }
  const weapon=prop()
  if(i===3)axe(weapon)
  else{
   box(weapon,gold,-12,0,0,25,1.4,1.4)
   box(weapon,red,-23,0,0,5,4,1.6)
   tube(weapon,metal,-1,0,0,2.81,6,0,5,0,0,-PI/2)
  }
  return a=>{
   if(a.x==null)return
   target(a.x,a.y,a.radius)
   dummy.forEach((g,j)=>{
    g.visible=j!==a.lane
    lift(g,116+80*j,92+sin(a.t*3+j)*17)
   })
   const recoil=a.recoil||0
   arms.torso.rotation.z=(a.pull||0)*.23-recoil*.15
   arms.torso.rotation.y=recoil*(i===3?.64:.2)
   arms.torso.rotation.x=recoil*.18
   arms.bowArm.rotation.x=-(a.pull||0)-.38
   weapon.visible=!!a.shot
   if(a.shot){
    const {x,y,angle:spin}=a.shot
    lift(weapon,x,y,166)
    weapon.rotation.set(-angle,0,-spin,'XYZ')
   }
  }
 }
 if(i===1&&!trial){
  const left=rider(color,coat,PI/2,10,hero),right=rider(rival,0xf1b76c,-PI/2,10,guest)
  const mark=prop(13),lance=prop()
  shield(mark,0,0,0,blue)
  mark.rotation.x=-angle
  box(lance,metal,25,0,0,51,2.38,2.38)
  for(let j=0;j<5;j++)box(lance,j%2?color:trims[hero.trim??0],j*6,0,0,6,3.8,3.8)
  rail(-half-2,half+2,Y(149),uy*12)
  return a=>{
   if(a.x==null)return
   at(left.g,a.x,157)
   at(right.g,320-a.x,143)
   const jolt=a.points>=40?Math.sin(Math.min(1,a.after*4)*PI):0
   left.mounted.rotation.x=-.39*jolt
   left.g.rotation.z=-.06*jolt
   const offset=a.points>68?a.after:0
   right.mounted.position.set(0,2.58+(115*offset-210*offset*offset)/10,-offset*9)
   right.mounted.rotation.x=-offset*3
   lift(mark,304-a.x,a.shield,160)
   lift(lance,a.x+10,121,164)
   lance.rotation.set(-angle,0,Math.atan2((121-a.aim)*uy,51*ux))
   lance.scale.x=Math.hypot(51*ux,(121-a.aim)*uy)/51
   lance.visible=!(a.points>=40&&a.after>.06)
  }
 }
 if(i===2){
  const left=fighter(color,trial?2.66:1.08,hero),right=fighter(rival,trial?-.32:-1.12,guest)
  return a=>{
   if(a.x==null)return
   at(left.g,a.x,trial?168:151)
   at(right.g,a.r,trial?125:146)
   left.g.scale.setScalar((trial?16:14.6)*scale)
   left.weapon.rotation.x=a.swing
   right.weapon.rotation.x=a.strike
   right.torso.rotation.z=(a.hit||0)*.34
   right.torso.rotation.x=(a.hit||0)*-.38+.09*sin(a.t*3)
   right.g.position.x+=(a.hit||0)*11*ux
   right.weapon.rotation.z=a.tilt||0
   left.torso.rotation.x=a.lean||0
   left.torso.rotation.y=a.block?-.58:0
  }
 }
 if(i===3){
  const stump=prop(),mark=prop(),blade=prop(),chopper=prop(12)
  shadowOf(chopper,scale*16,scale*12)
  person(chopper,color,'idle',0,hero)
  chopper.rotation.y=1.47
  box(stump,wood,0,0,0,188,27,38)
  for(let j=-4;j<=4;j++)box(stump,timber,j*20,1,19,1.65,22,.8)
  box(mark,gold,0,.4,0,18,29,39)
  axe(blade)
  return a=>{
   if(a.x==null)return
   stump.scale.x=mark.scale.x=ux
   lift(stump,170,131)
   lift(mark,a.x,131)
   blade.rotation.z=-.55
   blade.scale.setScalar(scale*1.85)
   lift(blade,a.blade,a.y+17,170)
   at(chopper,a.blade-57,167)
  }
 }
 if(i===4&&!trial){
  const me=rider(color,coat,PI/2,9.7,hero)
  const rivals=[rider(rival,0xc66937,PI/2,7.6),rider(hero.coat===2?orange:green,0x7e3c29,PI/2,8.1)]
  const fences=Array.from({length:7},()=>{
   const g=prop()
   for(const d of [-1,1])box(g,timber,0,11,12*d,5,22,4)
   for(let j=-2;j<=2;j++)box(g,j%2?red:cream,0,21,j*5,8,6,5)
   return g
  })
  const finish=prop()
  for(let j=0;j<18;j++)box(finish,j%2?cream:navy,0,.81,-j*6,7,.66,6)
  return a=>{
   if(!a.fences)return
   lift(me.g,78,163-a.height,163)
   me.g.rotation.z=(a.pitch||0)+(a.bump||0)*.15
   rivals.forEach(({g},j)=>lift(g,a.riders[j].x,124+j*14-a.riders[j].jump,124+j*14))
   fences.forEach((f,j)=>{
    f.visible=j<a.fences.length
    if(f.visible)at(f,78+a.fences[j]-a.dist,164)
   })
   at(finish,a.finishX,164)
  }
 }
 const me=rider(color,coat,PI,10.4,hero)
 if(i===1){
  const ring=prop()
  ring.rotation.x=-angle
  for(let j=0;j<28;j++){
   const a=j*PI/14
   box(ring,gold,cos(a),sin(a),0,.31,.31,.23,0,0,a)
  }
  return a=>{
   if(a.x==null)return
   at(me.g,149,176)
   me.g.rotation.z=a.lean
   lift(ring,a.x,a.y,144)
   ring.scale.set(a.radius*ux,a.radius*uy,a.radius*ux)
  }
 }
 const gates=Array.from({length:3},()=>{
  const gate=prop(),hay=prop()
  for(const d of [-1,1])box(gate,gold,d*32,29,0,5,58,5)
  box(gate,gold,0,59,0,69,6,6)
  box(gate,red,0,59,0,14,14,8,0,0,.78)
  box(hay,0xe69830,0,13,0,58,26,21)
  for(const d of [-1,1])box(hay,wood,d*18,13,0,5,27,22)
  return {gate,hay}
 })
 return a=>{
  if(a.lane==null)return
  lift(me.g,160+83*a.position,164-a.rescue,164)
  me.g.rotation.z=a.lean
  gates.forEach(({gate,hay},j)=>{
   gate.visible=j===a.lane
   hay.visible=!gate.visible
   const g=gate.visible?gate:hay
   at(g,160+(j-1)*(36+47*a.z),108+59*a.z)
   g.scale.setScalar(scale*(.44+.56*a.z))
  })
 }
}
