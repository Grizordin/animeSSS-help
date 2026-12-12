// Real gacha module in an offline browser. All fetches are mocked; no live claims.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'..','AnimeSSS_help.user.js'),'utf8');
new vm.Script(source);
function extract(name){
 const match=new RegExp('^([ \\t]*)(?:async )?function '+name+'\\(','m').exec(source);
 const lines=source.slice(match.index).split(/\r?\n/);
 for(let n=2;n<=lines.length;n++)if(lines[n-1]===match[1]+'}'){
  const code=lines.slice(0,n).join('\n');try{new vm.Script('('+code+')');return code;}catch{}
 }
 throw Error(name);
}
let passed=0;const check=(v,label)=>{if(!v)throw Error(label);passed++;};
const prefix='suite_gacha_autoloot_v1_';
const history=[
 {dateKey:'2026-10-21',status:'looted',rewardType:'Card_d',quantity:4,serverResponse:'Вы получили 4 карты D ранга за бесконечную гачу'},
 {dateKey:'2026-10-20',status:'not_looted',rewardType:'Stars'},
 {dateKey:'2026-10-19',status:'looted',rewardType:'Card_e',quantity:1},
 {dateKey:'2026-10-18',status:'looted',rewardType:'Coins',quantity:null,serverResponse:'Вы получили 90 камней духа за бесконечную гачу'},
 {dateKey:'2026-10-17',status:'looted',rewardType:'Exp',quantity:270},
 {dateKey:'2026-10-16',status:'looted',rewardType:'Coins',quantity:null,serverResponse:'Вы получили 70 камней духа за бесконечную гачу'},
 {dateKey:'2026-10-15',status:'no_information'},
 {dateKey:'2026-10-01',status:'looted',rewardType:'Coins',quantity:null,serverResponse:'Вы получили 30 камней духа за бесконечную гачу'},
 {dateKey:'2026-09-30',status:'looted',rewardType:'Stars',quantity:50},
 {dateKey:'2026-09-09',status:'looted',rewardType:'Stone',quantity:null,serverResponse:'Вы получили 3 энергии небесного кирпича за бесконечную гачу'},
 {dateKey:'2026-09-08',status:'looted',rewardType:'Exp',quantity:90},
 {dateKey:'2026-10-21',status:'looted',rewardType:'Card_d',quantity:4},
 {dateKey:'2026-10-21',status:'no_information'}
];
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:1000,height:900}});
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body></body></html>'}));
  await page.goto('https://fixture.invalid/clubs/2/');
  await page.evaluate(({history,prefix})=>{
   window.RealDate=Date;window.testNow=RealDate.parse('2026-10-22T18:03:00Z');
   window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[testNow]));}static now(){return testNow;}};
   window.setInterval=()=>1;
   window.store={[prefix+'reward_history']:JSON.stringify(history),[prefix+'reward_settings']:JSON.stringify({Stars:false,Stone:true,Coins:true})};
   window.GM_getValue=(k,d)=>store[k]??d;window.GM_setValue=(k,v)=>store[k]=v;
   window.cfg={modGachaAutoloot:true};window.logs=[];window.requests=[];window.notifications=[];
   window.suiteTelemetryLog=(...args)=>logs.push(args);window.suiteGetAuthPause=()=>null;
   window.suiteDocumentIsGuest=()=>false;window.suiteIsAuthenticationError=()=>false;window.suiteIsUserHashError=()=>false;
   window.suiteGetUserHash=()=> 'test-placeholder';window.getPageWindow=()=>window;
   window.DLEPush={success:message=>notifications.push(message)};
   window.fetch=async()=>{throw Error('Unexpected fetch');};
   document.body.innerHTML='<div class="club__block"><div class="club__title">Бесконечная гача наград</div></div>';
  },{history,prefix});
  let init=extract('initGachaAutoloot');
  init=init.slice(0,init.lastIndexOf('}'))+'window.testGacha={REWARDS,getRewardHistory,saveRewardHistoryEntry,resolveReceivedReward,extractRewardQuantity,formatRewardAmount,createRewardHistoryPanel,createRewardPanel,runDailyCheck};\n}';
  await page.evaluate('('+init+')()');
  passed+=await page.evaluate(()=>{
   let passed=0;const check=(v,s)=>{if(!v)throw Error(s);passed++;};const g=testGacha;
   for(const amount of [1,2,90,1000]){
    const word=amount===1?'камень':amount===2?'камня':'камней';
    const text=`Вы получили ${amount.toLocaleString('ru-RU')} ${word} духа за бесконечную гачу`;
    const result=g.resolveReceivedReward({reward_type:'Coins'},'Coins',text);
    check(result.rewardType==='Coins'&&result.quantity===amount,'spirit stones '+amount);
   }
   for(const [type,text,count] of [['Stone','Вы получили 1 кирпич',1],['Stone','Вы получили 3 кирпича',3],['Stone','Вы получили 5 кирпичей',5],['Stars','Вы получили 90 звездного рейтинга за бесконечную гачу',90],['Exp','Вы получили 270 опыта за бесконечную гачу',270],['Card_d','Вы получили 4 карты D ранга за бесконечную гачу',4]]){
    check(g.resolveReceivedReward({reward_type:type},type,text).quantity===count,'parse '+type+' '+count);
   }
   check(g.resolveReceivedReward({},'Stone','Вы получили 70 камней духа').rewardType==='Coins','response wording repairs incorrect stored type');
   for(const amount of [1,40,70,1000,2644]){
    const text=`Вы получили ${amount.toLocaleString('ru-RU')} энергии небесного кирпича за бесконечную гачу`;
    check(g.resolveReceivedReward({},'Stone',text).quantity===amount,'real brick energy wording '+amount);
   }
   check(g.resolveReceivedReward({quantity:'1 000'},'Stone','').quantity===1000,'structured amount fallback');
   check(g.resolveReceivedReward({exp:3490000,step:268},'Exp','ok').quantity===null,'club exp and step are not reward amounts');
   check(g.resolveReceivedReward({},'Card_d','ok').quantity===null,'unknown card count is not invented');
   check(g.resolveReceivedReward({quantity:true},'Coins','ok').quantity===null,'boolean is not an amount');
   const rows=g.getRewardHistory();
   check(rows.length===11,'duplicate dates collapsed');
   check(rows.find(x=>x.dateKey==='2026-10-18').quantity===90,'historical spirit stones repaired');
   check(rows.find(x=>x.dateKey==='2026-10-21').quantity===4,'unknown record cannot replace known receipt');
   check(rows.find(x=>x.rewardType==='Stone').rewardLabel==='Кирпич','brick history label repaired');
   check(JSON.stringify(rows)===JSON.stringify(g.getRewardHistory()),'normalization is repeatable');
   return passed;
  });
  await page.getByRole('button',{name:'Просмотр наград'}).click();
  const totals=await page.locator('.suite-gacha-history-card').evaluateAll(cards=>Object.fromEntries(cards.map(c=>[c.querySelector('.suite-gacha-history-card__label').textContent,c.querySelector('.suite-gacha-history-card__value').textContent])));
  check(totals['Камни духа']==='190 камней духа','all-time stones include older than 7 days');
  check(totals['Кирпич']==='3 кирпича','brick total');check(totals['Опыт']==='360 опыта','all-time exp');
  check(totals['Звёздный рейтинг']==='50 звёздного рейтинга','disabled collection never hides past rewards');
  check(totals['Карта D']==='4 карты D ранга','deduplicated receipt counted once');
  check(totals['Карта A']==='0 карт A ранга','no receipts shown as zero');
  check(await page.locator('.suite-gacha-history-day').count()===7,'exactly 7 recent days');
  check(!(await page.locator('.suite-gacha-history-days').textContent()).includes('Вы получили'),'no repeated server messages under parsed rewards');
  check((await page.locator('.suite-gacha-history-body').textContent()).includes('08.09.2026'),'all-time start date disclosed');
  check((await page.locator('.suite-gacha-history-body').textContent()).includes('Дней без точных данных: 1'),'unknown historical day disclosed');
  for(const width of [1000,390,320]){
   await page.setViewportSize({width,height:900});
   check(await page.locator('.suite-gacha-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth&&e.getBoundingClientRect().right<=innerWidth),'dialog fits '+width);
   if(process.env.GACHA_SCREENSHOTS&&width!==320){fs.mkdirSync(path.join(__dirname,'..','output','gacha-history'),{recursive:true});await page.screenshot({path:path.join(__dirname,'..','output','gacha-history',width+'.png')});}
  }
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.getByRole('button',{name:'Выбор награды',exact:true}).click();
  check((await page.locator('.suite-gacha-reward-list').textContent()).includes('Камни духа'),'selection has correct currency label');
  check((await page.locator('.suite-gacha-reward-list').textContent()).includes('Кирпич'),'selection has brick label');
  check(!await page.locator('[data-reward="Stars"]').isChecked(),'stored disabled choice preserved');
  check(await page.locator('[data-reward="Coins"]').isChecked()&&await page.locator('[data-reward="Stone"]').isChecked(),'site reward IDs and stored choices preserved');
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  passed+=await page.evaluate(prefix=>{
   let passed=0;const check=(v,s)=>{if(!v)throw Error(s);passed++;};const g=testGacha;
   store[prefix+'reward_history']='[]';
   for(let n=0;n<70;n++)g.saveRewardHistoryEntry({dateKey:new RealDate(RealDate.UTC(2026,6,1+n)).toISOString().slice(0,10),status:'looted',rewardType:'Coins',quantity:10});
   check(g.getRewardHistory().length===70,'retains more than old 35-day limit');
   const entry=g.getRewardHistory()[0];g.saveRewardHistoryEntry(entry);g.saveRewardHistoryEntry({...entry,status:'no_information',quantity:null});
   check(g.getRewardHistory().length===70&&g.getRewardHistory().reduce((s,r)=>s+r.quantity,0)===700,'repeat receipts and stale checks cannot double or erase totals');
   check(JSON.parse(store[prefix+'reward_history']).length===70,'all-time records persisted');
   return passed;
  },prefix);
  // Actual claim flow, entirely mocked, verifies persistence and anomaly logging.
  for(const [type,text,quantity] of [['Coins','Вы получили 90 камней духа за бесконечную гачу',90],['Stone','Вы получили 1 кирпич за бесконечную гачу',1],['Stone','Вы получили 40 энергии небесного кирпича за бесконечную гачу',40],['Card_d','ok',null]]){
   const result=await page.evaluate(async({prefix,type,text})=>{
    for(const suffix of ['daily_state','last_check','tab_lock','reward_history'])delete store[prefix+suffix];
    testNow=RealDate.parse('2026-10-22T18:07:00Z');requests=[];logs=[];
    window.fetch=async(url,options)=>{
     requests.push({url,method:options?.method||'GET'});
     return new Response(options?.method==='POST'?JSON.stringify({status:text,reward_type:type,step:269}):`<div class="club__block"><div class="club__title">Бесконечная гача наград</div><div class="club__rewards" data-enlightenment="3496000"><div class="club__rewards-item is-available" data-step="269" data-need="3496000"><div class="club__rewards-item-image--${type}"></div><span id="get-gacha-reward">получить</span></div></div></div>`,{status:200});
    };
    await testGacha.runDailyCheck('test');await testGacha.runDailyCheck('test-repeat');
    return {rows:testGacha.getRewardHistory(),requests,logs};
   },{prefix,type,text});
   check(result.rows.length===1&&result.rows[0].quantity===quantity&&result.rows[0].rewardType===type,'claim stored '+type);
   check(result.requests.length===2&&result.requests.filter(r=>r.method==='POST').length===1,'one snapshot and one claim, no repeat '+type);
   check(result.logs.some(r=>r[1]==='reward_parse_incomplete')===(quantity===null),'only unknown amount warns '+type);
  }
  await page.close();
  // Fresh documents share only the userscript's persisted values. Exercise real startup and the retry timer.
  const previous={dateKey:'2026-12-10',status:'looted',step:319,rewardType:'Card_a',quantity:3};
  const stored=(daily=previous,rows=[previous])=>({
   [prefix+'daily_state']:JSON.stringify(daily),[prefix+'reward_history']:JSON.stringify(rows)
  });
  async function reopen(values,time,step,claimed,available,runRetry=false){
   const tab=await browser.newPage();
   try{
    await tab.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
    await tab.goto('https://fixture.invalid/labyrinth/');
    await tab.evaluate(({values,time,step,claimed,available})=>{
     const Clock=Date;
     window.now=Clock.parse(time);window.Date=class extends Clock{
      constructor(...a){super(...(a.length?a:[window.now]));}static now(){return window.now;}
     };
     window.store=values;window.logs=[];window.requests=[];
     window.GM_getValue=(key,d)=>store[key]??d;
     window.GM_setValue=(key,value)=>store[key]=value;
     window.setInterval=(fn,delay)=>{if(delay===60000)window.retry=fn;return 1;};
     window.cfg={modGachaAutoloot:true};
     window.suiteTelemetryLog=(...args)=>logs.push(args);
     window.suiteGetAuthPause=()=>null;
     window.suiteGetUserHash=()=> 'placeholder';
     window.suiteDocumentIsGuest=window.suiteIsAuthenticationError=window.suiteIsUserHashError=()=>false;
     window.getPageWindow=()=>window;window.DLEPush={success(){}};
     window.fetch=async(url,options)=>{
      const method=options?.method||'GET';requests.push(method);
      if(method==='POST')return new Response(JSON.stringify({status:'ok',step,reward_type:'Coins',amount:190}));
      const marker=claimed?'<i class="fal fa-check-circle"></i>':'';
      const item='<div class="club__rewards-item '+(available?'is-available':'is-wait')+'" data-step="'+step+'" data-need="'+(step===319?3796000:3802000)+'">'+
       '<div class="club__rewards-item-image--'+(step===319?'Card_a':'Coins')+'"></div><div class="club__rewards-item-exp">'+marker+'</div></div>';
      return new Response('<div class="club__block"><div class="club__title">Бесконечная гача наград</div><div class="club__rewards" data-enlightenment="'+(step===319?3798540:3802000)+'">'+item+'</div></div>');
     };
    },{values,time,step,claimed,available});
    await tab.evaluate('('+init+')()');
    await tab.waitForFunction(()=>!window.__suiteGachaAutolootState.isRunning);
    if(runRetry)await tab.evaluate(async()=>{now+=60000;await window.retry();});
    return await tab.evaluate(prefix=>({
     store,requests,logs,daily:JSON.parse(store[prefix+'daily_state']),history:JSON.parse(store[prefix+'reward_history']),
     retrying:!!window.__suiteGachaAutolootState.retryTimer
    }),prefix);
   }finally{await tab.close();}
  }
  const waiting=await reopen(stored(),'2026-12-11T18:06:15Z',319,true,true,true);
  check(waiting.daily.status==='waiting'&&waiting.daily.previousStep===319&&waiting.retrying,'yesterday checkmark keeps the new cycle open');
  check(waiting.requests.join()==='GET,GET'&&waiting.history.length===1,'60s retry without POST or false receipt');
  check(waiting.logs.filter(x=>x[1]==='waiting_for_new_step').length===1,'duplicate waiting snapshots do not repeat the diagnostic');
  const again=await reopen(waiting.store,'2026-12-11T18:08:16Z',319,true,false);
  check(again.daily.status==='waiting'&&again.retrying&&again.requests.join()==='GET','stale step is remembered after all tabs close');
  const next=await reopen(again.store,'2026-12-12T05:52:00Z',320,false,true);
  check(next.requests.join()==='GET,POST'&&next.daily.step===320&&next.daily.status==='looted','new step is claimed on reopening after midnight');
  check(next.history.length===2&&next.history[0].dateKey==='2026-12-11'&&next.history[0].step===320,'one receipt per Moscow cycle');
  const done=await reopen(next.store,'2026-12-12T06:00:00Z',320,false,true);
  check(!done.requests.length&&!done.retrying,'no duplicate requests after reopening completed cycle');
  const legacy={dateKey:'2026-12-11',status:'looted_external',detectedOnPage:true,step:319};
  const restored=await reopen(stored(legacy,[{dateKey:legacy.dateKey,status:'no_information'},previous]),'2026-12-11T18:08:00Z',319,true,false);
  check(restored.daily.status==='waiting'&&restored.daily.previousStep===319,'upgrade recovers the prior step from receipts despite the old false completion');
  const recovered=await reopen(restored.store,'2026-12-11T18:10:00Z',320,false,true);
  check(recovered.requests.join()==='GET,POST'&&recovered.history.length===2&&recovered.history[0].status==='looted','real receipt replaces the unconfirmed history entry');
  const external=await reopen(stored(),'2026-12-11T18:12:00Z',320,true,false);
  check(external.daily.status==='looted_external'&&external.history[0].step===320&&external.requests.join()==='GET','new step collected elsewhere is respected');
  const externalAgain=await reopen(external.store,'2026-12-11T18:15:00Z',320,true,false);
  check(!externalAgain.requests.length,'verified external collection stays terminal');
  const untouched=await reopen(stored({...legacy,status:'skipped'}),'2026-12-11T18:12:00Z',320,false,true);
  check(!untouched.requests.length,'intentional skip stays terminal');
  const unknown=await reopen(stored({},[]),'2026-12-11T18:06:10Z',319,true,true);
  check(unknown.daily.reason==='ambiguous_checkmark'&&unknown.retrying&&!unknown.history.length,'fresh install treats contradictory flags as inconclusive');
  const missed=await reopen(stored({dateKey:'2026-12-09',step:318,status:'looted'},[]),'2026-12-11T18:06:10Z',319,true,true);
  check(missed.daily.status==='waiting'&&missed.requests.join()==='GET','stale available checkmark is not conclusive after a missed day');
  console.log(JSON.stringify({result:'GACHA_HISTORY_OK',passed}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
