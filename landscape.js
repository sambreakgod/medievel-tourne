const world=document.querySelector('#world'), ctx=world.getContext('2d')
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function scene(){
 const scale=Math.max(2,Math.round(innerHeight/235))
 const w=world.width=Math.ceil(innerWidth/scale),h=world.height=Math.ceil(innerHeight/scale)
 let seed=782
 function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const ink='#29213c',pink='#df354a',gold='#ffcf45',grass=Math.floor(h*.8)
 for(let y=0;y<h;y++)box(0,y,w,1,`hsl(${202-Math.floor(y/h*15)} 91% ${61+Math.floor(y/h*40)}%)`)
 for(let i=0;i<w/12;i++){
  let x=rand(w),y=rand(grass-15)+12
  for(let j=0;j<6;j++){
   let a=x+rand(33),b=rand(10)+2
   box(a,y-b,13,b+3,'#bdefff');box(a+2,y-b-2,9,b,'#fffbe3');box(a,y-b,13,b,'#fffbe3')
  }
 }
 for(let i=0;i<3;i++)for(let x=0;x<w;x++){
  let y=Math.round(grass-32+i*13+Math.sin(x/24+i*4)*9+Math.cos(x/9)*3+rand(2))
  box(x,y,1,h,['#7fb4cf','#539aab','#307e82'][i])
 }
 function tower(x,y,b){
  box(x-1,y,b+2,grass-y,ink);box(x,y,b,grass-y,'#a097af');box(x,y,b*.62|0,grass-y,'#f6dfb5')
  for(let i=0;i<16;i++)box(x+rand(b-3),y+rand(grass-y),3,1,'#caab9d')
  for(let j=y+6;j<grass-6;j+=12)box(x+Math.floor(b*.4),j,2,5,ink)
  box(x-2,y,b+4,4,ink);box(x-1,y,b+2,2,'#ffecbe')
  let m=Math.floor(x+b/2)
  box(m,y-b-10,1,14,ink);box(m+1,y-b-10,9,5,pink);box(m+1,y-b-10,8,1,'#ff9260');box(m+10,y-b-9,3,3,pink)
  for(let j=0;j<b+1;j++){
   let a=Math.floor(j*.62)
   box(m-a-1,y-b+j-1,2*a+3,1,ink);box(m-a,y-b+j,2*a+1,1,'#842947')
   box(m-a,y-b+j,a+1,1,pink);box(m-a,y-b+j,1,1,'#ff8958')
  }
 }
 const k=Math.floor(w*.84)
 tower(k-10,grass-55,18);tower(k+6,grass-39,12)
 box(k-25,grass-24,46,25,ink);box(k-25,grass-23,46,24,'#d8bac0')
 for(let x=k-25;x<k+21;x+=5)box(x,grass-27,3,6,'#ffe6bc')
 tower(k-28,grass-33,11);tower(k+13,grass-29,10)
 box(k-7,grass-14,12,16,ink);box(k-5,grass-16,8,6,ink)
 for(let i=0;i<w;i++){
  let x=rand(w),y=grass+rand(10)-5
  if(Math.abs(x-k)>9){box(x,y-5,7,12,'#205565');box(x,y-6,5,6,'#479356');box(x,y-6,3,2,'#93c449')}
 }
 box(0,grass,w,h,'#88bf3d')
 for(let i=0;i<1000;i++)box(rand(w),grass+rand(h-grass),rand(7)+1,1,['#aed849','#609c38','#d8df52'][i%3])
 for(let y=0;y<h-grass;y++){
  let t=y/(h-grass),x=k-w*.35*t+Math.sin(t*6)*w*.055,b=Math.floor(5+t*t*w*.19)
  box(x-b-rand(3),grass+y,b*2+rand(6),1,'#edb56a');box(x+rand(b)-b,grass+y,rand(7),1,'#ffda85')
 }
 for(let x=0;x<w;x+=2){
  let y=h-rand(6)-3
  box(x,y,2,12,'#255c46');box(x,y-1,2,3,'#468c31')
  if(rand(5)==0)box(x,y-3,2,2,rand(2)?gold:'#fff1cd')
 }
 // Tournament bunting
 for(let side of [0,1])for(let x=0;x<w*.34;x++){
  let y=Math.floor(6+13*Math.sin(x/(w*.34)*3.6)-x/(w*.34)*9),a=side?w-x-1:x
  box(a,y,1,1,ink)
  let d=x%14
  if(d<11)box(a,y+1,1,13-2*Math.abs(d-5),['#ba2640','#ffe4a0','#21477a'][Math.floor(x/14)%3])
 }
 const knight=[
 '     rrrrrr','   rrRRRrrrR','  rRr  rRr R','  r    kk','      kwwwkk','    kkwwwwsskk','    kwsswwsssk','   kwwwwwwwwwwk','   kssskkkkkkkk','   kssskwkwkwsk','    ksskssssssk','   rrkkkkkkkkk','  rRRrrrrRRrk',' rrRkwwwsssksk',' rRkswwsssskssk','rrkkssssssskkk','rRkgbgggbggk','rrkkkkkkkkkk','rkkssek  kssk','kkssssk  ksssk',' kkkkkk  kkkkk']
 let z=Math.max(1,Math.min(3,Math.floor(w/95),Math.floor(h/82))),x=Math.floor(w*.16)-7*z,y=grass+Math.floor(h*.1)-knight.length*z
 box(x-3,y+20*z,21*z,2*z,'#477a34')
 const pal={r:'#96223f',R:'#f44341',s:'#8292ae',w:'#eaf8ff',k:ink,g:gold,b:'#803f30',e:'#566788'}
 knight.forEach((line,j)=>[...line].forEach((c,i)=>{if(pal[c])box(x+i*z,y+j*z,z,z,pal[c])}))
 for(let i=0;i<10*z;i++){box(x+14*z+Math.floor(i/2),y+14*z-i,2*z,1,ink);box(x+15*z+Math.floor(i/2),y+14*z-i,z,1,'#fffce8')}
 box(x+13*z,y+14*z,5*z,z,gold)
}
onresize=scene;scene()
