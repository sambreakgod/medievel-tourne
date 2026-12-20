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
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>start(defaultHero(),0))
  await check('lists')
  const tap=name=>p.getByRole('button',{name,exact:true}).tap()
  await tap('Map')
  await tap('My champion')
  await check('wardrobe')
  const before=await p.evaluate(()=>localStorage.tourney)
  await p.selectOption('#look-crest','2')
  await tap('Cancel')
  assert.equal(await p.evaluate(()=>localStorage.tourney),before)
  await tap('My champion')
  for(const [key,value] of Object.entries({style:3,hair:1,beard:2,crest:3,coat:2,trim:1})){
   await p.selectOption('#look-'+key,String(value))
  }
  for(let i=0;i<5;i++){
   await p.selectOption('#look-kit',String(i))
   await check('wardrobe')
  }
  await tap('Save look')
  await p.reload()
  await tap('Continue')
  await check('lists')
  assert.deepEqual(await p.evaluate(()=>s.hero),{...JSON.parse(before).hero,style:3,hair:1,beard:2,crest:3,coat:2,trim:1})
  assert.deepEqual(await p.evaluate(()=>s.stats),JSON.parse(before).stats)
  // Keep the sport constant so a different static canvas must be venue art.
  const backgrounds=new Set()
  for(let rank=0;rank<4;rank++){
   await p.evaluate(rank=>{s.stats[2].rank=rank;s.stats[2].item=rank;sport(2)},rank)
   await check('sport2')
   assert.equal(await p.locator('.lineup small').innerText(),'Willowford Open · '+['Muddy Meadows','Market Green','Highcourt Keep','The Golden Lists'][rank])
   await p.getByRole('button',{name:/^Compete/}).tap()
   await check('match')
   assert.equal(await p.locator('body').getAttribute('data-rank'),String(rank))
   backgrounds.add(await p.locator('.live .backdrop').evaluate(el=>el.toDataURL()))
   assert.equal(await p.evaluate(()=>!!procession),true)
   await tap('Toggle sound')
   assert.equal(await p.evaluate(()=>muted&&!procession),true)
   await tap('Toggle sound')
  }
  assert.equal(backgrounds.size,4)
  await p.evaluate(()=>sport(0))
  await check('sport0')
  assert.equal(await p.locator('body').getAttribute('data-rank'),'0')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.evaluate(()=>finish(0,300,['100 pts']))
  await check('report0')
  assert.equal(await p.locator('.result h2').innerText(),'Victory!')
  assert.equal(await p.locator('.scoreline .custom-face').count(),2)
  await tap('Continue')
  await check('lists')
  assert.equal(await p.evaluate(()=>procession),null)
  console.log('Wardrobe, league venues, mute and trophy ceremony passed')
  console.log('Full-screen 3D career, tournament choices and all ten events passed')
 }finally{await browser.close()}
})()
