// Shared art atlas. Each cell is one square in the 4 × 3 sheet.
function tile(n){
 return `<span aria-hidden="true" class="tile" style="--x:${n%4*100/3}%;--y:${Math.floor(n/4)*50}%"></span>`
}
// Faces and emblems each use a 4 × 4 sheet.
function atlasCell(n){
 return '--col:'+n%4*100/3+'%;--row:'+Math.floor(n/4)*100/3+'%'
}
function emblem(n){
 return `<span class="emblem" aria-hidden="true" style="${atlasCell(n)}"></span>`
}
function scene(i){
 return `<span class="scene scene-${i}" aria-hidden="true"></span>`
}
function sportHeading(i,title,subtitle){
 return `<div class="feature illustrated">${scene(i)}<div><h2>${title}</h2><h3>${subtitle}</h3></div></div>`
}
const glyphs={
 play:'..gg..........|..gygg........|..gyyygg......|..gyyyyygg....|..gyyyyyyygg..|..gyyyyyyyyygg|..gyyyyyyyyygo|..gyyyyyyyoo..|..gyyyyyoo....|..gyyyoo......|..gyoo........|..oo..........',
 cup:'.gggggggggggg.|..gyyyyyyyyo..|gggygyyyyyyogg|g.oygyyyyyyo.g|g.oygyyyyyyo.g|o.oyyyyyyyyo.o|.oooyyyyyyooo.|....oyyyyo....|.....oyyo.....|......gy......|.....ogyo.....|....gyyyyo....|...oooooobo...|..bbbbbbbbbb..|..boyyyyyyob..|..bbbbbbbbbb..',
 coin:'...oooooo...|..oyyyyyyo..|.oygggyyyyo.|oyggyoooyyyo|oygyoyyyoyyo|oygyoyyyoyyo|oygyoyyyoyyo|oyyyoyyyoyyo|oyyyyoooyyoo|.oyyyyyyyoo.|..oooyoooo..|...oooooo...',
 crown:'.....yy.....|g...gyyg...g|yy..yyyy..yy|yoyyyyyyyyoy|.yyrgyygryy.|.oyyyyyyyyo.|.oooooooooo.|.gyyyyyyyyg.',
 heart:'.rrr..rrr.|rwwrrrrrrr|rwrrrrrrrr|rrrrrrrrrr|.rrrrrrrr.|..rrrrrr..|...rrrr...|....rr....',
 bolt:'....yyyyy.|...yyyyy..|..yyyyy...|.yyyyy....|yyyyyyyyy.|...yyyyy..|...yyyy...|..yyyy....|..yyy.....|..yy......|..y.......',
 star:'.....y.....|....ygy....|....ygy....|yyyyggyyyyy|.yygggggyy.|..yygggyy..|..yyyyyyy..|..yyyyyyy..|.yyy...yyy.|.y.......y.',
 volume:'.....ww......|....www...w..|...wwww.w..w.|wwwwwww..w..w|wwwwwww..w..w|wwwwwww..w..w|wwwwwww..w..w|...wwww.w..w.|....www...w..|.....ww......',
 mute:'.....ww......|....www......|...wwww.w...w|wwwwwww..w.w.|wwwwwww...w..|wwwwwww...w..|wwwwwww..w.w.|...wwww.w...w|....www......|.....ww......',
 expand:'wwwww...wwwww|wwwww...wwwww|ww.........ww|ww.........ww|ww.........ww|.............|.............|.............|ww.........ww|ww.........ww|ww.........ww|wwwww...wwwww|wwwww...wwwww',
 shrink:'...ww...ww...|...ww...ww...|...ww...ww...|wwwww...wwwww|wwwww...wwwww|.............|.............|.............|wwwww...wwwww|wwwww...wwwww|...ww...ww...|...ww...ww...|...ww...ww...'
}
function glyph(name){
 const rows=glyphs[name].split('|'),colors={g:'#fff6ab',y:'#ffc639',o:'#cc6919',b:'#7b3425',r:'#ff5356',w:'#fff4ce'}
 return `<svg aria-hidden="true" class="glyph" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${rows.map((row,y)=>[...row].map((v,x)=>v==='.'?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[v]}"/>`).join('')).join('')}</svg>`
}
const expand=document.querySelector('#expand')
expand.hidden=!document.fullscreenEnabled
function sizeIcon(){
 expand.innerHTML=glyph(document.fullscreenElement?'shrink':'expand')
 expand.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Fullscreen')
}
sizeIcon()
document.addEventListener('fullscreenchange',sizeIcon)
expand.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{expand.hidden=true}
}
// Repeating ambient motes use CSS timing, independent of the arena clock.
const motes=document.querySelector('#motes')
for(let j=0;j<28;j++){
 const spark=document.createElement('i')
 spark.style.cssText=`left:${j*37%100}%;bottom:${j*17%58}%;animation-delay:-${j*1.37}s;animation-duration:${6+j%6}s`
 motes.append(spark)
}
