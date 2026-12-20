// All positions are in the original 320 × 180 game space. Render at double
// resolution for fine armour detail without changing aiming or collisions.
const stages=['art/country.webp','art/festival.webp','art/helms.webp','art/twilight.webp'].map(src=>{
 const image=new Image()
 image.src=src
 return image
})
function scenery(c,i,rank){
 c.scale(2,2)
 const ink='#201934',red='#db243a',gold='#ffca31',white='#fff7cf',brown='#99482a',blue='#2455c1',green='#19b467'
 const steel='#7385ae',silver='#c1d9f4',glint='#f6ffff',brass='#bb651f'
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 function rect(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)
 }
 function poly(fill,points,stroke=ink,width=1.5){
  c.beginPath()
  for(let n=0;n<points.length;n+=2)c.lineTo(points[n],points[n+1])
  c.closePath()
  c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}
 }
 function line(x,y,X,Y,color,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()
 }
 function disc(x,y,r,color){oval(x,y,r,r,color)}
 function shadow(x,y,w){oval(x,y,w,4,'#6020395e');oval(x,y,w*.7,2,'#45132f63')}
 // Painted target, brass studs and end grain. Cache the rings once per game.
 let targetArt
 function targetFace(x,y,r){
  if(!targetArt){
   targetArt=document.createElement('canvas')
   targetArt.width=targetArt.height=144
   const b=targetArt.getContext('2d')
   b.translate(72,72)
   function circle(radius,fill){
    b.beginPath();b.arc(0,0,radius,0,2*Math.PI);b.fillStyle=fill;b.fill()
   }
   b.save()
   b.translate(3,4);circle(66,ink);circle(64,'#86452c')
   b.restore()
   circle(66,ink);circle(63,'#c7813b');circle(59,'#643028')
   circle(57,'#ffdf9f');circle(46,'#921633');circle(44,red)
   circle(35,'#ffedc4');circle(24,'#a81830');circle(22,red);circle(12,ink);circle(10,gold)
   b.save()
   for(let j=0;j<96;j++){
    b.rotate(2.4)
    b.strokeStyle=j%2?'#42112325':'#fff9c63d';b.lineWidth=1
    b.beginPath();b.arc(0,0,j%61+2,0,.7+j%4*.4);b.stroke()
   }
   b.restore()
   const shade=b.createLinearGradient(-22,-64,25,58)
   shade.addColorStop(0,'#fff4c589');shade.addColorStop(.39,'#ffcb8a00');shade.addColorStop(1,'#560e2f54')
   circle(64,shade);circle(3,ink)
   for(let j=0;j<8;j++){
    b.rotate(Math.PI/4)
    b.fillStyle=ink;b.fillRect(-2,-63,5,5)
    b.fillStyle=white;b.fillRect(-2,-63,3,3)
   }
  }
  c.drawImage(targetArt,x-r*1.09,y-r*1.09,r*2.18,r*2.18)
 }
 function sparks(x,y,f){
  if(still||f<=0||f>1)return
  for(let k=0;k<14;k++){
   const h=k*2.4,d=(8+k%4*7)*Math.sqrt(f)
   const X=x+Math.cos(h)*d,Y=y+Math.sin(h)*d+f*f*7
   line(X,Y,X+(x-X)*.26,Y+(y-Y)*.26,k%2?white:gold,2.5*(1-f))
  }
 }
 // Keep the original playable drawing path when WebGL is unavailable.
 function live(pose){
  if(!districts3D.action(pose||{}))return false
  c.clearRect(0,0,320,180)
  return true
 }
 function label(str,x,y,color=white,bg=ink){
  c.save()
  c.textAlign='center';c.font='700 12px Fredoka, sans-serif'
  c.lineJoin='round';c.lineWidth=3.4
  c.strokeStyle=bg;c.strokeText(str,x,y)
  c.fillStyle=color;c.fillText(str,x,y)
  c.restore()
 }
 function meter(x,y,value,color,w=80){
  rect(x-1,y-1,w+2,10,ink);rect(x,y,w,8,'#eca846');rect(x+1,y+1,w-2,6,ink)
  const size=(w-4)*Math.max(0,Math.min(value/100,1))
  rect(x+2,y+2,size,4,color);rect(x+2,y+2,size,1,'#ffffff88')
  for(let j=1;j<10;j++)rect(x+2+(w-4)*j/10,y+2,.6,4,'#090a2544')
 }
 const race=i===4,stands=i===1,evening=i===2||i===3
 const image=stages[evening?3:+stands]
 // Cache the scaled backdrop. Only the racing camera pans along the track.
 const bg=document.createElement('canvas')
 bg.width=race?850:640;bg.height=360
 let painted=false
 function field(t,scroll=0){
  if(!painted&&image.naturalWidth){
   const b=bg.getContext('2d')
   b.imageSmoothingQuality='high'
   const half=image.naturalHeight/2
   const [top,height]=evening?[i===3?half+2:0,half-2]:stands?[0,image.height]:race?[625,629]:[0,623]
   b.drawImage(image,0,top,image.width,height,0,0,bg.width,bg.height)
   const light=b.createLinearGradient(0,0,0,bg.height)
   light.addColorStop(0,['#a3462859','#ffcc1826','#2682f659','#6826ba88'][rank]||'#ed91451a')
   light.addColorStop(.54,'#fff5aa11')
   light.addColorStop(.80,'#88415a08')
   light.addColorStop(1,'#3116426e')
   b.fillStyle=light;b.fillRect(0,0,bg.width,bg.height)
   if(rank>0){
    for(const x of [33,bg.width-33]){
     b.fillStyle=['',red,blue,'#771652'][rank]
     b.fillRect(x-16,0,32,71)
     b.fillStyle=gold
     b.fillRect(x-16,64,32,5)
     b.font='bold 27px sans-serif'
     b.textAlign='center'
     b.fillText(['','✦','⚜','♛'][rank],x,45)
    }
   }
   painted=true
  }
  if(painted)c.drawImage(bg,-Math.round(scroll*.22)/2,0,bg.width/2,180)
  else{rect(0,0,320,180,'#87ccf8');rect(0,118,320,62,'#ecab59')}
  if(race)for(let n=0;n<40;n++)rect((n*123+1360-scroll)%340-10,122+n*17%45,3+n%5,1,n%3?'#b5633c66':'#fff3ac99')
  if(still)return
  for(let n=0;n<22;n++){
   const x=(n*57+t*7)%328-4,y=8+(n*53+t*8)%110+Math.sin(t*2+n)*3
   if(evening){
    rect(x,125-y,1.5,1+n%2,n%2?'#ffdb55ee':'#ff6835bc')
    continue
   }
   rect(x,y,stands?2.5:1.5,1.5,stands?[gold,red,white][n%3]:'#fff6a5bb')
  }
 }
 function helm(back,x,y,w,h){
  const source=stages[2]
  if(!source.naturalWidth)return false
  const half=source.naturalWidth/2
  c.drawImage(source,back?half:0,0,half,source.naturalHeight,x,y,w,h)
  return true
 }
 function knight(x,y,dir,color,pose=0,t=0,riding=false,lean=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
  const wave=still?0:Math.sin(7*t)*2
  if(!riding)shadow(0,0,17)
  c.rotate(lean)
  // Cloak, vambraces and greaves.
  poly(color,[-6,-29,-16,-23,-22,-19+wave,-19,-18,-25,-11+wave,-17,-10,-14,-7+wave,-5,-10,0,-23])
  poly('#340e426e',[-6,-27,-14,-17,-20,-13+wave,-13,-14,-15,-9,-4,-10],null)
  line(-18,-12+wave,-7,-14,gold)
  if(!riding)for(const d of [-1,1]){
   c.save();c.scale(d,1)
   poly(steel,[1,-12,8,-13,9,-5,12,-3,12,0,3,0,2,-4])
   rect(3,-10,5,2,silver);rect(5,-7,2,3,glint);rect(3,-2,9,2,ink)
   c.restore()
  }
  poly(color,[-9,-26,3,-29,8,-24,7,-17,10,-10,1,-8,-10,-11,-8,-18])
  rect(-7,-22,4,11,'#270d405e');rect(1,-24,2,14,gold)
  rect(-8,-16,16,3,ink);rect(0,-16,4,3,gold);rect(1,-15,2,1,brass)
  if(riding){
   poly(steel,[-6,-14,1,-14,4,-9,3,-3,7,-2,7,1,-2,1,-4,-6,-7,-9])
   rect(-3,-10,5,3,silver);rect(-2,-5,5,1,gold)
  }
  poly(steel,[-12,-23,-10,-28,-5,-29,0,-25,-1,-20,-9,-19])
  rect(-10,-25,8,3,silver);rect(-8,-26,5,2,glint);rect(-10,-21,8,1,gold)
  // Articulated arm connects the gauntlet to each weapon.
  const hand=-19+pose
  line(5,-24,13,hand,ink,8);line(5,-24,13,hand,steel,5)
  line(6,-25,13,hand-1,silver,2)
  disc(13,hand,4,ink);disc(13,hand,3,steel);rect(11,hand-2,5,2,silver)
  // Great helm, plume and hinged visor.
  c.translate(0,Math.round(wave*.35))
  poly(color,[1,-41,-1,-48,-7,-51,-14,-50,-20,-44+wave,-14,-45+wave,-16,-41+wave,-9,-45,-4,-44,-3,-40])
  line(-13,-48,-6,-49,'#fff6b481',1.5)
  poly('#fff4d04a',[-2,-46,-8,-49,-16,-47+wave,-11,-50,-6,-50],null)
  if(helm(false,-13,-46,27,24)){c.restore();return}
  rect(-4,-45,6,4,ink);rect(-3,-45,4,3,gold)
  poly(steel,[-10,-30,-10,-38,-6,-42,3,-42,8,-38,9,-27,3,-24,-6,-25])
  poly(silver,[-7,-34,-7,-38,-4,-41,3,-41,7,-37,7,-35],null)
  rect(-5,-39,4,2,glint);rect(1,-41,2,6,gold)
  poly(silver,[-4,-35,9,-36,10,-28,6,-24,-2,-26])
  poly(steel,[-3,-31,6,-31,6,-25,-2,-27],null)
  rect(-4,-35,14,4,ink);rect(1,-34,6,1,'#45517c')
  for(let n=0;n<3;n++)rect(n*2,-30,1,3,ink)
  rect(7,-30,2,3,glint);rect(-8,-35,4,4,ink);rect(-7,-34,2,2,gold)
  c.restore()
 }
 function horse(x,y,dir,color,t,hide=false,fur=brown,lift=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
  const step=t*16,bob=t?Math.round(Math.sin(step)*1.5):0
  const size=.77+Math.max(0,y+lift-120)*.006
  c.scale(size,size)
  shadow(0,lift/size,31)
  if(t&&!still&&lift<4)for(let j=0;j<6;j++){
   const f=(t*3+j/6)%1
   oval(-12-28*f,-1-f*(4+j),4*f+1,2*f+1,'#ffebaf88')
  }
  for(let n=0;n<4;n++){
   const rear=n%2===0,hip=rear?-14:13,phase=step+n*1.55
   const dx=t?Math.sin(phase)*10:n<2?5:-3
   const knee=hip+dx*.55+(rear?-3:3),foot=hip+dx,ground=t?-2-Math.max(0,Math.cos(phase))*7:-2
   for(const [shade,w] of [[ink,6],[n<2?'#582536':fur,3]]){
    line(hip,-21+bob,knee,-10+bob,shade,w)
    line(knee,-10+bob,foot,ground,shade,w-1)
   }
   rect(foot-2,ground-2,6,4,ink);rect(foot-1,ground-3,3,1,white)
  }
  c.translate(0,bob)
  poly(ink,[-17,-27,-25,-28,-34,-20-bob,-30,-20,-33,-14-bob,-24,-18,-20,-24])
  poly(fur,[-22,-19,-21,-26,-16,-30,10,-29,17,-39,24,-38,20,-20,16,-14,8,-12,-11,-13,-18,-14])
  poly('#360e3666',[-21,-20,-12,-18,7,-16,17,-19,15,-15,7,-13,-13,-14],null)
  line(-19,-26,-15,-28,'#ffcb8f99',2)
  poly('#30143260',[13,-31,16,-37,20,-35,15,-23,14,-17,7,-14],null)
  poly('#ffdc8d99',[10,-29,17,-39,15,-33,13,-27],null)
  line(-28,-20-bob,-25,-24,'#6a445b',1.5)
  poly(color,[-15,-29,10,-29,13,-17,0,-11,-14,-16])
  line(-13,-17,0,-13,gold,2);line(0,-13,11,-18,gold,2)
  for(const d of [-1,1]){
   const x=9*d-1
   poly(gold,[x-2,-22,x,-25,x+2,-22,x,-19],null)
   rect(x,-23,1,2,white)
  }
  if(!hide)knight(-2,-17,1,color,0,t,true)
  poly(ink,[9,-33,16,-42,21,-43,22,-38,17,-33,16,-29,12,-30,8,-27])
  poly(fur,[15,-28,19,-37,18,-45,23,-42,26,-41,34,-31,31,-26,26,-27,21,-32,19,-25],ink)
  poly('#59213766',[21,-34,27,-32,31,-27,26,-28],null)
  line(24,-40,32,-31,white,2);rect(22,-38,3,3,ink);rect(23,-38,1,1,white)
  rect(31,-31,2,2,ink);line(27,-27,32,-33,ink,2);line(19,-39,27,-30,ink,1)
  line(27,-29,18,-27,ink);line(18,-27,10,-35,ink);disc(26,-30,1.6,gold)
  c.restore()
 }
 function shield(x,y,color){
  c.save();c.translate(x,y)
  poly(gold,[-10,-10,0,-13,10,-10,9,4,5,10,0,13,-5,10,-9,4])
  poly(color,[-8,-8,0,-11,8,-8,7,4,0,11,-7,4],null)
  rect(-1.5,-9,3,17,white);rect(-7,-4,14,3,white)
  poly('#2a135452',[0,-11,8,-8,7,4,0,11],null)
  c.restore()
 }
 function sword(x,y,dir,angle,threat){
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle)
  poly(threat?'#ff7974':silver,[-3,-6,-2,-34,0,-40,3,-34,3,-6])
  poly(threat?red:steel,[0,-36,2,-33,2,-6,0,-6],null)
  rect(-2,-33,1,25,glint)
  rect(-7,-7,14,4,ink);rect(-6,-6,12,2,gold)
  disc(0,-5,2,brass);disc(0,-5,1,white);disc(0,4,2,gold)
  c.restore()
 }
 return {live,targetFace,sparks,helm,rect,line,disc,shadow,poly,label,meter,field,knight,horse,shield,sword,ink,red,gold,white,brown,blue,green,steel,silver}
}
