const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:3000')
 await p.evaluate(()=>document.fonts.ready)
 const tap=async t=>p.getByRole('button',{name:t}).first().tap()
 await tap('Start Career')
 await p.fill('#name','Elin')
 await tap('Tunic blue')
 await p.selectOption('#town','2')
 await p.selectOption('#talent','1')
 await tap('Begin career')
 const current=()=>p.evaluate(()=>JSON.parse(localStorage.tourney))
 assert.equal((await current()).stats[1].skill,1)
 assert.equal((await current()).hero.coat,1)
 await tap('Calendar');assert.equal(await p.locator('.fixture').count(),12);await tap('Back')
 await tap('Village');await tap('Training grounds');await tap('Archery');await tap('Back')
 await tap('Blacksmith');await tap('Bow');await tap('Back');await tap('Stables')
 assert.equal((await current()).stats[0].item,1)
 await tap('Back');await tap('Return');await tap('Rest')
 for(let name of ['Archery','Jousting','Sword fighting','Axe throwing','Horse racing']){
 await tap(name);await tap('Compete')
 for(let j=0;j<3;j++){
 if(name==='Archery'){
 let a=await p.locator('canvas#arena').evaluate(el=>{
 let d=el.getContext('2d').getImageData(0,0,240,130).data,k=0
 for(;k<d.length;k+=4)if(d[k]===255&&d[k+1]===197)break
 let r=el.getBoundingClientRect()
 return [r.left+3+(k/4%240)*el.clientWidth/240,r.top+3+(Math.floor(k/960)+6)*el.clientHeight/130]})
 await p.touchscreen.tap(...a)
 }else if(name==='Jousting')await tap('Strike')
 else if(name==='Sword fighting')await tap('Left')
 else if(name==='Axe throwing'){await tap('Set angle');await tap('Set power')}
 else {await p.waitForTimeout(1590-j*230);await tap('Jump')}
 await tap(j===2?'Results':'Next round')
 }
 console.log(name,await p.locator('.note').innerText())
 if(name==='Archery')assert.equal(await p.evaluate(()=>JSON.parse(localStorage.tourney).stats[0].rank),1)
 await tap('Rest')
 }
 await p.reload();await tap('Continue');await tap('Village');await tap('Tavern');await tap('Visit tavern');await tap('Visit tavern');await tap('Sign with');await tap('Back');await tap('Cottage');await tap('Retire');await tap('Enter Hall')
 assert.match(await p.locator('main').innerText(),/Retired/)
 await tap('Back')
 assert.match(await p.evaluate(()=>localStorage.hall),/Elin of Foxbridge/)
 // Reopen a legacy save, then exercise the final with deterministic match scores.
 await p.evaluate(()=>{
  start(defaultHero(),0)
  delete s.hero
  s.week=10
  s.stats[0].rank=3
  save()
 })
 await p.reload();await tap('Continue')
 assert.equal((await current()).stats[0].rank,3)
 await p.evaluate(()=>finish(0,300))
 assert.equal((await current()).stats[0].won,false)
 await tap('Jousting')
 assert.equal(await p.getByText(/Compete/).count(),0)
 await tap('Back');await tap('Archery')
 assert.equal(await p.getByText(/Compete/).count(),1)
 await p.evaluate(()=>finish(0,300))
 assert.equal((await current()).stats[0].won,true)
 assert.equal(await p.evaluate(()=>qualified(s.stats[0])),false)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
