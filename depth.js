// A rear-view rig in the foreground, with track objects projected toward
// the horizon. All coordinates use the same logical pixels as the arenas.
function chaseView(c,art,coat,i){
 const {poly,rect,disc,line,field,ink,gold,white,brown,steel,silver,shadow}=art
 const fur=breeds[mount(i)?.type]?.color||brown
 const dark='#10122b',rim='#fff7d2'
 function plate(x,y,w,h){
  c.save();c.translate(x,y);c.scale(w/10,h/10)
  poly(steel,[-10,5,-9,-4,-5,-9,4,-10,9,-6,10,4,6,9,-6,9])
  poly(silver,[-9,-2,-5,-8,4,-9,8,-4,8,1,-3,3],null)
  line(-6,-6,3,-8,'#fff',2)
  line(-8,5,8,5,gold,1.5)
  c.restore()
 }
 function limb(x,y,X,Y){
  const elbowX=x*.48+X*.52,elbowY=(y+Y)/2+8
  for(const [color,width] of [[dark,11],[steel,8],[silver,4]]){
   line(x,y,elbowX,elbowY,color,width)
   line(elbowX,elbowY,X,Y,color,width)
  }
  plate(elbowX,elbowY,5,5)
  plate(X,Y,6,6)
 }
 function back(x,y,size,t,lean=0){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(lean)
  const flutter=2*Math.sin(t*6)
  // Mantle with a stitched gold border and embroidered crown.
  poly(coat,[-16,1,-25,30,-33+flutter,54,-12,49,10,54,28+flutter,50,20,8,13,0])
  poly('#1b103f70',[-12,3,-27+flutter,49,-10,44,-5,17,1,44,12,49,9,26,22,46,15,5],null)
  line(-15,5,-28+flutter,47,gold,2);line(14,6,23+flutter,47,gold,2)
  poly(gold,[-9,20,-4,24,0,18,4,24,9,20,6,30,-6,30],ink,1)
  rect(-6,30,12,1,rim)
  plate(-16,5,10,9);plate(16,5,10,9)
  if(!art.helm(true,-21,-30,40,37)){
   poly(steel,[-14,1,-15,-16,-10,-23,4,-25,13,-19,15,-4,9,3,-4,5])
   poly(silver,[-13,-12,-11,-20,-4,-23,4,-24,11,-18,12,-12,1,-9],null)
   poly('#373861',[-13,-9,0,-6,13,-9,13,-4,-1,0,-12,-3],null)
   line(-10,-18,1,-21,'#ffffff',2)
   line(-1,-23,0,3,'#474578',3)
   line(0,-23,1,3,gold,1.5)
   for(const d of [-1,1]){disc(d*10,-6,2,ink);disc(d*10,-6,1,gold)}
  }
  poly(coat,[2,-28,-2,-37,-11,-42,-24,-40+flutter,-34,-30+flutter,-26,-32+flutter,-30,-25+flutter,-15,-31+flutter,-8,-34,-3,-27])
  poly('#fff5c35c',[-2,-34,-11,-39,-28,-34+flutter,-23,-39+flutter,-11,-41],null)
  line(-22,-38+flutter,-13,-40,'#ffddae',1)
  line(-24,-31+flutter,-15,-35,'#26163666',2)
  rect(-4,-29,7,2,gold)
  c.restore()
 }
 function rider(x,y,t,lean,running){
  const step=running?t*16:0,bob=2*Math.sin(step)
  shadow(x,y+4,32)
  c.save();c.translate(x,y+bob);c.rotate(lean*.5)
  for(const d of [-1,1]){
   poly(fur,[d*4,-31,d*5,-47,d*12,-39,d*11,-30])
   const foot=d*10+Math.cos(step)*3
   line(d*12,-14,foot,3+d*Math.sin(step)*6,ink,8)
   line(d*12,-14,foot,1+d*Math.sin(step)*6,fur,5)
  }
  poly(fur,[-19,-16,-18,-26,-10,-33,8,-34,19,-25,20,-14,13,-6,-11,-5])
  poly('#44153677',[-18,-20,0,-13,17,-22,18,-13,12,-7,-11,-6],null)
  line(-16,-16,-12,-12,'#fff09b88',2)
  poly(ink,[-4,-17,5,-16,4,-6,9*Math.sin(step),8,-5,-3])
  back(0,-43,.68,t,lean)
  c.restore()
 }
 function course(t,distance){
  field(t)
  poly('#c98045',[128,111,192,111,360,180,-40,180],null)
  poly('#efb762',[133,111,187,111,327,180,-7,180],null)
  for(let j=0;j<55;j++){
   const f=((j*13+distance*8)%55)/55,z=f*f
   const x=160+(j*47%120-60)*(.42+z*2)
   rect(x,111+69*z,1+4*z,.55+z,j%3?'#ab553850':'#fff8af99')
  }
  for(const d of [-1,1]){
   line(160+10*d,111,160+51*d,180,'#d8914a',2)
   for(let n=0;n<14;n++){
    const z=((n+distance*3)%14)/14,p=z*z
    const x=160+d*(32+151*p),y=111+69*p
    rect(x-d*28*p,y,2+8*p,1+p,n%2?'#ffe49999':'#8e4b3366')
    if(n%4===0){
     const h=16+61*p
     line(x,y,x,y-h,ink,1+3*p)
     poly(d===1?'#144993':'#ab183a',[x,y-h,x-d*h*.41,y-h*.83,x,y-h*.68],gold,1)
    }
    rect(x,y-6-22*p,1+4*p,6+22*p,ink)
    rect(x,y-5-22*p,1+2*p,5+22*p,brown)
   }
   line(160+d*32,107,160+d*184,158,ink,4)
   line(160+d*32,106,160+d*184,157,'#e89746',2)
  }
 }
 function archery(t,x,y,draw){
  const dx=(x-160)*.10,hand=86+dx
  limb(44,150,hand,119)
  for(const d of [-1,1]){
   line(hand,119,hand-7,119+32*d,ink,6)
   line(hand,119,hand-7,119+32*d,'#da8f32',3)
   line(hand-7,119+32*d,hand-20*draw,129,white)
  }
  line(hand-20*draw,129,hand+18,114+(y-80)*.13,ink,3)
  line(hand-20*draw,129,hand+18,114+(y-80)*.13,gold,1)
  back(38+dx*.45,146,1.12,t,.09+dx/130)
 }
 function axe(x,y){
  line(x-19,145,x,y,ink,9);line(x-19,145,x,y,brown,6)
  poly(silver,[x-12,y-10,x-4,y-6,x+10,y-7,x+12,y+11,x+4,y+15,x-10,y+12,x-6,y+4,x-12,y+2])
  poly(steel,[x-8,y-6,x+8,y-5,x+9,y+5,x-4,y+7,x-4,y],null)
  line(x-7,y+11,x+6,y+13,'white',2)
  disc(x,y,3,ink);disc(x,y,2,gold)
 }
 return {back,limb,rider,course,archery,axe}
}
