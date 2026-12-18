// Play through the exported UI with deterministic dice and arena frames.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'})
 try{
  const p=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
  await p.evaluate(()=>{muted=true;start(defaultHero(),0)})
  const touch=await p.context().newCDPSession(p)
  async function swipe(left=true,y=395){
   for(let k=0;k<=6;k++){
    const x=left?278-34*k:74+34*k
    await touch.send('Input.dispatchTouchEvent',{type:k===0?'touchStart':k===6?'touchEnd':'touchMove',touchPoints:k===6?[]:[{x,y}]})
   }
  }
  const district=()=>p.evaluate(()=>currentDistrict())
  assert.equal(await p.locator('.grounds button').count(),3)
  assert.equal((await p.locator('.grounds h2').innerText()).trim(),'Tournament District')
  const training=await p.locator('.entries button').first().boundingBox()
  await swipe(true,training.y+training.height/2)
  assert.equal(await district(),1)
  for(const i of [2,3,4,5,6,7,0]){
   await swipe()
   assert.equal(await district(),i)
  }
  await swipe(false)
  assert.equal(await district(),7)
  await p.keyboard.press('ArrowRight')
  assert.equal(await district(),0)
  assert.equal(await p.evaluate(()=>s.week),0)
  await p.evaluate(()=>play(0,true))
  await swipe()
  assert.equal(await p.locator('#arena').count(),1)
  assert.equal(await district(),null)
  await p.evaluate(()=>{
   muted=true
   start(defaultHero(),1)
   const check=(value,msg)=>{if(!value)throw Error(msg)}
   // Exercise every threshold, including exact scores and level 20.
   for(let i=0;i<5;i++){
    const a=s.stats[i]
    const previous=s.stats[(i+4)%5].drills.slice()
    let prior=-1
    for(let n=1;n<=20;n++){
     const d=course(i,n),[one,two,three]=targets(n)
     check(one>prior&&one<two&&two<three&&three<=100,'Invalid targets')
     check([one-1,one,two,three].every((x,k)=>starsFor(n,x)===k),'Star boundary')
     prior=one
     const old=handling(a)
     s.energy=100
     const before=s.week
     gradeDrill(d,one)
     check(cleared(a)===n&&handling(a)>old,'Control progression')
     check(s.energy===85&&s.week===before+1,'New level cost')
     gradeDrill(d,three)
     gradeDrill(d,one-1)
     check(s.energy===85&&s.week===before+1&&a.drills[n-1]===three,'Replay cost or best')
    }
    check(totalStars(a)===60&&skillPoints(a)===15,'Maximum mastery')
    check(JSON.stringify(previous)===JSON.stringify(s.stats[(i+4)%5].drills),'Sport isolation')
   }
   start(defaultHero(),0)
   const a=s.stats[0]
   a.skill=5
   delete a.drills
   hub()
   check(skillPoints(a)===15&&cleared(a)===0,'Legacy skill')
   const click=text=>{
    const b=[...main.querySelectorAll('button')].find(b=>!b.closest('[hidden]')&&b.textContent.includes(text))
    check(b&&!b.disabled,'Unavailable button '+text+' on '+main.innerText)
    b.click()
   }
   Math.random=()=>0
   let tick,time=0
   window.requestAnimationFrame=fn=>{tick=fn;return 1}
   performance.now=()=>time
   function run(frames){for(let k=0;k<frames;k++) {time+=50;tick(time)}}
   click('Training');click('Archery');click('Train ·');click('Begin drill')
   for(let k=0;k<5;k++){
    const canvas=main.querySelector('canvas')
    canvas.onpointerdown({clientX:0,clientY:0})
    run(11)
   }
   check(a.drills[0]===0&&cleared(a)===0&&s.week===1&&s.energy===85,'Failed training')
   click('Review drill')
   check(main.querySelectorAll('.level:disabled').length===19,'Failed drill opened level 2')
   s.energy=14
   click('Train ·')
   check(!main.querySelector('canvas')&&s.week===1,'Entry energy')
   start(defaultHero(),0)
   click('Village');click('Dirty Alley');click('Dice gambling');click('Low ·')
   check(s.gold===32,'Winning roll')
   click('High ·')
   check(s.gold===30,'Losing roll')
   let face=0
   Math.random=()=>face++%2?.99:0
   click('Seven ·')
   check(s.gold===40,'Seven profit')
   Math.random=()=>0
   click('Back');click('Cockfighting');click('Start bout')
   check(s.gold===35&&JSON.parse(localStorage.tourney).gold===35,'Stake persisted')
   const score=()=>main.querySelector('.pit-score strong').textContent
   const choose=index=>main.querySelectorAll('.pit-move')[index].click()
   for(let j=0;j<3;j++){
    check(clashResult(j,j)===0,'Tie')
    check(clashResult((j+1)%3,j)===1,'Winning counter')
    check(clashResult((j+2)%3,j)===-1,'Losing counter')
   }
   // Deterministic Eggbert cycles Peck, Dodge, Flap.
   choose(0);choose(1)
   check(score()==='0 – 0'&&main.querySelector('.clash').textContent.includes('Tie'),'Tie and duplicate input')
   run(28);choose(0)
   check(score()==='0 – 1','Wrong counter')
   for(const counter of [0,1,2]){run(28);choose(counter)}
   check(score()==='3 – 1'&&s.gold===45&&JSON.parse(localStorage.tourney).gold===45,'Rooster win')
   run(30)
   click('Play again');click('Free practice')
   for(const counter of [1,2,0]){choose(counter);run(28)}
   check(score()==='3 – 0'&&s.gold===45,'Free practice')
   click('Play again');click('Start bout')
   run(260)
   check(score()==='0 – 3'&&s.gold===40,'Rooster timeout')
   click('Back to alley');click('1v1 fights');click('Muddy Ned')
   check(s.gold===35&&s.health===95&&s.energy===85,'Bout entry')
   click('Fight');click('Attack')
   for(let k=0;k<2;k++){
    run(11);click('Dodge');run(6);click('Counter');run(1)
   }
   check(s.gold===45,'Paid fight win')
   click('Choose rival');click('Lady Knuckles');click('Fight')
   for(let k=0;k<250&&main.querySelector('#arena');k++)run(1)
   check(s.gold===25&&main.innerText.includes('Defeat'),'Fight loss')
   check(s.week===0&&s.stats.every(a=>!a.league.games.length&&!a.road.wins),'Alley affected league')
   click('Choose rival');click('Lady Knuckles')
   check(s.gold===5,'Abandoned fight stake')
  })
  await p.reload()
  await p.getByRole('button',{name:'Continue'}).tap()
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.energy,s.health]),[5,55,85])
  await p.evaluate(()=>{s.gold=0;dirtyAlley()})
  await p.getByRole('button',{name:'Dice gambling'}).tap()
  assert.equal(await p.locator('.activities button:disabled').count(),6)
  assert.deepEqual(errors,[])
  console.log('Training progression, replays, dice, rooster bouts and paid duels passed')
 }finally{await browser.close()}
})()
