// Exercise the career additions against the same export that goes to Pages.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
  await p.evaluate(()=>{muted=true;start(defaultHero(),0);sport(2)})
  const tap=name=>p.getByRole('button',{name}).first().tap()
  const save=()=>p.evaluate(()=>localStorage.tourney)
  await tap('Intimidate')
  // Keep the 3D renderer on its native loop while we drive the arena clock.
  await p.evaluate(()=>{
   const request=window.requestAnimationFrame,clock=performance.now
   let now=performance.now(),next
   performance.now=()=>now
   window.requestAnimationFrame=fn=>{next=fn;return 0}
   const compete=[...main.querySelectorAll('button')].find(b=>b.textContent.startsWith('Compete'))
   compete.click()
   const click=name=>[...document.querySelectorAll('main button')].find(b=>b.textContent===name).click()
   const run=n=>{for(let j=0;j<n;j++){now+=25;next(now)}}
   for(let j=0;j<2;j++){
    click('Fight');click('Attack')
    for(let k=0;k<2;k++){
     run(22);click('Dodge');run(12);click('Counter');run(1)
    }
    click(j?'Results':'Next round')
   }
   window.requestAnimationFrame=request
   performance.now=clock
  })
  const won=await save()
  assert.equal(JSON.parse(won).stats[2].history[0].win,true)
  await tap('Slow-motion replay')
  await p.waitForSelector('.playing progress')
  await p.waitForFunction(()=>document.querySelector('progress')?.value>0)
  await tap('Back to results')
  assert.equal(await save(),won)
  await tap('Continue')
  await tap('Village')
  assert.match(await p.locator('.admirer').innerText(),/cutlery/)
  await p.reload()
  await tap('Continue')
  await p.evaluate(()=>duels())
  await tap('Bitter rival')
  await tap('Issue challenge')
  await tap('Archery')
  await tap('Salute')
  assert.equal(await p.evaluate(()=>replyChoice()),0)
  await tap('Accept')
  assert.equal(await p.locator('body').getAttribute('data-sky'),'wind')
  await p.evaluate(()=>{
   const check=(value,msg)=>{if(!value)throw Error(msg)}
   check(s.world.issues[0].title.includes('Scandal'),'Scandal headline')
   const rival=s.world.roster.find(r=>r.bond===-2)
   check(rival.meetings[2].win,'Lost rival memory')
   const ticket={id:rival.id,week:s.week}
   finish(0,0,[],false,null,false,{ticket,reply:0})
   check(rival.bond===-1&&s.stats[0].league.games.length===0,'Challenge affected the table')
   check(!guestEvent(0,{...ticket,week:s.week}),'Duplicate challenge')
   const after=localStorage.tourney
   finish(0,300,[],false,null,false,{ticket})
   check(localStorage.tourney===after,'Stale challenge charged again')
   start(defaultHero(),0)
   const r=opponent(0)
   s.health=27
   finish(0,0)
   check(injuryWeeks()===2&&bonus(s.stats[0])===3,'Injury cost')
   const purse=s.gold
   treatInjury(()=>{})
   check(!injuryWeeks()&&purse-s.gold===12,'Healer')
   const revenge={id:r.id,week:s.week}
   check(guestEvent(0,revenge).prize===40,'Revenge purse')
   finish(0,300,[],false,null,false,{ticket:revenge,reply:0})
   check(s.stats[0].history[0].revenge&&s.stats[0].league.games.length===1,'Revenge settlement')
   s.injury={name:'Sore shoulder',until:s.week+2}
   rest()
   check(!injuryWeeks(),'Rest failed to heal')
   s.estate.fame=15
   check(invitationOpen(),'Invitation locked')
   const invite={id:invitedOpponent(1).id,week:s.week,invite:true}
   finish(1,300,[],true,100,false,{ticket:invite})
   check(!invitationOpen()&&s.stats[1].history[0].invite&&!s.stats[1].road.finals&&!s.stats[1].league.games.length,'Invitational settlement')
   check(forecast(11).night&&forecast(11).weather==='snow','Winter final')
   // Dormant sports keep their place. An active bottom-two finish sends
   // the athlete down one tier, preserving titles and old progress.
   start(defaultHero(),0)
   const [a,b]=s.stats
   for(const n of [a,b]){n.rank=3;n.league.rank=3;n.won=true}
   a.road.finals=1
   for(let j=0;j<3;j++)finish(0,0)
   while(s.week<12)advance()
   check(a.rank===2&&a.won&&a.lastLeague.relegated&&b.rank===3,'Relegation rules')
   promote(0)
   check(a.road.finals===1&&a.won,'Licence progress lost')
   start(defaultHero(),0)
   const contender=s.stats[2]
   contender.rank=2
   contender.league=newLeague(2)
   for(let n=0;n<7;n++)playRound(contender.league,{score:100,target:20})
   check(contender.league.results.flat().length===21,'Other fixtures')
   const initial=s.gold
   while(s.week<12)advance()
   check(s.gold===initial+75&&contender.league.holder===-1,'Title awards')
   check(s.world.issues[0].extra.includes('dethrones'),'Title news')
   division(2,true)
  })
  const before=await save()
  await tap('Watch other results')
  await p.locator('.results-feed button').last().tap()
  await tap('Earlier')
  await p.waitForSelector('#world.live')
  assert.equal(await p.locator('.results-feed button').count(),3)
  assert.equal(await save(),before)
  await p.evaluate(()=>play(2,true))
  await tap('Fight')
  for(const [width,height] of [[320,568],[416,900],[568,320],[1280,800]]){
   await p.setViewportSize({width,height})
   assert.ok(await p.locator('#controls .grid button').evaluateAll(buttons=>buttons.length===4&&buttons.every(b=>{
    const r=b.getBoundingClientRect()
    return b.scrollWidth<=b.clientWidth&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })), 'Sword controls at '+width+'px')
  }
  assert.deepEqual(errors,[])
  console.log('Rival memories, challenges, invitations, injuries, league awards, relegation and replays passed')
 }finally{await browser.close()}
})()
