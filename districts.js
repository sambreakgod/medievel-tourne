// Orthographic dioramas. A point on the ground is addressed by its horizontal
// world offset and its position down the screen (0–100). Models stay in proportion.
const districts3D=(()=>{
 let renderer,camera,active,view,frame,previous=0,aspect=0,elapsed=0
 let context,state,lastPose,cheeredAt=-Infinity
 const repaint=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window)
 // A single reusable backdrop keeps the arena and crowd out of every action frame.
 const layered=new Set(['title','lists','village','match','pit'])
 const usesBackdrop=location=>layered.has(location.place)||location.rank!=null
 const backdrop=document.createElement('canvas')
 backdrop.className='backdrop'
 backdrop.setAttribute('aria-hidden','true')
 let pending,backdropScene,slowFrames=0,fastFrames=0,pixelLimit=1500000
 let nextPaint=0
 const scenes=new Map(),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const angle=.55,depth=1/Math.sin(angle)
 function stop(){
  cancel(frame)
  view?.classList.remove("live")
  state={}
  elapsed=0
  cheeredAt=-Infinity
  lastPose=null
  active=null
  view=null
 }
 function draw(now){
  if(!view||!active||document.hidden||renderer.getContext().isContextLost())return
  if(!motion.matches||context.place==="match"||context.walker)frame=repaint(draw)
  const game=context.place==='match'
  // Keep the fractional deadline on high-refresh displays. Comparing a rounded
  // interval against the last frame can skip every second refresh at 60 Hz.
  const interval=1000/(game||context.place==='pit'?60:30)
  if(previous&&(now<nextPaint-1||(game&&state===lastPose&&elapsed-cheeredAt>1.25)))return
  // Never queue another animation frame while the GPU is still busy.
  const gl=renderer.getContext()
  if(pending){
   if(previous&&gl.clientWaitSync(pending,0,0)===gl.TIMEOUT_EXPIRED)return
   gl.deleteSync(pending)
   pending=null
  }
  if(previous){
   const delta=now-previous
   elapsed+=Math.min(.1,delta/1000)
   // Only sustained pressure changes quality. Ignore long pauses and let
   // resolution recover when the device has spare time again.
   if(delta<250){
    slowFrames=delta>interval*1.65?slowFrames+1:Math.max(0,slowFrames-1)
    fastFrames=delta<interval*1.15?fastFrames+1:0
    const pixels=gl.drawingBufferWidth*gl.drawingBufferHeight
    if((slowFrames>=5&&pixels>250000)||(fastFrames>=180&&pixelLimit<1500000)){
     pixelLimit=slowFrames>=5?Math.max(245000,pixels*.68):Math.min(1500000,pixelLimit*1.2)
     slowFrames=fastFrames=0
     fit(view.clientWidth,view.clientHeight)
    }
   }
  }
  nextPaint=previous&&now-nextPaint<interval?nextPaint+interval:now+interval
  previous=now
  lastPose=state
  const showTime=motion.matches?2:elapsed
  const cheer=motion.matches?0:Math.max(0,1-(elapsed-cheeredAt)/1.25)
  for(const animate of active.animations)animate(game?state.t||0:showTime,state,showTime,cheer)
  active.move?.(state)
  for(const update of active.contacts)update()
  if(active.actors&&backdropScene!==active){
   const {actors,root,sun,scene}=active
   actors.visible=false
   root.visible=true
   sun.castShadow=true
   renderer.render(scene,camera)
   backdrop.width=renderer.domElement.width
   backdrop.height=renderer.domElement.height
   backdrop.getContext('2d').drawImage(renderer.domElement,0,0)
   root.visible=false
   actors.visible=true
   sun.castShadow=false
   backdropScene=active
  }
  renderer.render(active.scene,camera)
  if(gl.fenceSync&&(!motion.matches||game))pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 }
 function fit(w,h){
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(pixelLimit/(w*h)))
  const rw=Math.ceil(w*scale),rh=Math.ceil(h*scale)
  if(renderer.domElement.width!==rw||renderer.domElement.height!==rh)renderer.setSize(rw,rh,false)
 }
 function dispose({scene,sun,material}){
  scene.traverse(o=>o.geometry?.dispose())
  material.dispose()
  sun.shadow.dispose()
 }
 function refresh(){
  if(!view||document.hidden||renderer.getContext().isContextLost())return
  cancel(frame)
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  const ratio=w/h
  if(!camera||Math.abs(aspect-ratio)>.002){
   scenes.forEach(dispose)
   scenes.clear()
   backdropScene=null
   aspect=ratio
   const half=50*ratio
   camera=new THREE.OrthographicCamera(-half,half,50,-50,1,600)
   camera.position.set(0,250*Math.sin(angle),250*Math.cos(angle))
   camera.rotation.x=-angle
  }
  fit(w,h)
  // Bound GPU resources when travelling between many locations.
  const key=JSON.stringify(context)
  active=scenes.get(key)
  if(active)scenes.delete(key)
  else if(scenes.size>=6){
   const oldest=scenes.keys().next().value
   if(scenes.get(oldest)===backdropScene)backdropScene=null
   dispose(scenes.get(oldest))
   scenes.delete(oldest)
  }
  active??=build(100*aspect,context)
  scenes.set(key,active)
  previous=slowFrames=fastFrames=0
  draw(performance.now())
  view.classList.toggle('live',!renderer.getContext().isContextLost())
 }
 function show(el,location){
  stop()
  context=location
  if(!el||!window.THREE)return
  if(!renderer){
   const canvas=document.createElement('canvas')
   const opts={alpha:true,antialias:true,powerPreference:'low-power'}
   const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
   if(!context)return
   renderer=new THREE.WebGLRenderer({canvas,context,...opts})
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=THREE.PCFSoftShadowMap
   canvas.setAttribute('aria-hidden','true')
   canvas.addEventListener('webglcontextlost',()=>{cancel(frame);pending=backdropScene=null;view?.classList.remove('live')})
   canvas.addEventListener('webglcontextrestored',refresh)
   window.addEventListener('resize',refresh)
   document.addEventListener('visibilitychange',refresh)
   motion.addEventListener('change',refresh)
  }
  view=el
  if(usesBackdrop(location))el.prepend(backdrop,renderer.domElement)
  else{
   backdrop.remove()
   el.prepend(renderer.domElement)
  }
  // Coalesce synchronous career updates before constructing scenery.
  frame=repaint(refresh)
 }
 function build(width,location){
  const town=location.place==='village'
  const T=THREE,scene=new T.Scene(),animations=[]
  const {sin,cos,PI}=Math,half=width/2
  const sun=new T.DirectionalLight(0xffefcb,2.15)
  sun.position.set(-65,130,50)
  sun.castShadow=true
  const range=Math.max(91,half+14)
  Object.assign(sun.shadow.camera,{left:-range,right:range,bottom:-123,top:98,near:1,far:330})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.095
  sun.shadow.bias=-.00035
  scene.add(new T.HemisphereLight(0xfffaff,0xffc0a1,1.95),sun)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const shapes=new Map(),colors=new Map()
  let seed=1459
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const choose=items=>items[Math.floor(rand()*items.length)]
  const ground=y=>(y-50)*depth
  const red=0xed304c,blue=0x1659cf,navy=0x24305a,gold=0xffb523,cream=0xfff1c6,
   timber=0x76362b,wood=0xbd6531,dark=0x402339,stone=0xe4ceb2,iron=0x526282,
   steel=0xaacbea,green=0x269947,teal=0x008f98,violet=0x853cb5,orange=0xfe6528
  const hues=[red,blue,teal,orange,violet,gold],foliage=[0x58ba38,0x88ce2e,0x1f9a53,0x42b340]
  // Bake rigid parts into one vertex-coloured mesh per moving joint. This
  // keeps scenery (including the whole crowd) down to one draw call.
  function batch(parent,x=0,y=0,z=0,animate){
   const node=new T.Group()
   node.position.set(x,y,z)
   node.userData={p:[],n:[],c:[],i:[]}
   parent.add(node)
   if(animate)animations.push((t,pose,time,cheer)=>animate(node,t,pose,time,cheer))
   return node
  }
  const root=batch(scene)
  const actors=usesBackdrop(location)?batch(scene):null
  const shadows=[],contacts=[]
  // Only promote whole models in front of the scenery. Nested moving parts
  // of fixed structures keep a copy of their parent's local coordinate frame.
  function foreground(group,rx,rz){
   actors.add(group)
   if(rx)shadowOf(group,rx,rz)
  }
  function movingPart(parent){
   if(!actors||parent===actors)return parent
   if(parent===root)return actors
   const anchor=batch(actors)
   parent.updateWorldMatrix(true,false)
   parent.matrixWorld.decompose(anchor.position,anchor.quaternion,anchor.scale)
   return anchor
  }
  function shadowOf(subject,rx,rz){
   const spot=batch(subject.parent)
   tube(spot,0x331827,0,0,0,1,.02,1,16)
   spot.scale.set(rx,1,rz)
   shadows.push(spot)
   contacts.push(()=>{
    spot.position.set(subject.position.x,.01,subject.position.z)
    spot.visible=subject.visible
   })
  }
  const mat=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector3(),rot=new T.Euler()
  function part(group,key,create,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(!shapes.has(key))shapes.set(key,create())
   const geo=shapes.get(key),{position,normal:norm}=geo.attributes
   const {p,n,c,i}=group.userData,offset=p.length/3
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const {r,g,b}=colors.get(color)
   mat.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z)
   normal.getNormalMatrix(mat)
   for(let j=0;j<position.count;j++){
    v.fromBufferAttribute(position,j).applyMatrix4(mat)
    p.push(v.x,v.y,v.z)
    v.fromBufferAttribute(norm,j).applyNormalMatrix(normal)
    n.push(v.x,v.y,v.z)
    c.push(r,g,b)
   }
   if(geo.index)for(const index of geo.index.array)i.push(offset+index)
   else for(let j=0;j<position.count;j++)i.push(offset+j)
  }
  function seal(group){
   for(const child of group.children)seal(child)
   const {p,n,c,i}=group.userData
   group.userData={}
   if(!p.length)return
   const geo=new T.BufferGeometry()
   for(const [name,data] of [['position',p],['normal',n],['color',c]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
   geo.setIndex(i)
   const mesh=new T.Mesh(geo,material)
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
  }
  function box(g,c,x,y,z,w,h,d,...r){
   part(g,'box',()=>new T.BoxGeometry(),c,x,y,z,w,h,d,...r)
  }
  function ball(g,c,x,y,z,w,h=w,d=w,...r){
   part(g,'ball',()=>new T.SphereGeometry(1,10,7),c,x,y,z,w,h,d,...r)
  }
  function leaf(g,c,x,y,z,w,h=w,d=w){
   part(g,'leaf',()=>new T.DodecahedronGeometry(),c,x,y,z,w,h,d)
  }
  function tube(g,c,x,y,z,r,h,top=r,sides=10,...a){
   const k=top/r
   part(g,'tube'+sides+':'+k,()=>new T.CylinderGeometry(k,1,1,sides),c,x,y,z,r,h,r,...a)
  }
  function beam(g,c,x,y,z,X,Y,Z,r){
   const dx=X-x,dy=Y-y,dz=Z-z
   const len=Math.hypot(dx,dy,dz)
   tube(g,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,7,Math.acos(dy/len),Math.atan2(dx,dz))
  }
  const disc=(g,c,x,y,z,r,h=.2)=>tube(g,c,x,y,z,r,h,r,16,PI/2)
  function model(x,row,scale=1,yaw=0,move){
   const m=batch(root,x,0,ground(row),move)
   m.scale.setScalar(scale)
   m.rotation.y=yaw
   return m
  }
  function flag(g,x,y,z,color,size=1){
   tube(g,timber,x,y+1.9*size,z,.09*size,3.8*size)
   ball(g,gold,x,y+3.92*size,z,.22*size)
   const phase=rand()*5
   const cloth=batch(g===root?movingPart(g):g,x,y+3.6*size,z,(o,t)=>{o.rotation.y=.32*sin(t*3+phase)-.25;o.rotation.z=.08*sin(t*5+phase)})
   cloth.scale.setScalar(size)
   for(let j=0;j<6;j++)box(cloth,color,.24+j*.46,-.7+.09*j,.16*sin(j),.5,1.4-j*.18,.12,0,-.25*cos(j))
   box(cloth,gold,.27,-.7,.02,.22,1.48,.16)
  }
  function tree(x,row,size,pine=false){
   const z=ground(row)
   tube(root,wood,x,2*size,z,.55*size,4*size,.34*size)
   if(pine){
    for(let j=0;j<3;j++)tube(root,[green,0x1ea66b,0x66c744][j],x,(3.5+j*1.7)*size,z,(2.5-j*.38)*size,4.5*size,0,8)
   }else{
    for(const [dx,dy,r,col] of [[0,5,3,green],[-1.55,5.4,2.3,0x52b632],[1.6,5.3,2.1,0x7dbd28],[0,7,2.2,0x9bd327]])
     leaf(root,col,x+dx*size,dy*size,z,r*size)
    for(let j=0;j<4;j++)ball(root,red,x+(rand()-.5)*4*size,(4.6+rand()*2)*size,z+2.1*size,.33*size)
   }
  }
  function bush(x,row,r){
   const z=ground(row)
   leaf(root,choose(foliage),x,.5*r,z,r,r,r)
   leaf(root,choose(foliage),x+r*.8,.35*r,z+.3,.72*r)
   for(let j=0;j<4;j++)leaf(root,choose([0xff7492,gold,cream]),x+(rand()-.3)*r*1.6,(rand()*.42+.6)*r,z+.68*r,.2*r)
  }
  function tower(x,row,k,roof){
   const z=ground(row)
   tube(root,stone,x,4.2*k,z,2.45*k,8.4*k,2.15*k,12)
   for(const y of [1,7.5,8.5])tube(root,cream,x,y*k,z,2.55*k,.45*k,2.55*k,12)
   for(let a=-1;a<2;a++){
    box(root,navy,x+sin(a)*2.22*k,5.8*k,z+cos(a)*2.22*k,.55*k,1.65*k,.3*k,0,a)
   }
   if(roof){
    tube(root,roof,x,11.4*k,z,3*k,6*k,.15*k,12)
    tube(root,gold,x,8.65*k,z,3.05*k,.25*k,3*k,12)
    flag(root,x,14*k,z,red,k*.9)
   }else for(let j=0;j<10;j++)box(root,cream,x+2.1*k*sin(j*PI/5),9*k,z+2.1*k*cos(j*PI/5),.88*k,1.2*k,.83*k,0,j*PI/5)
  }
  function landscape(){
   // Sky behind the board is a CSS gradient. Hills, clouds and trees have depth.
   box(root,town?0x83cb48:0xeaae5a,0,-1,ground(67),width+80,2,depth*86)
   for(let x=-half-15;x<half+15;x+=11){
    const h=5+rand()*10
    const z=ground(31)
    tube(root,0x77aadc,x,h/2,z-13,14,h,0,8)
    tube(root,0xf8fdff,x,h*.9,z-13,3,h*.22,0,8)
    ball(root,0x63bb9c,x,-1,z-9,14,6+rand()*5,5)
   }
   for(let x=-half-4;x<half+8;x+=17+rand()*12){
    const cloud=batch(root,x,10+rand()*9,ground(32)-17,(o,t)=>o.position.x=x+3*sin(.14*t+x))
    for(let j=-1;j<=1;j++)ball(cloud,0xfff9ef,j*2,1-j*j,0,3,1.4+(1-j*j),2)
   }
   for(let x=-half-5;x<half+5;x+=2+rand()*2)tree(x,26+rand()*2,.51+rand()*.67,true)
  }
  // Figures face local +Z. Hands, feet and weapons pivot with their joints.
  function blazon(g,x,y,z,k,id){
   const c=trims[id?.trim??1]
   if(id?.crest===1){
    for(let n=0;n<4;n++)box(g,c,x,y,z,.22*k,1.43*k,.09*k,0,0,n*PI/4)
    disc(g,c,x,y,z,.45*k,.12*k)
   }else if(id?.crest===2){
    box(g,c,x,y,z,.92*k,.92*k,.1*k,0,0,.785)
    box(g,coats[id.coat],x,y,z+.06*k,.44*k,.44*k,.1*k,0,0,.785)
   }else if(id?.crest===3){
    box(g,c,x,y-.27*k,z,1.07*k,.35*k,.12*k)
    for(let i=-1;i<=1;i++)box(g,c,x+i*.43*k,y+.06*k,z,.25*k,.72*k,.11*k,0,0,-i*.32)
   }else{
    box(g,c,x,y,z,.26*k,1.35*k,.1*k)
    box(g,c,x,y+.12*k,z,1.22*k,.25*k,.1*k)
   }
  }
  function shield(g,x,y,z,c,k=1,id){
   disc(g,gold,x,y,z,.93*k,.24*k)
   disc(g,c,x,y,z+.12*k,.8*k,.12*k)
   blazon(g,x,y,z+.23*k,k,id)
   if(!id?.crest)disc(g,gold,x,y,z+.3*k,.21*k,.12*k)
  }
  function sword(g,x,y,z,k,edge=steel){
   tube(g,timber,x,y+.52*k,z,.12*k,1.04*k)
   ball(g,gold,x,y,z,.19*k)
   box(g,gold,x,y+.98*k,z,1.08*k,.2*k,.3*k)
   box(g,edge,x,y+2*k,z,.34*k,2*k,.16*k)
   box(g,cream,x-.14*k,y+2*k,z+.08*k,.08*k,2*k,.06*k)
   tube(g,edge,x,y+3.21*k,z,.24*k,.45*k,0,4)
  }
  function person(parent,c,action,phase=0,identity){
   let weapon,bowArm
   const knight=action==='sword'||action==='ride',walking=action==='walk'
   const skin=complexions[identity?.skin]||choose([0xffb676,0xde824d,0x995130])
   const level=identity?.armour===2?3:identity?.armour===1?2:identity?.item
   const metal=[null,0x22ae8c,0xffc33d][identity?.armour]??metals[level]??steel,trim=trims[identity?.trim??0]
   const dressed=level!=null
   const torso=batch(parent,0,0,0,(o,t)=>{
    o.position.y=.06*sin(t*3+phase)+(walking?.14*Math.abs(sin(6*t)):0)
    if(action==='sword')o.rotation.x=.08+.18*sin(t*3.3+phase)
    if(action==='ride')o.rotation.x=.12+.075*sin(t*10)
   })
   tube(torso,c,0,1.56,0,.82,1.55,.6)
   tube(torso,timber,0,1.29,0,.81,.29)
   box(torso,gold,0,1.3,.78,.4,.3,.14)
   ball(torso,skin,0,3.04,0,1.02,1.07,.99)
   if(dressed){
    tube(torso,trim,0,.87,0,.845,.14)
    blazon(torso,0,1.87,.736,.43,identity)
    box(torso,c,0,1.5,-.72,1.62,1.85,.14,.19)
    box(torso,trim,0,.62,-.91,1.62,.16,.15,.19)
    if(level>0)tube(torso,metal,0,2.22,0,.82,.24,.64)
    if(level>=2)for(const d of [-1,1]){
     box(torso,metal,d*.53,1.8,.46,.2,.77,.24,0,d*.55,d*.19)
     ball(torso,trim,d*.86,2.23,0,.43,.17,.51)
    }
    if(level===3)for(const d of [-1,1])tube(torso,metal,d*.93,2.41,0,.14,.46,.02)
   }
   for(const side of [-1,1]){
    const foot=batch(parent,side*.4,1.15,0,walking?(o,t)=>o.rotation.x=side*sin(6*t)*.61:null)
    box(foot,navy,0,-.5,0,.51,.88,.57)
    ball(foot,timber,0,-.89,.12,.38,.27,.52)
    if(action==='ride')foot.rotation.z=side*.91
    ball(torso,dark,.38*side,3.01,.919,.1,.16,.07)
    ball(torso,0xff8163,.56*side,2.75,.84,.16,.086,.065)
    ball(torso,dressed||knight?metal:c,side*.78,2.07,0,.38)
    if(action!=='sword'||side===1){
     const arm=batch(torso,.8*side,2,0,walking?(o,t)=>o.rotation.x=-side*sin(t*6)*.6:action==='bow'&&side===1?(o,t)=>o.rotation.x=-.6-.5*sin(3*t):null)
     if(action==='salute'&&side===1)animations.push(t=>{
      arm.rotation.z=.62+1.38*Math.min(1,t*1.48)+.08*sin(5*t)
      arm.rotation.x=-.42
     })
     if(side===1)bowArm=arm
     arm.rotation.x=action==='bow'?-1.44:knight?-1.02:-.26
     ball(arm,knight?iron:c,0,-.39,0,.27,.62,.28)
     ball(arm,knight?metal:skin,0,-.98,0,.29)
    }
   }
   if(knight){
    ball(torso,steel,0,3.31,-.13,1.18,1.22,1.09)
    tube(torso,iron,0,3.38,0,1.21,.27)
    tube(torso,metal,0,3.64,0,1.24,.33,1.12)
    box(torso,gold,0,3.26,1.08,.19,.89,.25)
    ball(torso,gold,0,4.5,0,.24)
    ball(torso,c,0,4.87,-.33,.33,.4,.78,.38)
    ball(torso,c,0,4.69,-1.02,.24,.27,.66,-.56)
    if(action==='sword'){
     shield(torso,1,1.72,1.12,c,1,identity)
     const hand=batch(torso,-.82,2,0,(o,t)=>o.rotation.x=.42+.98*sin(3.3*t+phase))
     ball(hand,steel,0,.12,.61,.31)
     weapon=hand
     sword(hand,0,-.38,.62,1.14,kitTints[identity?.pattern]??metal)
    }
   }else{
    const hair=identity?hairColour(identity):timber
    ball(torso,hair,0,3.34,-.29,1.13,1.02,.94)
    if(identity&&(dressed||action==='portrait')){
     const style=identity.style||0
     if(style===1){
      for(let j=0;j<10;j++)ball(torso,hair,.88*cos(.63*j),3.77+.14*sin(j*4),.69*sin(.63*j),.44)
      for(let j=-1;j<=1;j++)ball(torso,hair,j*.48,4.09,0,.53)
     }else if(style===3){
      ball(torso,hair,0,4.41,-.61,.58,.54,.53)
      tube(torso,trim,0,4.18,-.61,.51,.17)
      ball(torso,hair,0,3.91,.16,1,.42,.69)
     }else{
      for(let j=-2;j<=2;j++)ball(torso,hair,j*.39,3.85-.1*Math.abs(j)+.08*j,.59,.39,.45,.36)
      if(style===2)for(let j=0;j<6;j++)ball(torso,j===4?trim:hair,.96+.11*sin(j*3),3.28-j*.32,.11+j*.11,.31,.35,.36)
     }
     for(const side of [-1,1]){
      ball(torso,hair,side*.94,3.28,.29,.27,.5,.42)
      ball(torso,hair,side*.37,3.29,.92,.21,.054,.065,0,0,.13*side)
      if(identity.age>=34)ball(torso,0xe9d7cc,side*1.04,3.22,.46,.16,.29,.21)
      if(identity.beard===1||identity.beard===2)ball(torso,hair,side*.23,2.64,.92,.29,.115,.14,0,0,-.27*side)
      if(identity.beard===2)ball(torso,hair,side*.51,2.47,.61,.4,.46,.35)
     }
     if(identity.beard>=2)ball(torso,hair,0,2.29,.8,identity.beard===2?.59:.28,.4,.25)
     ball(torso,skin,0,2.77,.99,.11)
     beam(torso,timber,-.17,2.53,.88,.17,2.53,.88,.04)
    }else{
     tube(torso,c,0,3.74,0,1.31,.25,1.21)
     tube(torso,c,0,4.08,0,1.04,.77,.54)
     ball(torso,gold,-.74,4.36,0,.19,.65,.19,0,0,.53)
    }
    if(action==='bow'){
     const bow=batch(torso,-.7,2.01,1.26)
     for(let j=0;j<6;j++){
      const a=-1.35+j*.45
      beam(bow,kitTints[identity?.pattern]??(dressed?metal:wood),0,sin(a)*1.55,cos(a)*1.13-1,0,sin(a+.45)*1.55,cos(a+.45)*1.13-1,.095)
     }
     box(bow,cream,0,0,-.78,.038,3.04,.04)
     beam(bow,dark,0,0,-1.14,0,0,.95,.046)
    }
   }
   return {torso,weapon,bowArm}
  }
  function horse(parent,c,coat,run=false,lance=true,identity){
   const mane=0x482331
   const body=batch(parent,0,0,0,run?(o,t)=>{o.position.y=.27*Math.abs(sin(t*8));o.rotation.x=.065*sin(t*8)}:null)
   ball(body,coat,0,2.25,0,1.12,1.14,2.34)
   ball(body,mane,0,1.89,-2.42,.3,1.16,.36,.49)
   for(const side of [-1,1])for(const end of [-1,1]){
    const leg=batch(body,side*.61,2.04,end*1.3,run?(o,t)=>o.rotation.x=.72*sin(t*8+side*.82+end*1.52):null)
    tube(leg,coat,0,-.79,0,.26,1.8,.46)
    tube(leg,cream,0,-1.56,0,.29,.38)
    tube(leg,navy,0,-1.9,.06,.36,.35,.31)
   }
   const head=batch(body,0,2.61,1.38,(o,t)=>o.rotation.x=.1*sin(t*(run?8:1.5)))
   ball(head,coat,0,.69,.5,.84,1.56,.86,.45)
   ball(head,mane,0,.99,-.14,.38,1.62,.45,.46)
   ball(head,coat,0,1.98,1.13,.83,.91,1.19)
   ball(head,0xe0a071,0,1.58,2.03,.69,.53,.66)
   for(const side of [-1,1]){
    tube(head,coat,side*.49,2.96,.85,.26,.79,0)
    ball(head,dark,side*.73,2.18,1.59,.13,.19,.16)
    ball(head,mane,side*.31,1.71,2.58,.116)
    beam(head,timber,side*.76,1.58,1.82,side*.68,2.58,.64,.109)
    beam(head,timber,side*.7,1.58,1.82,side*.76,1.48,-1.5,.063)
    ball(head,gold,.79*side,1.71,1.64,.16)
    box(body,c,side*1.01,2.38,0,.22,1.59,2.16)
    box(body,trims[identity?.trim??0],side*1.02,1.63,0,.23,.16,2.21)
    box(body,kitTints[identity?.pattern]??metals[identity?.item]??cream,side*1.15,2.36,0,.13,.76,.76,.75)
    if(identity?.item)for(let j=-1;j<=1;j++)tube(body,metals[identity.item],side*1.12,1.45,j*.65,.15,.4,.09)
   }
   if(run){
    const rider=batch(body,0,2.58,0)
    rider.scale.setScalar(.86)
    person(rider,c,'ride',0,identity)
    if(!lance)return rider
    beam(body,gold,.75,3.98,.64,.75,4.1,9.5,.105)
    for(let j=0;j<7;j++)beam(body,c,.75,4+.014*j,1.6+j,.75,4+.014*j,2.1+j,.117)
    ball(body,gold,.75,4,.98,.46,.46,.19)
   }
  }
  function target(x,y,k,yaw){
   const g=model(x,y,k,yaw)
   for(const s of [-1,1])beam(g,timber,s*1.24,0,0,s*.5,3.6,0,.19)
   for(let i=0;i<5;i++)disc(g,[wood,cream,red,cream,red][i],0,2.73,i*.13,1.91-i*.38,.21)
   beam(g,dark,0,2.66,.7,.26,3,2.78,.051)
   box(g,blue,.26,3,2.7,.1,.4,.46)
  }
  function barrel(g,x,z,k){
   tube(g,wood,x,k,z,k,2*k,k,12)
   for(const h of [.3,1.7])tube(g,iron,x,h*k,z,1.04*k,.18*k,1.04*k,12)
  }
  function rail(a,b,row,h,decor=false){
   const z=ground(row)
   box(root,timber,(a+b)/2,h*.85,z,b-a,h*.24,.43)
   box(root,wood,(a+b)/2,h,z,b-a,h*.13,.51)
   const count=Math.ceil((b-a)/(h*2.4))
   for(let j=0;j<=count;j++){
    const x=a+(b-a)*j/count
    box(root,timber,x,h*.6,z,h*.28,h*1.2,h*.28)
    if(decor){
     ball(root,gold,x,h*1.22,z,h*.19)
     if(j<count){
      const mid=x+(b-a)/count/2
      box(root,j%2?red:blue,mid,h*.61,z+.29,h*.9,h,.12)
      box(root,gold,mid,h*.61,z+.42,h*.39,h*.39,.11,0,0,PI/4)
     }
    }
   }
  }
  function arena(){
   const k=Math.min(1.34,width/45)
   // High royal gallery and its flanking turrets.
   for(const s of [-1,1]){
    for(let i=0;i<3;i++)tower(s*(12+i*8)*k,31,k*(1.08-i*.12),i===1?null:blue)
    for(let i=0;i<3;i++)box(root,stone,s*(16+i*7)*k,3,ground(31),9*k,6,.9)
   }
   box(root,stone,0,4,ground(31),20*k,8,5)
   for(let j=-4;j<=4;j++)box(root,cream,j*2*k,8,ground(31),1.22*k,2,5)
   // Raked stands, roof stripes and pennants.
   for(let j=0;j<4;j++){
    const height=7.7-1.65*j,z=ground(31+j*2)
    box(root,timber,0,height/2,z,width+8,height,4.6)
    box(root,wood,0,height,z,width+8,.56,4.7)
    for(let x=-half;x<half;x+=1.61){
     if(Math.abs(x)<9*k)continue
     const y=height+rand()*.5
     tube(root,choose(hues),x,y+.6,z,.68,1.2,.44,6)
     leaf(root,choose([0xf6a363,0xffca93,0x9b5445]),x,y+1.55,z,.65)
     leaf(root,choose([timber,gold,dark,blue,red]),x,y+1.91,z-.11,.72,.52,.74)
    }
   }
   const royal=model(0,37,k)
   box(royal,red,0,5,0,17,10,3)
   box(royal,0x792445,0,6,2,15,7,1)
   for(const s of [-1,1]){
    tube(royal,gold,s*7.5,6,4,.39,12)
    flag(royal,7.5*s,11,4,blue,1.3)
    ball(royal,red,s*6.36,7,3.4,1.14,4.6,1,0,0,s*.19)
   }
   for(let j=-5;j<=5;j++){
    box(royal,j%2?red:0xfcbd37,j*1.5,11.3-.4*Math.abs(j),1,1.63,1.5,7.8,0,0,-Math.sign(j)*.265)
    ball(royal,j%2?red:gold,j*1.5,10.73-.4*Math.abs(j),4.7,.81,1,.5)
   }
   flag(movingPart(royal),0,12,0,red,1.5)
   // A crowned spectator in the centre of the balcony.
   ball(royal,violet,0,4.7,3.63,2.02,1.58,1.12)
   for(const s of [-1,1])ball(royal,gold,s*1.55,5.41,4,.54)
   ball(royal,0xffac78,0,7,3.55,1.39)
   for(const s of [-1,1])ball(royal,dark,s*.51,7,4.82,.13,.21,.1)
   ball(royal,cream,0,6.18,4.1,1.11,.85,1.01)
   tube(royal,gold,0,8.17,3.55,1.39,.81,1.58)
   for(let j=-2;j<=2;j++)tube(royal,gold,j*.63,8.87,4.65-.14*j*j,.45,1,0,5)
   box(royal,gold,0,4.6,5,17,.55,1.3)
   box(royal,red,0,2.32,5,17,4.2,.82)
   shield(royal,0,2.66,5.7,blue,2.4)
   for(let x=13*k;x<half+3;x+=13)for(const s of [-1,1])flag(root,x*s,8,ground(31),x%2<1?red:blue,1.6)
   rail(-half-1,half+1,39,3.35,true)
   // Parallel lists with a dividing rail. Opposite passes are offset in depth.
   for(const j of [-1,1]){
    const row=j<0?46:53
    const run=half+5
    const rider=model(0,row,Math.min(1.76,k*1.41),0,(o,t)=>{
     const phase=(t*.19+.25)%2
     const x=phase<1?phase:2-phase
     o.position.x=j*(1-x*2)*run
     o.rotation.y=j*Math.asin(Math.max(-1,Math.min(1,-12*sin(phase*PI))))
    })
    foreground(rider,k*4.5,k*1.96)
    horse(rider,j===1?red:blue,j===1?0x8e4423:0xffe3ad,true)
   }
   rail(-half-1,half+1,48.8,1.47)
   rail(-half-2,half+2,57,2.4,true)
   for(let i=0;i<width*2;i++){
    const row=41+rand()*40
    leaf(root,choose([0xf6c57a,0xd2904e]),(rand()-.5)*width,.01,ground(row),.45+rand()*.94,.04,.41)
   }
   // Practice range and sparring ring.
   const scale=Math.min(2.62,width/29)
   const archerX=-width*.257,rangeCount=Math.max(1,Math.floor(width/48))
   for(let i=0;i<rangeCount;i++)target(-half+scale*(2.55+i*4.5),65,scale,.34)
   const targetX=-half+scale*(2.55+(rangeCount-1)*4.5)
   const yaw=Math.atan2(targetX-archerX,-8*depth)
   const archer=model(archerX,73,scale,yaw)
   foreground(archer,scale*1.5,scale)
   person(archer,green,'bow')
   const arrow=batch(actors,0,0,0,(o,t)=>{
    const u=(t*3/(2*PI)+.67)%1
    const f=Math.min(1,u*5)
    o.visible=u<.48
    o.position.set(archerX+(targetX-archerX)*f,(2.22+.49*f)*scale+1.4*sin(f*PI),ground(73-8*f))
    o.rotation.set(.41*(f-.5),yaw,0,'YXZ')
   })
   box(arrow,timber,0,0,-1.27,.14,.14,2.54)
   box(arrow,red,0,0,-2.41,.15,.6,.67)
   for(const s of [-1,1]){
    const g=model(width*.267+2.05*s*scale,72+s,scale,-1.05*s)
    foreground(g,scale*1.6,scale)
    person(g,s===1?red:blue,'sword',s===1?0:PI)
   }
   // A mounted marshal watches the range, with tented armouries on wide screens.
   if(!location.walker){
    const marshal=model(0,69,Math.min(2.42,width/28),.86)
    foreground(marshal,scale*2.3,scale*1.9)
    horse(marshal,teal,0x9d4b28)
    const guard=batch(marshal,0,2.61,0)
    guard.scale.setScalar(.93)
    person(guard,teal,'ride')
    shield(marshal,-1.32,3.68,.42,violet,1.38)
    flag(marshal,-1.05,2.3,-.9,violet,2.34)
   }
   if(width>84){
    const tent=model(width*.424,66,1.29,-.33)
    tube(tent,cream,0,3.31,0,6,6.62,6,12)
    tube(tent,blue,0,9.61,0,7.28,6,.75,12)
    tube(tent,gold,0,6.61,0,7.42,.46,7.42,12)
    box(tent,navy,0,2.85,5.73,4.5,5.7,.62)
    flag(tent,0,12.61,0,red,1.31)
    barrel(tent,-5.55,5.43,1.2)
    shield(tent,4.35,2.19,5.93,red,2.3)
    for(const side of [-1,1]){
     const rack=model(side*width*.14,65,1.65)
     barrel(rack,0,0,1.33)
     for(let i=-1;i<=1;i++){
      beam(rack,timber,.44*i,2,0,.9*i,5.36+i,0,.077)
      tube(rack,steel,.9*i,5.99+i,0,.32,1.33,0,4)
     }
     shield(rack,1.64,1.47,.92,side>0?blue:red,1.6)
    }
   }
   for(const side of [-1,1]){
    const group=model(side*width*.398,86,scale,-side*.35)
    barrel(group,-1,0,1.08)
    for(let i=-1;i<=1;i++)sword(group,-1+i*.55,1.4,0,1.4)
    shield(group,1,1.65,1,side<0?red:blue,1.9)
    shield(group,3,1.3,1.4,teal,1.4)
    flag(group,1.5*side,0,-2,side<0?red:blue,side<0?1.71:2.24)
    rail(side<0?-half-2:width*.18,side<0?-width*.18:half+2,82,3.9)
    for(let i=0;i<width/22;i++){
     const rack=model(side*(width*.156+i*5.2),85+i%2*1.27,1.63)
     if(i%2)barrel(rack,0,0,1.44)
     else shield(rack,0,1.32,0,choose(hues),1.61)
    }
    for(let x=half;x>width*.14;x-=3) bush(x*side,96+rand()*4,2+rand()*3)
   }
  }
  function windowBox(g,x,y,z){
   box(g,timber,x,y,z,1.8,2,.3)
   box(g,0xffc541,x,y,z+.16,1.42,1.66,.12)
   box(g,timber,x,y,z+.26,.16,1.77,.12)
   box(g,timber,x,y,z+.26,1.7,.16,.12)
   box(g,wood,x,y-.96,z+.25,2.2,.26,.69)
  }
  function cottage(x,row,k,yaw,type,roof){
   const g=model(x,row,k,yaw),open=type==='stable'||type==='forge'
   box(g,stone,0,.39,0,10.42,.78,6.4)
   box(g,cream,0,3,-.5,10,5.5,open?3:7)
   if(open)box(g,dark,0,2.73,1,9.71,4.96,.3)
   for(const side of [-1,1]){
    box(g,timber,4.7*side,3.1,3.12,.58,6,.52)
    beam(g,timber,4.7*side,3.11,3.1,2.6*side,5.4,3.1,.26)
    if(!open)windowBox(g,3*side,2.94,3.14)
   }
   if(!open){
    box(g,timber,0,1.83,3.26,2.96,3.64,.4)
    disc(g,timber,0,3.52,3.26,1.48,.4)
    disc(g,wood,0,3.45,3.54,1.16)
    box(g,wood,0,1.71,3.54,2.32,3.42,.23)
    for(const y of [.8,2.6])box(g,timber,0,y,3.73,2.46,.21,.15)
    ball(g,gold,.78,1.74,3.81,.17)
   }
   box(g,timber,0,5.45,0,10.6,.55,7.6)
   // Layered overhanging tile courses on a steep gable.
   for(let j=0;j<8;j++)box(g,cream,0,5.75+j*.55,0,10-j*1.23,.59,6.61)
   box(g,timber,0,7.55,3.44,.4,4.41,.38)
   windowBox(g,0,7.41,3.66)
   for(const s of [-1,1]){
    box(g,timber,s*2.84,7.89,0,8.04,.64,8.55,0,0,-s*.74)
    for(let j=0;j<5;j++){
     const cx=(5.16-j*1.12)*s,cy=6.09+j*1.03
     box(g,roof,cx,cy,0,1.88,.57,8.93,0,0,-s*.74)
     for(let q=-3;q<=3;q++)box(g,roof,cx+s*.12,cy+.2,q*1.23,1.7,.42,1.14,0,0,-s*.74)
    }
   }
   box(g,roof,0,10.63,0,1.09,.84,9.17)
   if(type==='home'||type==='forge'){
    box(g,stone,3.26,9,-.9,1.47,5.5,1.46)
    box(g,timber,3.26,11.61,-.9,1.88,.67,1.81)
    const chimney=movingPart(g)
    for(let i=0;i<3;i++){
     const smoke=batch(chimney,3.26,12,-.9,(o,t)=>{
      const a=(i/3+t*.32)%1
      o.position.set(3.26+2*a*a,12+4.6*a,-.9)
      o.scale.setScalar(.94*sin(a*PI)+.01)
     })
     leaf(smoke,0xfff5e3,0,0,0,1)
    }
   }
   if(type==='inn'){
    box(g,timber,4.5,6,4,4,.31,.42)
    box(g,timber,6,5.24,4,.2,1.4,.2)
    disc(g,gold,6,3.92,4,1.55)
    disc(g,0x81302b,6,3.92,4.15,1.36)
    disc(g,cream,6.56,3.93,4.36,.47)
    disc(g,timber,6.56,3.93,4.49,.28)
    box(g,gold,5.83,3.8,4.55,1.04,1.3,.31)
    for(let j=-1;j<2;j++)ball(g,cream,5.85+.38*j,4.49,4.58,.36)
    barrel(g,-3.4,4.16,1)
    barrel(g,3.5,4.215,.92)
   }
   if(type==='stable'){
    const pony=batch(g,0,0,2.31)
    pony.scale.setScalar(.92)
    horse(pony,red,0xc87532)
    for(const s of [-1,1])box(g,gold,s*3.3,1.25,3,2.47,2.5,2.86)
    for(const y of [1,2])box(g,wood,0,y,4.36,10,.53,.34)
   }
   if(type==='forge'){
    box(g,iron,1.62,2.2,1.34,4.67,4.45,2.17)
    box(g,0xb22420,1.62,1.69,2.5,3.28,3,.29)
    const hearth=movingPart(g)
    for(let i=-2;i<3;i++){
     const flame=batch(hearth,1.6+i*.54,.2,2.94,(o,t)=>o.scale.y=.92+.33*sin(10*t+i*3))
     tube(flame,orange,0,1,0,.68,2.84,0,6)
     ball(flame,0xffdf22,0,.58,.42,.37,1.2,.43)
    }
    box(g,iron,-2,1,4,1.6,1.94,1.74)
    box(g,navy,-2,2.1,4,3.58,.82,1.32)
    sword(g,-1.91,2.48,4,1)
   }
   return g
  }
  function market(x,row,k){
   const g=model(x,row,k,-.23)
   for(const s of [-1,1])box(g,timber,s*4.8,3,0,.44,6,.44)
   for(let j=-4;j<=4;j++){
    const c=j%2?cream:red
    box(g,c,j*1.25,6,0,1.27,.27,7.42,.22)
    ball(g,c,j*1.25,5.16,3.55,.62,.73,.34)
   }
   box(g,wood,0,1.05,2,10,2,2.44)
   for(let j=-3;j<=3;j++){
    box(g,timber,j*1.36,2.1,2.13,1.31,.5,2.11)
    for(let p=0;p<6;p++)ball(g,[green,red,gold][(j+3)%3],j*1.36-.32+(p%2)*.66,2.54,1.5+Math.floor(p/2)*.62,.35)
   }
   const vendor=batch(g,0,.49,-.6)
   vendor.scale.setScalar(.93)
   person(vendor,violet,'idle')
   barrel(g,-5.42,2.91,1)
  }
  function village(){
   const k=Math.min(1.91,width/32)
   // Road, stepping stones, a ring of distant cottages and a working mill.
   const pathWidth=Math.min(width*.144,14)
   function path(x,row,r,stretch){
    part(root,'path',()=>new T.CylinderGeometry(1,1,1,24),0xf1bc73,x,.03,ground(row),r,.047,stretch*depth)
   }
   for(let i=0;i<17;i++){
    const row=32+5*i
    path(2*sin(i*.84),row,pathWidth+rand()*2,12)
   }
   for(const y of [43,64,83]){
    for(let x=-half;x<half+3;x+=6)path(x,y+sin(x*.16),12,3.6+rand()*1.7)
    path(0,y,pathWidth+3,9)
   }
   for(let i=0;i<width*3;i++){
    const x=(rand()-.5)*width,y=34+rand()*66
    const road=Math.abs(x)<pathWidth||[43,64,83].some(a=>Math.abs(y-a)<4)
    if(road){
     const size=.26+rand()*.7
     tube(root,choose([0xe1a368,0xf5cf89,0xffdd97]),x,.072,ground(y),size,.048,size,6)
    }else leaf(root,choose(foliage),x,.22,ground(y),.36,.65,.34)
   }
   if(width>83)for(const s of [-1,1])for(const y of [37,57,77]){
    const offset=s*(pathWidth+6)
    tree(offset,y,1.32)
    for(let i=-2;i<=2;i++)bush(offset+i*1.86,y+2,1.38)
    rail(offset-6,offset+6,y+3.5,2.08)
   }
   for(let x=-half-3;x<half+3;x+=8)if(Math.abs(x+width*.09)>6)tree(x,32+rand()*2,.76+rand()*.85)
   for(const s of [-1,1])tower(s*width*.29,30,1.12,blue)
   const mill=model(-width*.092,32,.91)
   tube(mill,cream,0,4.6,0,3,9.2,1.94)
   tube(mill,red,0,10.63,0,2.67,3.4,0)
   const wind=batch(movingPart(mill),0,8,3.2,(o,t)=>o.rotation.z=.3+t*.67)
   ball(wind,gold,0,0,.4,.74)
   for(let j=0;j<4;j++){
    const blade=batch(wind)
    blade.rotation.z=j*PI/2
    box(blade,timber,0,3,0,.29,6,.32)
    box(blade,cream,-.72,4.31,0,1.19,3.66,.22)
    for(let i=0;i<4;i++)box(blade,wood,-.72,2.65+i*1.11,.15,1.4,.14,.12)
   }
   if(location.supporters){
    const {coat,count}=location.supporters
    for(let j=0;j<count;j++){
     const x=(j-(count-1)/2)*k*2.24
     const fan=model(x,59,k*.83,.15*(2-j),(o,t)=>o.position.y=.46*Math.abs(sin(3*t+j)))
     foreground(fan,k,k*.77)
     person(fan,coats[coat],'salute',j)
    }
   }
   // Gate to the alley, set back from the crossroads.
   const gate=model(0,46,k*.81)
   box(gate,iron,0,4,0,10,8,3)
   box(gate,navy,0,2.33,1.62,5.1,4.65,.45)
   disc(gate,navy,0,4.56,1.62,2.55,.49)
   for(let j=0;j<9;j++)box(gate,stone,3.15*cos(j*PI/8),4.56+3.15*sin(j*PI/8),2,1.1,1.04,.88,0,0,j*PI/8)
   for(const s of [-1,1])for(let j=0;j<4;j++)box(gate,stone,s*3.15,.61+1.12*j,2,1.16,1.04,.97)
   for(let j=-2;j<=2;j++)box(gate,stone,j*2.16,8.6,0,1.4,1.5,3)
   for(const s of [-1,1]){
    for(let x=width*.43;x<half+4;x+=4)for(const y of [40,56,75])tree(s*x,y,1.3+rand()*.7,y===75)
    for(let x=half*.4;x<half+3;x+=2.9)for(const y of [47,68,91])bush(x*s,y+rand()*2,1.35+rand()*1.18)
    if(width>95)for(let x=width*.37;x<half+4;x+=14)for(const y of [36,57,77])cottage(x*s,y,1.24,-s*.35,'extra',choose([red,orange,blue]))
   }
   cottage(-width*.297,39,k*.79,.33,'home',orange)
   cottage(-width*.313,59,k,.39,'inn',red)
   cottage(width*.316,59,k,-.37,'forge',0x2866ac)
   cottage(-width*.323,79,k,.32,'stable',0xdd8824)
   market(width*.307,78,k*1.16)
   rail(width*.154,width*.45,34,2.38)
   for(const x of [.225,.36])target(width*x,41,k*.93,-.39)
   flag(root,width*.414,0,ground(39),red,2.61)
   const well=model(0,69,k*.96)
   tube(well,stone,0,1.16,0,2.49,2.32)
   tube(well,teal,0,2.33,0,2.26,.12)
   for(let i=0;i<12;i++)box(well,cream,2.26*sin(i*PI/6),2.41,2.26*cos(i*PI/6),1.19,.65,.81,0,i*PI/6)
   for(const s of [-1,1]){
    box(well,timber,s*2.32,3.6,0,.39,7,.4)
    box(well,red,s*1.64,7,0,4.02,.62,5.37,0,0,-s*.51)
   }
   for(const [x,y,c,d] of [[-.09,55,blue,1],[.12,60,red,-1],[-.084,81,teal,-1],[.076,76,gold,1]]){
    const villager=model(width*x,y,k*.87,0,(o,t)=>{
     const a=t*.91+y
     o.position.x=Math.sign(x)*Math.min(width*Math.abs(x),10)+1.42*d*cos(a)
     o.position.z=ground(y+4.4*sin(a))
     o.rotation.y=Math.atan2(-d*sin(a),3*cos(a))
    })
    foreground(villager,k*1.16,k*.76)
    person(villager,c,'walk',y)
   }
   for(const s of [-1,1]){
    tree(half*s,96,k*1.4)
    for(const y of [43,63,82]){
     const lamp=model(width*.16*s,y,k)
     tube(lamp,timber,0,2,0,.14,4.2)
     box(lamp,gold,0,4.51,0,.86,1.18,.86)
     tube(lamp,iron,0,5.38,0,.94,.68,.13,4)
     tube(lamp,iron,0,3.92,0,.65,.28,.65,4)
     bush(width*.16*s,y+1,1.12)
    }
   }
  }
  let move
  if(town||location.place==='lists'){
   landscape()
   if(town)village()
   else arena()
   if(location.walker){
    const size=Math.min(2.24,width/27)
    const g=model(0,64,size)
    foreground(g,size*1.17,size*.83)
    // A bright ring keeps the player's feet distinct from the crowd.
    for(let j=0;j<16;j++){
     const a=j*PI/8,b=a+PI/8
     beam(g,0xffec61,1.32*cos(a),.08,1.32*sin(a),1.32*cos(b),.08,1.32*sin(b),.085)
    }
    const start=animations.length
    person(g,coats[location.walker.coat],'walk',0,location.walker)
    const joints=animations.splice(start)
    move=pose=>{
     if(pose.x==null)return
     g.position.set((pose.x/100-.5)*width,0,ground(pose.y))
     g.rotation.y=pose.yaw
     for(const joint of joints)joint(pose.step,pose)
    }
   }
  }else{
   const kit={T,actors,foreground,shadowOf,angle,width,half,depth,ground,scene,sun,root,batch,model,animations,rand,choose,
    box,tube,disc,beam,ball,leaf,flag,tree,bush,tower,cottage,market,rail,barrel,blazon,shield,person,sword,horse,target,
    red,blue,navy,gold,cream,timber,wood,dark,stone,iron,steel,green,teal,violet,orange,hues,foliage}
   if(location.place==='match')move=matchScene(kit,location)
   else move=careerScene(kit,location)
  }
  seal(root)
  if(actors){
   seal(actors)
   if(shadows.length){
    const shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false})
    for(const spot of shadows)spot.children[0].material=shade
    material.addEventListener('dispose',()=>shade.dispose())
   }
  }
  for(const geometry of shapes.values())geometry.dispose()
  return {scene,sun,animations,material,move,root,actors,contacts}
 }
 function action(next){
  if(context.place!=='match'||!view||renderer.getContext().isContextLost())return false
  state=next
  return true
 }
 function clash(player,opponent){
  if(context.place==='pit')state={player,opponent,at:elapsed}
 }
 function cheer(){
  if(context.place==='match'&&!motion.matches)cheeredAt=elapsed
 }
 function currentPose(){
  return context.place==='match'&&view&&state.t!=null?state:null
 }
 function walk(pose){
  if(context.walker)state=pose
 }
 return {show,stop,action,clash,cheer,currentPose,walk}
})()
