// Browser regression checks for the optional activities and saved careers.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
  const tap=name=>p.getByRole('button',{name}).first().tap()
  const resume=async()=>{await p.reload();await tap(/^Continue$/)}
  const go=async label=>{
   await p.locator('.waypoint').filter({hasText:label}).first().tap()
   await p.waitForFunction(label=>document.querySelector('.walk-use button')?.innerText.includes(label),label)
   await p.locator('.walk-use button').tap()
  }
  await p.evaluate(()=>{
   muted=true;start(defaultHero(),0)
   delete s.house;delete s.forge
   s.stats.forEach(a=>{delete a.mods;delete a.pattern})
   save()
  })
  await resume()
  await tap('Map')
  await tap('Explore on foot')
  await p.waitForSelector('.walk-map.live canvas')
  const pad=await p.locator('.joystick').boundingBox()
  const x=pad.x+pad.width/2,y=pad.y+pad.height/2
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+pad.width*.4,y)
  await p.waitForFunction(()=>parseFloat(document.querySelector('#trail-head').style.left)>52)
  await p.mouse.up()
  await p.evaluate(()=>explore(false))
  await p.keyboard.down('w')
  await p.waitForFunction(()=>document.querySelector('.walk-use button').innerText.includes('Weekly'))
  await p.keyboard.up('w')
  await tap('Village ›')
  await go('Well')
  await p.locator('main button.red').first().tap()
  const visitor=await p.evaluate(()=>s.visitor)
  assert.ok(visitor.result)
  await resume()
  await p.evaluate(()=>wanderer(false))
  assert.deepEqual(await p.evaluate(()=>s.visitor),visitor)
  await tap('Back to the path')
  await tap('Village ›')
  await go('Blacksmith')
  await tap('Royal forge')
  await p.locator('.recipe.tier1').first().getByRole('button',{name:'Craft'}).tap()
  assert.deepEqual(await p.evaluate(()=>[s.forge.ore,working(s.stats[0]),gripBonus(s.stats[0])]),[0,1,.12])
  await p.evaluate(()=>{
   s.stats[0].mods[1]=1
   settleEquipment(0,false)
   smithy()
  })
  assert.equal(await p.evaluate(()=>working(s.stats[0])),0)
  await tap('Repair')
  assert.equal(await p.evaluate(()=>s.stats[0].mods[1]),6)

  // Use controlled scores to exercise both legs, all four rounds and a reload.
  await p.evaluate(()=>{s.week=3;s.gold=30;hub();cupEntry(0)})
  await tap('Knockout')
  await tap('Join draw')
  const seats=await p.evaluate(()=>s.draw.entrants.map(e=>e.id))
  assert.equal(new Set(seats).size,16)
  for(let r=0;r<4;r++){
   await tap(/^Play /)
   await p.waitForSelector('#arena')
   await p.evaluate(r=>finish(0,300,[],r===1||r===3,r===3?100:null,false,{knockout:r}),r)
   if(r===3)break
   const draw=await p.evaluate(()=>s.draw)
   assert.equal(draw.seats.length,8>>r)
   await resume()
   assert.deepEqual(await p.evaluate(()=>s.draw),draw)
  }
  await tap('Final bracket')
  assert.deepEqual(await p.evaluate(()=>[s.week,s.energy,s.health,s.gold,s.lastDraw.rounds.map(row=>row.length),
   s.lastDraw.seats[0],s.stats[0].mods[3],s.stats[0].mods[1],s.stats[0].league.games.length,s.house.trophies.length]),
   [4,65,90,195,[8,4,2,1],0,18,5,0,1])
  await p.evaluate(()=>{s.week=7;beginDraw(4)})
  await tap('Withdraw')
  await tap('Concede')
  assert.deepEqual(await p.evaluate(()=>[s.lastDraw.wins,s.lastDraw.prize,s.lastDraw.rounds.length,s.week]),[0,5,4,8])

  await p.evaluate(()=>{s.gold=500;auction()})
  const lot=await p.evaluate(()=>s.estate.auction)
  await resume()
  await p.evaluate(()=>auction())
  assert.deepEqual(await p.evaluate(()=>s.estate.auction),lot)
  for(let n=0;n<8&&!await p.evaluate(()=>s.estate.auction.closed);n++)await tap('Bid ')
  assert.equal(await p.evaluate(()=>s.estate.horses.length),1)
  for(const task of ['Groom','Mix supper']){
   await tap(task)
   for(let n=0;n<(task==='Groom'?6:5);n++)await tap(await p.locator('.care-track .current').innerText())
  }
  assert.deepEqual(await p.evaluate(()=>[s.estate.horses[0].loyalty,s.estate.horses[0].fed]),[40,true])
  await p.evaluate(()=>addHorse(0,'Moss',[3,3,3,3]))
  await tap('Breed horses')
  await p.fill('#foal','Sorrel')
  await tap('Moss')
  assert.deepEqual(await p.evaluate(()=>[s.estate.horses[2].parents,readyHorse(s.estate.horses[2])]),[[0,1],false])
  await p.evaluate(()=>{for(let n=0;n<4;n++)advance();breedHorses(2)})
  assert.equal(await p.evaluate(()=>readyHorse(s.estate.horses[2])),true)
  assert.match(await p.locator('main').innerText(),/No eligible mates/)
  await p.evaluate(()=>{
   s.social.children.push({name:'Arthur',born:s.week-72,joy:80})
   familyTree()
  })
  await tap('Coach')
  await tap('Jousting')
  await tap('Teach')
  await p.evaluate(()=>gradeDrill({...course(1,1),pupil:0},90))
  const gold=await p.evaluate(()=>{
   s.home=5;s.stats[0].rank=2;s.stats[0].item=3;s.stats[0].won=true
   const money=s.gold
   retire()
   return money
  })
  await p.reload()
  await tap('Continue dynasty')
  await tap('Arthur')
  await resume()
  assert.deepEqual(await p.evaluate(()=>[s.hero.name,age(),s.gold,s.home,s.stats[0].item,s.stats[0].rank,
   crowns(),s.stats[1].skill,s.stats[0].mods[3],s.house.ancestors.length,s.house.trophies.length,!!JSON.parse(localStorage.hall)[0].legacy]),
   ['Arthur',16,gold,5,3,0,0,1,18,1,1,false])
  assert.deepEqual(errors,[])
  console.log('Exploration, forge, knockout saves, horse care, breeding and succession passed')
 }finally{await browser.close()}
})()
