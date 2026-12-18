// Exercise the same exported scripts as Pages. Advance the arena by hand so
// trial input timing does not depend on the speed of the test machine.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:3000/')
  await page.evaluate(()=>{muted=true;start(defaultHero(),0)})
  await page.getByRole('button',{name:'Archery'}).tap()
  await page.getByRole('button',{name:'League table'}).tap()
  assert.equal(await page.locator('.league tbody tr').count(),8)
  await page.getByRole('button',{name:'Back'}).tap()
  await page.getByRole('button',{name:'Town trial'}).tap()
  await page.getByRole('button',{name:'Practice'}).tap()
  await page.getByRole('button',{name:'Begin trial'}).tap()
  await page.getByRole('button',{name:'Leave practice'}).tap()
  assert.equal(await page.evaluate(()=>s.week),0)
  await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const original=localStorage.tourney
   Math.random=()=>0
   let tick,now=0
   window.requestAnimationFrame=fn=>{tick=fn;return 1}
   performance.now=()=>now
   function run(n){
    for(let j=0;j<n;j++){now+=25;tick(now)}
   }
   function button(text){
    const b=[...document.querySelectorAll('main button')].find(b=>b.textContent===text)
    check(b,'No '+text+' on '+main.innerText);b.click()
   }
   function point(x,y){
    const canvas=document.querySelector('#arena'),b=canvas.getBoundingClientRect()
    canvas.setPointerCapture=()=>{}
    canvas.onpointerdown({clientX:b.x+x*b.width/320,clientY:b.y+y*b.height/180})
   }
   for(let i=0;i<5;i++){
    play(i,true,true)
    button('Begin trial')
    for(let j=0;j<[8,6,3,4,8][i];j++){
     if(i===0){point(116+80*(j%3),66);run(20)}
     if(i===1){point(j%2?195:103,58);run(113)}
     if(i===2){
      run(Math.ceil((3+j)*.85*40)+2)
      for(let k=0;k<3+j;k++)button('Left')
      run(20)
     }
     if(i===3){
      run(75);button('Lock aim');run(20);button('Chop!');run(20)
     }
     if(i===4){button(['Right','Left','Centre'][j%3]);run(99)}
    }
    check(document.querySelector('#readout').textContent.includes('100 pts'),trialNames[i]+' '+main.innerText)
    button('Results')
    check(original===localStorage.tourney,'Practice spent career resources')
   }
   // Play both legs of a County championship using the arena controls.
   const fighter=s.stats[2]
   fighter.rank=1;fighter.item=3;fighter.skill=5;fighter.legacyFinal=true
   s.week=11
   hub()
   sport(2)
   button('Compete · 35 energy')
   for(let bout=0;bout<2;bout++){
    button('Fight');button('Attack')
    for(let k=0;k<2;k++){
     run(22);button('Block');run(12);button('Counter');run(1)
    }
    button(bout?'Second leg · Parry drill':'Next round')
   }
   check(s.week===11&&s.energy===100,'First leg charged early')
   button('Begin trial')
   for(let j=0;j<3;j++){
    run(Math.ceil((3+j)*.76*40)+2)
    for(let k=0;k<3+j;k++)button('Left')
    run(20)
   }
   button('Results')
   check(s.week===12&&s.energy===65&&s.health===92,'Final entry cost')
   check(fighter.rank===2&&fighter.history[0].rounds.length===2,'Two-leg final result')
   start(defaultHero(),0)
   // A drawn fixture and a deadline both update all eight rows exactly once.
   finish(1,(eventRules(1).target-bonus(s.stats[1]))*3)
   const l=s.stats[1].league
   check(l.rows[0].pts===1&&l.rows[1].pts===1,'Draw')
   for(let n=0;n<5;n++)advance()
   check(l.games.length===2&&l.games[1]===null&&l.rows[0].l===1,'Deadline')
   check(l.rows.every(r=>r.w+r.d+r.l===2),'Incomplete match day')
   check(l.rows.reduce((sum,r)=>sum+r.diff,0)===0,'Score difference')
  })
  await page.reload()
  await page.getByRole('button',{name:'Continue'}).tap()
  assert.equal(await page.evaluate(()=>s.stats[1].league.rows[0].pts),1)
  await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg+' at week '+s.week)}
   muted=true
   start(defaultHero(),0)
   // Seven ordinary victories alone cannot buy a promotion.
   for(let n=0;n<11;n++){
    if([2,5,9,10].includes(n))rest()
    else finish(0,300)
   }
   check(topTwo(s.stats[0])&&!promotes(s.stats[0]),'Missing seals')
   rest()
   check(s.stats[0].rank===0&&s.stats[0].lastLeague.rows[0].pts===21,'Unwarranted promotion')
   start(defaultHero(),0)
   for(let i=0;i<5;i++){
    const a=s.stats[i]
    a.skill=5;a.item=3
    for(let season=0;season<6;season++){
     for(let j=0;j<11;j++){
      if([2,5,9,10].includes(j))rest()
      else finish(i,300,[],[0,3,4,6,7].includes(j))
     }
     check(week()===12&&placeOf(a.league)===1,'Week 12')
     check(a.league.rows.every(r=>r.w+r.d+r.l===7),'Round robin')
     check(qualified(a)===[false,true,false,true,true,true][season],'Qualification')
     if(qualified(a))finish(i,300,[],true,100)
     else rest()
     check(a.rank===[1,2,2,2,3,3][season],'Promotion')
     check(freshSeals(a).length===0&&a.league.games.length===0,'League reset')
    }
    check(a.won,'Crown')
   }
   check(crowns()===5&&socialTitle()==='Grand Champion','Grand Champion')
   while(age()<59)advance()
   for(let j=0;j<12;j++)advance()
   check(!s&&localStorage.hall.includes('Grand Champion'),'Retirement')
  })
  assert.deepEqual(errors,[])
  console.log('Trials, fixtures, promotion, five crowns and retirement passed')
 }finally{await browser.close()}
})()
