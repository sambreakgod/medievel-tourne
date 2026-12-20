// Trials share the arena clock, pause between attempts and report one raw
// score. The career layer charges once, after the last leg of a final.
function trialGame(i,{c,canvas,controls,buttons,status,end,tech,coat,art,drill,assist,weather}){
 const {rect,disc,line,poly,field,meter,label,knight,shield,sword,ink,white,red,gold,green,blue}=art
 const view=chaseView(c,art,coat,i),rank=drill?drill.difficulty*4:s.stats[i].rank
 const windowScale=weather&&weather!=='fair'?.94:1
 const count=drill?.count||[8,6,3,4,8][i]
 let active=false,clock=0,round=0,total=0,delay=0,feedback=''
 const keys=(names,act)=>'<div class="row">'+names.map((name,j)=>btn(name,()=>{if(active&&!delay)act(j)})).join('')+'</div>'
 const grade=(pts,message)=>{
  if(delay||!active)return
  const score=Math.max(0,Math.min(100,Math.round(pts)))
  total+=score
  feedback=message+' · '+score
  delay=.48
  beep(score>=70?780:190)
 }
 function point(e){
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*320/b.width,(e.clientY-b.top)*180/b.height]
 }
 function range(){
  const lane=(roll(3)+round)%3,x=116+lane*80,y=66+roll(3)*28
  const radius=(drill?26-3.4*rank:23-rank)+4*assist+(tech===1?5:0)
  const time=(drill?drill.time:(1.6-rank*.23)*windowScale)+(tech===0?.3:0)
  let aimed=[160,80],shot=false
  canvas.onpointerdown=e=>{
   if(!active||delay)return
   aimed=point(e);shot=true
   const d=Math.hypot(aimed[0]-x,aimed[1]-y)
   grade(d>radius?0:Math.max(70,110-d/radius*40),d>radius?'Miss':d<radius*.3?'Bullseye':'Hit')
  }
  return t=>{
   const travel=Math.min(1,(.48-delay)*6)
   const live=art.live({t,x,y,radius,lane,pull:shot?0:1,shot:shot?{
    x:86+(aimed[0]-86)*travel,y:119+(aimed[1]-119)*travel,angle:Math.atan2(aimed[1]-119,aimed[0]-86)
   }:null})
   if(!live)field(t)
   if(!live)for(let j=0;j<3;j++){
    const u=116+80*j,v=j===lane?y:92+Math.sin(t*3+j)*17
    const scale=j===lane?radius:18
    line(u,v,u,142,ink,5);line(u,v,u,142,'#bd7238',3)
    if(j!==lane){
     c.save();c.translate(u,v);c.scale(1.45,1.45);shield(0,0,blue);c.restore()
    }else art.targetFace(u,v,scale)
   }
   if(shot){
    art.sparks(...aimed,1-delay/.48)
    if(!live){
     const X=86+(aimed[0]-86)*travel,Y=119+(aimed[1]-119)*travel
     line(X-19,Y+10,X,Y,ink,4);line(X-19,Y+10,X,Y,white,2);disc(X-19,Y+10,3,red)
    }
   }
   if(!live)view.archery(t,...(shot?aimed:[x,y]),shot?0:1)
   if(t>=time)grade(0,'Too slow')
   return [1-t/time,'Tap the red target']
  }
 }
 function rings(){
  const u=roll(2),x=(round%2?195:103)+roll(26),y=58+u*41
  const time=(drill?drill.time:(2.3-rank*.29)*windowScale)+(tech===0?.35:0)
  const radius=(drill?22-3*rank:19-rank*2)+4*assist+(tech===1?5:0)
  let aim=[160,99]
  function steer(e){
   if(active&&!delay)aim=point(e)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e)}
  canvas.onpointermove=e=>{if(e.buttons)steer(e)}
  return t=>{
   const f=Math.min(1,t/time),z=.5+.5*f*f
   const X=160+(x-160)*z,Y=66+(y-66)*z
   const live=art.live({t,x:X,y:Y,radius:radius*z,lean:(aim[0]-160)/800})
   if(!live)view.course(t,round+f)
   const post=X+(x<160?-38:38)*z
   line(post,145,post,Y-25*z,ink,6*z);line(post,145,post,Y-25*z,'#cf8347',3*z)
   line(post,Y-24*z,X,Y-24*z,ink,3*z);line(X,Y-24*z,X,Y-radius*z,gold,2*z)
   if(!live)for(const [color,w] of [[ink,10],[gold,6],[white,2]]){
    c.beginPath();c.arc(X,Y,radius*z,0,2*Math.PI);c.strokeStyle=color;c.lineWidth=w*z;c.stroke()
   }
   if(!live)view.rider(149,176,t,(aim[0]-160)/800,active)
   line(163,155,...aim,ink,4)
   poly(white,[166,157,aim[0],aim[1],176,154])
   for(let k=1;k<=4;k++)line(171+(aim[0]-171)*k/6,155+(aim[1]-155)*k/6,175+(aim[0]-171)*k/6,155+(aim[1]-155)*k/6,red,3)
   const d=Math.hypot(aim[0]-X,aim[1]-Y)
   disc(...aim,5,ink);disc(...aim,3,d<=radius*z?green:gold)
   const precision=100-40*Math.max(0,d/radius-.25)
   if(f>=1)grade(d<=radius?(drill?precision:100):d<=radius+6?50:0,d<=radius?'Threaded':'Off centre')
   return [1-f,'Drag and hold the green tip inside']
  }
 }
 function parry(){
  const names=['Left','High','Right'],pattern=Array.from({length:round+(drill?2+Math.floor(drill.difficulty*3):3+(rank>=2?1:0))},()=>roll(3))
  const pace=(drill?.96-rank*.12:.85-rank*.09)+(tech===0?.18:0),watch=pattern.length*pace
  const replyTime=windowScale*pattern.length*(1.55+.3*assist-(drill?.22*rank:0))
  let index=0,hits=0,reply=-1,flash=0,sounded=-1
  function answer(n){
   if(clock<watch||index>=pattern.length)return
   reply=n;flash=clock+.19
   if(n===pattern[index]){hits++;beep(710)}else if(tech===1&&!used){hits++;used=true;beep(520)}else beep(160)
   if(++index===pattern.length)grade(100*hits/index,hits+' of '+index+' parries')
  }
  if(active)buttons(keys(names,answer))
  return t=>{
   const showing=t<watch,k=Math.floor(t/pace),d=showing?pattern[k]:reply
   const raised=showing?t%pace<pace*.77:t<flash
   const angle=!showing&&raised?(d-1)*.96:.38
   const live=art.live({t,x:89,r:172,swing:angle,strike:raised?.06:.62,tilt:showing&&raised?(1-d)*1.15:0})
   if(!live)field(t)
   if(active&&showing&&k!==sounded){sounded=k;beep([330,440,554][d])}
   if(!live){
    c.save();c.translate(164,139);c.scale(1.57,1.57)
    knight(0,0,-1,blue,0,t)
    sword(-13,-19,1,showing&&raised?(d-1)*1.15:.34,showing&&raised)
    c.restore()
    view.limb(87,152,109+angle*26,119)
    c.save();c.translate(109+angle*26,119);c.scale(1.8,1.8);sword(0,0,1,angle,false);c.restore()
    view.back(76,151,1.15,t,angle*.13)
   }
   label(showing?(raised?names[d]:'·'):'Your turn',160,49)
   if(!showing&&t>watch+replyTime)grade(100*hits/pattern.length,'Time up')
   return [showing?1-t/watch:1-(t-watch)/(replyTime),showing?'Watch · '+(k+1)+' / '+pattern.length:'Repeat · '+index+' / '+pattern.length]
  }
 }
 function timber(){
  const x=130+roll(110),goal=45+roll(40),zone=(15-rank*2)*windowScale+3*assist+(tech===0?5:0)
  let locked=null,lockTime=0,power=0,blade=160
  if(active)buttons(btn('Lock aim',()=>{
   if(delay)return
   if(locked===null){locked=blade;lockTime=clock;controls.firstChild.textContent='Chop!'}
   else{
    const error=Math.max(0,Math.abs(locked-x)-9-3*assist)+Math.max(0,Math.abs(power-goal)-zone)
    grade(100-2.6*error,error?'Off the mark':'Clean split')
   }
  },'red'))
  return t=>{
   if(locked===null)blade=177+82*Math.sin(t*(2+rank*.45)*(tech===1?.7:1))
   else if(!delay)power=50-50*Math.cos((t-lockTime)*(3+rank*.47))
   const Y=delay?109:56+power*.16
   const live=art.live({t,x,blade,y:Y})
   if(!live)field(t)
   if(!live){
    poly('#733b27',[85,108,250,108,277,139,266,157,80,157,66,134])
    poly('#dc9145',[85,108,250,108,277,135,66,135])
    for(let n=0;n<7;n++)line(89+25*n,139,90+25*n,153,'#49212b',3)
    line(x,109,x,135,ink,22+6*assist);line(x,109,x,135,gold,18+6*assist)
    for(let n=0;n<11;n++){
     const q=84+n*16
     line(q,140,q+6,146,'#b16032',2)
     line(q+3,150,q+12,151,'#4f2026',1.5)
     line(q+3,113,q+10,114,'#ffe28b',1.5)
    }
   }
   if(delay){
    line(blade,111,blade-8,150,ink,4)
    art.sparks(blade,118,1-delay/.48)
   }
   line(blade,87,blade,132,red,3)
   if(!live){
    const body=blade-62
    view.limb(body+16,153,blade-21,143);view.axe(blade,Y)
    view.back(body,149,1.2,t,delay?.29:.1)
   }
   if(locked!==null){
    rect(103,41,154,14,ink);rect(105+(goal-zone)*1.5,43,zone*3,10,green)
    rect(103+1.5*power,40,4,16,white)
   }
   return [locked===null?1:power/100,locked===null?'Lock over the gold notch':'Chop inside the green zone']
  }
 }
 function slalom(){
  const lanes=['Left','Centre','Right']
  const lane=(Math.round(desired)+2+roll(2))%3
  const time=drill?drill.time:(1.95-.24*rank)*windowScale
  let arrived=null
  if(active)buttons(keys(lanes,n=>{
   desired=n-1
   controls.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('chosen',j===n))
  }))
  return (t,dt)=>{
   const f=Math.min(1,t/time),z=f*f
   const step=dt*((tech===0?6:4.5)+assist*1.6)
   position+=Math.sign(desired-position)*Math.min(step,Math.abs(desired-position))
   const miss=Math.abs(lane-1-position)>.36,rescue=miss&&tech===1&&!used
   const live=art.live({t,z,lane,position,rescue:rescue&&f>.8?22:0,lean:(desired-position)*.16})
   if(!live)view.course(t,round+f)
   const Y=108+59*z
   if(!live)for(let j=0;j<3;j++){
    const X=160+(j-1)*(36+47*z)
    c.save();c.translate(X,Y);c.scale(.44+.56*z,.44+.56*z)
    if(lane===j){
     for(const d of [-1,1]){
      rect(d*32-2,-57,5,57,ink);rect(d*32-1,-55,3,54,gold)
      poly(gold,[d*32,-57,d*17,-50,d*32,-44])
     }
     line(-32,0,32,0,gold,4)
     line(-33,-57,33,-57,ink,7)
     line(-33,-57,33,-57,gold,4)
     poly(gold,[-10,-67,0,-73,10,-67,7,-60,0,-54,-7,-60])
    }else{
     poly('#d28838',[-29,0,-29,-18,-22,-25,23,-25,29,-18,29,0])
     rect(-26,-20,52,6,gold);line(-26,-9,24,-9,'#fadc74',2);rect(-18,-25,4,25,ink);rect(16,-25,4,25,ink)
    }
    c.restore()
   }
   if(!live)view.rider(160+83*position,164-(rescue&&f>.8?22:0),t,(desired-position)*.16,active)
   if(!miss)arrived??=f
   else arrived=null
   if(f>=1&&!delay){
    if(rescue)used=true
    const score=drill&&arrived!==null?100-Math.max(0,arrived-.7)*100:100
    grade(miss&&!rescue?0:score,rescue?'Leapt clear':miss?'Hit the hay':'Clear')
   }
   label(lanes[lane],160+(lane-1)*85,64,gold)
   return [1-f,'Gold gate · '+lanes[lane]]
  }
 }
 let position=0,desired=0,used=false
 const make=[range,rings,parry,timber,slalom][i]
 let draw=make()
 buttons(btn(drill?'Begin drill':'Begin trial',()=>{if(!active){active=true;buttons('');draw=make()}},'red'))
 return (t,dt)=>{
  if(delay){
   delay=Math.max(0,delay-dt)
   if(!delay){
    round++
    if(round===count){
     active=false
     canvas.onpointerdown=canvas.onpointermove=null
     const score=Math.round(total/count)
     end(score,trialNames[i])
     return
    }
    clock=0;draw=make()
   }
  }else if(active)clock+=dt
  const [fraction,prompt]=draw(clock,dt)
  meter(12,13,100*fraction,gold,91)
  label((round+1)+' / '+count,272,22)
  if(delay)label(feedback,160,79)
  status(!active?'Ready · '+count+' rounds':delay?feedback:prompt)
 }
}
