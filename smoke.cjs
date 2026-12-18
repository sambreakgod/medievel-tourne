const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const desktop=process.argv.includes('--desktop')
 const action=desktop?'click':'tap'
 // Exercise the fallback throughout both career runs. scenes.cjs covers the
 // animated renderer separately, without the gameplay clock overrides.
 const b=await chromium.launch({args:process.argv.includes('--fallback')?['--disable-webgl']:[],executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'})
 try{
 const p=await b.newPage(desktop?{viewport:{width:1280,height:800},reducedMotion:'reduce'}:{isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(8000)
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.on('requestfailed',r=>errors.push(r.failure().errorText+' '+r.url()))
 const response=await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
 assert.equal(response.status(),200)
 await p.evaluate(()=>Promise.all([document.fonts.ready,document.fonts.load('24px Jersey')]))
 // Validate both orientations and every atlas used by the Pages build.
 await p.evaluate(()=>Promise.all(['title','realm','portrait','tiles','festival','country','emblems','faces','banners','helms','twilight','lists','lists-portrait','lists-wide','village','village-portrait','village-wide'].map(name=>{
  const image=new Image()
  image.src='art/'+name+'.webp'+new URL(document.querySelector('script[src]').src).search
  return image.decode()
 })))
 assert.ok(await p.evaluate(()=>document.fonts.check('24px Jersey')))
 assert.ok(await p.evaluate(()=>document.fonts.check('700 24px Fredoka')))
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const tap=async t=>p.getByRole('button',{name:t}).first()[action]()
 await tap('Start Career')
 await p.fill('#name','Elin')
 const initialPortrait=await p.locator('#hero .portrait').getAttribute('style')
 await tap('Hair red')
 assert.notEqual(await p.locator('#hero .portrait').getAttribute('style'),initialPortrait)
 await tap('Tunic blue')
 await p.selectOption('#town','2')
 await p.selectOption('#talent','1')
 await tap('Begin career')
 const current=()=>p.evaluate(()=>JSON.parse(localStorage.tourney))
 assert.equal((await current()).stats[1].skill,1)
 assert.equal((await current()).hero.coat,1)
 async function checkMap(count){
  const scene=p.locator('.location-map')
  await p.locator('.wide').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
  assert.ok(await scene.evaluate(el=>{
   const b=el.getBoundingClientRect()
   return b.x===0&&b.y===0&&b.width===innerWidth&&b.height===innerHeight
  }))
  if(await scene.evaluate(el=>el.classList.contains('live'))){
   assert.ok(await scene.locator('canvas:not(.backdrop)').isVisible())
  }else{
   await scene.locator('img').evaluate(img=>img.decode())
   assert.ok(await scene.locator('img').isVisible())
  }
  const signs=p.locator('.location-map .map-sign')
  assert.equal(await signs.count(),count)
  assert.ok(await signs.evaluateAll(buttons=>buttons.every(button=>{
   const area=button.getBoundingClientRect(),sign=button.firstElementChild.getBoundingClientRect()
   return area.height>=44&&area.width>=44&&sign.left>=area.left&&sign.right<=area.right&&sign.top>=area.top&&sign.bottom<=area.bottom
  })))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await checkMap(3)
 await tap('Weekly Tournaments')
 assert.equal(await p.locator('.discipline .scene').count(),5)
 await tap('Back')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await tap('Map');await tap('Calendar');assert.equal(await p.locator('.fixture').count(),12);await tap('Back')
 await tap('Village');await checkMap(7);await tap('Training grounds');await tap('Archery');await tap('Back');await tap('Back')
 await tap('Blacksmith');await tap('Bow');await tap('Back');await tap('Stables')
 assert.equal((await current()).stats[0].item,1)
 await tap('Back');await tap('Return');await tap('Village');await tap('Rest');await tap('Village');await tap('Rest')
 // Advance game time independently of the test machine's rendering speed.
 await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
 await p.clock.pauseAt(new Date('2026-01-01T00:00:02Z'))
 const run=ms=>p.clock.runFor(ms)
 const touch=await p.context().newCDPSession(p)
 async function throwWeapon(axe,j){
  const box=await p.locator('#arena').boundingBox()
  const scale=box.width/320,vertical=box.height/180,dir=axe?1:-1
  if(desktop){
   const x=box.x+box.width/2,y=box.y+box.height/2
   await p.mouse.move(x-dir*50*scale,y+dir*19*vertical)
   await p.mouse.down()
   await p.mouse.move(x+dir*50*scale,y-dir*(18+j*2)*vertical)
   await p.mouse.up()
   await run(1300)
   return
  }
  for(const [k,type] of ['touchStart','touchMove','touchEnd'].entries()){
   const x=box.x+box.width/2+dir*(k?50:-50)*scale
   const y=box.y+box.height/2-dir*(k?18+j*2:-19)*vertical
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:k===2?[]:[{x,y}]})
  }
  await run(1300)
 }
 const waitFor=text=>p.locator('#readout').filter({hasText:text}).waitFor({timeout:6000})
 const before=await current()
 await tap('Weekly Tournaments');await tap('Archery');await tap('Practice')
 for(let j=0;j<3;j++){
  await throwWeapon(false,j)
  await tap(j===2?'Results':'Next round')
 }
 assert.deepEqual(await current(),before)
 await tap('Back')
 const events=['Archery','Jousting','Sword fighting','Axe throwing','Horse racing']
 for(const [index,name] of events.entries()){
  await tap('Weekly Tournaments');await tap(name);await tap('Compete')
  const count=[3,3,2,3,1][index]
  for(let j=0;j<count;j++){
   if(index===0||index===3)await throwWeapon(index===3,j)
   if(index===1){
    await tap(['Mid','Low','High'][j]);await tap('Charge')
    await run(2300-250*j);await waitFor('Strike now');await tap('Strike');await run(940)
   }
   if(index===2){
    await tap('Fight');await tap('Attack')
    for(let k=0;k<2;k++){
     await run(550);await waitFor('Strike');await tap(k?'Block':'Dodge')
     await run(300);await waitFor('Counter now');await tap('Counter');await run(30)
    }
   }
   if(index===4){
    await tap('Start race');await tap('Sprint')
    for(let f=0;f<3;f++){
     await run([1020,1950,2160][f]);await waitFor('Jump now');await tap('Jump')

    }
    await run(550);await tap('Sprint');await run(2250)
   }
   await p.getByRole('button',{name:j===count-1?'Results':'Next round'})[action]({timeout:6000})
  }
  assert.equal(await p.locator('.scoreline .portrait').count(),2)
  const record=(await current()).stats[index]
  console.log(name,record.history[0])
  assert.equal(record.rank,0)
  assert.equal(record.league.rows[0].pts,3)
  assert.equal(record.road.wins,1)
  assert.equal(record.best,record.history[0].score)
  const world=(await current()).world
  const rival=world.roster.find(r=>r.name===record.history[0].rival)
  assert.deepEqual(rival.duels[index],[1,0])
  assert.ok(world.issues[0].story.includes(rival.name))
  if(!index){
   await tap('Leaderboard')
   assert.match(await p.locator('main').innerText(),/Elin .best./)
   await tap('Back');await tap('Back')
  }else await tap('Continue')
  await tap('Village');await tap('Rest')
 }
 await p.reload();await tap('Continue');await tap('Village');await tap('Tavern');await tap('Visit tavern');await tap('Visit tavern');await tap('Sign with');await tap('Back');await tap('Cottage');await tap('Retire');await tap('Enter Hall')
 assert.match(await p.locator('main').innerText(),/Retired/)
 await tap('Back')
 assert.match(await p.evaluate(()=>localStorage.hall),/Elin of Foxbridge/)
 // Reopen a legacy save, then exercise the final with deterministic match scores.
 await p.evaluate(()=>{
  start(defaultHero(),0)
  delete s.social
  delete s.world
  delete s.hero
  s.week=11
  for(const a of s.stats){delete a.league;delete a.road}
  s.stats[0].rank=3
  s.stats[0].season=0
  save()
 })
 await p.reload();await tap('Continue')
 assert.equal((await current()).stats[0].rank,3)
 assert.equal((await current()).stats[0].won,false)
 await tap('Weekly Tournaments');await tap('Jousting')
 assert.equal(await p.getByText(/Compete/).count(),0)
 await tap('Back');await tap('Monthly Tournaments');await tap('Archery')
 assert.equal(await p.getByText(/Compete/).count(),1)
 await p.evaluate(()=>{s.stats[0].skill=5;s.stats[0].item=3;finish(0,300,[],true,100)})
 assert.equal((await current()).stats[0].won,true)
 assert.equal(await p.evaluate(()=>qualified(s.stats[0])),false)
 const world=(await current()).world
 assert.equal(world.roster.length,50)
 assert.equal(new Set(world.roster.map(r=>r.name)).size,50)
 assert.ok(world.retired.length>0)
 assert.ok(world.roster.some(r=>r.age===16))
 await tap('Continue');await tap('Times')
 await tap('Older');await tap('Newer')
 assert.ok((await p.locator('.paper').innerText()).includes('Season 2'))
 await tap('Back');await tap('Map');await tap('Rivals');await tap('Archery')
 await tap('Next');await p.locator('.rankings button').first()[action]()
 assert.match(await p.locator('main').innerText(),/Specialty/)
 await tap('Back');await tap('Back');await tap('Back')
 await p.reload();await tap('Continue')
 const reloaded=await current()
 assert.deepEqual(reloaded.world.roster,world.roster)
 assert.deepEqual(reloaded.world.pending,world.pending)
 await tap('Map');await tap('Letter')
 await p.locator('.panel .stack button').first()[action]()
 const resolved=await current()
 assert.equal(resolved.world.pending,null)
 assert.equal(resolved.week,reloaded.week)
 assert.ok(resolved.gold>=0&&resolved.energy>=0)
 await p.reload();await tap('Continue')
 assert.deepEqual(await current(),resolved)
 // Migrate a lifetime sponsor and manor, then manage two mounts.
 await p.evaluate(()=>{
  delete s.estate
  s.home=2;s.deal=true;s.gold=600;s.friends=2;s.energy=100
  save()
 })
 await p.reload();await tap('Continue')
 assert.equal((await current()).home,3)
 assert.ok((await current()).estate.contract.legacy)
 await tap('Map');await tap('Fame & fortune');await tap('Public appearance')
 assert.equal((await current()).gold,603)
 await tap('Back to district');await tap('Village');await tap('Manor')
 await tap('Buy Keep');await tap('Feather bed');await tap('Hire steward')
 assert.equal(await p.evaluate(()=>expenses()),8)
 await tap('Back to village');await tap('Stables');await tap('My horses')
 await tap('Horse market');await p.fill('#horseName','Lightning');await tap('Buy Courser')
 await tap('Assign to Horse racing');await tap('Feed');await tap('Speed')
 assert.equal((await current()).estate.horses[0].stats[0],4)
 await tap('Train · 10');await tap('Begin drill');await run(50)
 for(let j=0;j<10;j++){
  const cue=await p.locator('#readout').innerText()
  await tap(cue.split(' · ')[1])
  await run(1450)
 }
 await tap('Back to horse')
 await tap('Back to horses');await tap('Horse market');await tap('Buy Destrier')
 await tap('Assign to Jousting')
 assert.deepEqual(await p.evaluate(()=>[mount(4).name,mount(1).name,horseStats(4)[0]]),['Lightning','Buttercup',6])
 await p.reload();await tap('Continue')
 await p.evaluate(()=>finish(4,300))
 assert.equal((await current()).estate.horses[0].fed,false)
 await p.evaluate(()=>{
  s.estate.contract=null;s.estate.fame=60
  hub()
 })
 await tap('Map');await tap('Fame & fortune');await tap('Sponsor offers');await tap('Sign with Royal Mint')
 const signed=await current()
 assert.equal(signed.estate.contract.id,2)
 await p.evaluate(()=>{for(let j=0;j<12;j++)advance()})
 assert.equal((await current()).gold,signed.gold+12*(14-8))
 assert.equal((await current()).estate.contract,null)
 assert.equal((await current()).estate.banned[2],signed.week+18)
 await p.evaluate(()=>{
  sign(0);finish(1,300)
  for(let j=0;j<11;j++)advance()
  sign(0)
 })
 assert.equal((await current()).estate.contract.left,12)
 await p.evaluate(()=>{for(let j=0;j<144;j++)advance()})
 assert.ok((await current()).estate.horses.every(h=>h.retired))
 assert.equal(await p.evaluate(()=>mount(4)),null)
 assert.ok((await current()).gold>=0)
 // A legacy career gets one free ale, even when loaded repeatedly.
 await p.evaluate(()=>{start(defaultHero(),0);delete s.ales;save()})
 await p.reload();await tap('Continue')
 assert.deepEqual((await current()).ales,[1,0,0])
 await tap('Training');await tap('Archery');await tap('Train ·')
 assert.equal((await current()).stats[0].drills.length,0)
 // Make the target lanes predictable while still using real pointer input.
 await p.evaluate(()=>{window.randomBeforeDrill=Math.random;Math.random=()=>0})
 await tap('Begin drill')
 for(let j=0;j<5;j++){
  const canvas=p.locator('#arena'),box=await canvas.boundingBox()
  await canvas[action]({position:{x:(116+80*(j%3))*box.width/320,y:66*box.height/180}})
  await run(550)
 }
 await p.evaluate(()=>{Math.random=window.randomBeforeDrill})
 assert.equal((await current()).stats[0].drills[0],100)
 await tap('Next level')
 assert.equal(await p.locator('.level:disabled').count(),18)
 assert.equal((await current()).week,1)
 assert.equal((await current()).energy,85)
 await tap('Practise trial');await tap('Leave practice')
 await tap('Energy ales')
 const ale=(name,verb)=>p.getByRole('group',{name}).getByRole('button',{name:verb})
 await ale('Light Ale','Drink')[action]()
 assert.equal((await current()).energy,100)
 await ale('Medium Ale','Buy')[action]()
 await ale('Dark Ale','Buy')[action]()
 await ale('Light Ale','Buy')[action]()
 assert.equal((await current()).gold,0)
 assert.ok(await ale('Dark Ale','Drink').isDisabled())
 assert.ok(await ale('Light Ale','Buy').isDisabled())
 await p.evaluate(()=>{s.energy=10;save()})
 await p.reload();await tap('Continue');await tap('Village');await tap('Energy ales')
 assert.deepEqual((await current()).ales,[1,1,1])
 for(const [name,energy] of [['Light Ale',25],['Medium Ale',55],['Dark Ale',100]]){
  await ale(name,'Drink')[action]()
  assert.equal((await current()).energy,energy)
  assert.ok(await ale(name,'Drink').isDisabled())
 }
 await p.reload();await tap('Continue')
 assert.deepEqual((await current()).ales,[0,0,0])
 assert.equal((await current()).week,1)
 await tap('Monthly Tournaments');await tap('Sword fighting')
 assert.equal(await p.getByRole('button',{name:'Enter cup'}).count(),0)
 await tap('District');await tap('Village');await tap('Rest');await tap('Village');await tap('Rest')
 await tap('Monthly Tournaments');await tap('Sword fighting')
 await tap('Enter cup')
 assert.equal(await p.locator('#arena').count(),1)
 assert.equal((await current()).week,3)
 // Start a fresh family and test the adult gate, weekly choices and archive.
 await p.evaluate(()=>{start(defaultHero(),0);s.gold=400;hub()})
 await tap('Map');await tap('Social life');await tap('Ada')
 assert.equal(await p.getByText(/Dating opens/).count(),1)
 await tap('Hunting trip');await tap('Hunting trip')
 assert.equal((await current()).friends,1)
 await tap('Give a gift');await tap('Give a gift')
 assert.equal((await current()).gold,390)
 await p.evaluate(()=>{while(age()<18)advance();hub()})
 await tap('Map');await tap('Social life');await tap('Ada');await tap('Ask on a date')
 await tap('Go on a date');await tap('Go on a date')
 await tap('Plan wedding');await tap('Oak grove')
 const wedding=(await current()).social.wedding
 assert.equal(await p.evaluate(()=>householdCost()),2)
 await p.evaluate(()=>{for(let j=0;j<3;j++)advance();contact(3)})
 await tap('Grow your family');await p.fill('#childName','Ash');await tap('Adopt')
 assert.equal(await p.evaluate(()=>householdCost()),4)
 await p.evaluate(()=>{while(!anniversaryDue()&&s.week<60)advance();hub()})
 assert.equal((await current()).week,wedding+12)
 await tap('Map');await tap('Your anniversary');await tap('Book a feast')
 assert.equal((await current()).week,wedding+12)
 await p.evaluate(()=>{for(let n=0;n<13;n++)advance();hub()})
 await tap('Map');await tap('Make amends with');await tap('Make amends ·')
 assert.equal((await current()).social.people[3].upset,false)
 await p.reload();await tap('Continue');await tap('Map');await tap('Social life')
 assert.match(await p.locator('main').innerText(),/Ash/)
 await p.evaluate(()=>retire())
 await p.reload();await tap('Hall of Fame');await tap('View scrapbook')
 const book=await p.locator('main').innerText()
 assert.match(book,/Retirement/)
 assert.match(book,/Ash/)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
