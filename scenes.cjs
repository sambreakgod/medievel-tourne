// Exercise real Three.js builds on both sides of the camera breakpoint.
// Keep gameplay input on the browser's clock so poses and labels share a frame.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:['--use-gl=angle','--use-angle=swiftshader']
 })
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
  async function check(place){
   await p.waitForFunction(place=>document.body.dataset.place===place&&document.querySelector('.live canvas'),place)
   const problems=await p.evaluate(()=>{
    const issues=[]
    const canvas=document.querySelector('.live canvas:not(.backdrop)')
    const backdrop=document.querySelector('.live .backdrop')
    if(['lists','village','match','pit','title'].includes(document.body.dataset.place)){
     if(!backdrop||!backdrop.width||!canvas.width)issues.push('Missing layer')
    }
    const rect=canvas.getBoundingClientRect()
    if(rect.x||rect.y||rect.width!==innerWidth||rect.height!==innerHeight)issues.push('Viewport')
    if(document.documentElement.scrollWidth>innerWidth)issues.push('Horizontal overflow')
    const intro=document.querySelector('.field .activities')
    if(intro){
     const top=Math.min(...[...intro.querySelectorAll('.discipline')].map(b=>b.getBoundingClientRect().top))
     if(intro.getBoundingClientRect().bottom>top)issues.push('Instructions overlap a choice')
    }
    for(const b of document.querySelectorAll('.field button, .playing button, .map-sign')){
     const r=b.getBoundingClientRect()
     if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(b.innerText)
    }
    return issues
   })
   assert.deepEqual(problems,[],place)
   assert.deepEqual(errors,[])
  }
  await check('title')
  await p.getByRole('button',{name:'Start Career'}).tap()
  await check('creator')
  await p.getByRole('button',{name:'Begin career'}).tap()
  await check('lists')
  await p.getByRole('button',{name:'Training'}).tap()
  await check('practice')
  await p.getByRole('button',{name:'Archery'}).tap()
  await check('sport0')
  await p.getByRole('button',{name:'Train ·'}).tap()
  await check('match')
  await p.getByRole('button',{name:'Begin drill'}).tap()
  await p.locator('#arena').tap()
  await p.evaluate(()=>village())
  await check('village')
  for(const [place,open] of [['friends','social()'],['leagues','leagueOffice()'],['rivals','league()'],['alley','dirtyAlley()']]){
   await p.evaluate(open)
   await check(place)
  }
  await p.getByRole('button',{name:'Cockfighting'}).tap()
  await check('pit')
  await p.getByRole('button',{name:'Free practice'}).tap()
  const mounted=await p.locator('.live canvas:not(.backdrop)').elementHandle()
  await p.locator('.pit-move').first().tap()
  assert.ok(await mounted.evaluate(el=>el.isConnected))
  await p.getByRole('button',{name:'Leave practice'}).tap()
  await p.evaluate(()=>weeklyGames())
  await check('weekly')
  for(const trial of [false,true]){
   if(trial)await p.setViewportSize({width:844,height:390})
   for(let i=0;i<5;i++){
    await p.evaluate(([i,trial])=>play(i,true,trial),[i,trial])
    await check('match')
   }
  }
  await p.setViewportSize({width:568,height:320})
  await p.evaluate(()=>{s.week=11;weeklyGames()})
  await check('weekly')
  await p.getByRole('button',{name:'Monthly Tournaments'}).tap()
  await check('monthly')
  console.log('Full-screen 3D career, tournament choices and all ten events passed')
 }finally{await browser.close()}
})()
