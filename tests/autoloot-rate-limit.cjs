// Actual production functions, fake clock/storage/network. No live account requests.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','AnimeSSS_help.user.js'),'utf8');
new vm.Script(source);
function extract(name){
 const m=new RegExp('^([ \\t]*)(?:async )?function '+name+'\\(','m').exec(source);if(!m)throw Error(name);
 const lines=source.slice(m.index).split(/\r?\n/);
 for(let n=2;n<=lines.length;n++)if(lines[n-1]===m[1]+'}'){
  const code=lines.slice(0,n).join('\n');try{new vm.Script('('+code+')');return code;}catch{}
 }
 throw Error('extract '+name);
}
const funcs=['autoLootRateLimitError','readAutoLootRateLimit','checkAutoLootRateLimit','pauseAutoLootForRateLimit',
 'confirmAutoLootRateLimitRecovery','fetchData','scheduleNext','restoreTimerFromStorage','mainCardCheckLogic','registerAutoLootSkip','toggleWatch',
 'saveDiagnosticLog','installStorageListener','removeStorageListener','getPanelCountdown','handleCardError',
 'collectWatchSnowStone','getGmStoreKey','diagnosticSecretId','diagnosticTruncate','diagnosticSanitize',
 'diagnosticSanitizeBody','diagnosticParseResponse','watchRewardsActive','readWatchGundamState','isWatchGundamClickable',
 'getWatchGundamPage','watchGundamContext','watchGundamDetails','watchGundamWaitReason','createWatchGundamFrame','prepareWatchGundamFrame','flushWatchFrameSnow','queueWatchFrameSnow','runWatchGundamFrames',
 'showWatchGundamWaitingPanel','getWatchGundamTripId','startWatchGundamTrip','waitForWatchGundamTrip',
 'returnFromWatchGundamTrip','runWatchGundamTrip','resumeWatchAfterGundamTrip',
 'finishWatchGundamAfterSnow','watchGundamAfterSnowClaim','scheduleWatchGundamProbe','refreshWatchGundamWidget',
 'stopWatchGundamObserver','recordWatchGundamCollection','collectWatchGundam'].map(extract).join('\n');
const rewardPatterns=['CPT_WATCH_SNOW_RE','CPT_WATCH_GUNDAM_RE'].map(name=>{
 const line=source.match(new RegExp('^  const '+name+' = .+;$','m'));
 if(!line)throw Error(name);
 return line[0];
}).join('\n');
let checks=0;function check(v,m){assert.ok(v,m);checks++;}
function runtime(storage=new Map(),domain='animesss.tv',tabStorage=new Map()){
 const c=vm.createContext({Response,Headers,URL,URLSearchParams,AbortSignal,Date,storage,tabStorage,domain,structuredClone,crypto:require('node:crypto').webcrypto});
 vm.runInContext(`
 let now=Date.parse('2026-10-24T12:00:00Z');const RealDate=Date;
 Date=class extends RealDate {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
 const RATE_LIMIT_PAUSE_MS=60000,RATE_LIMIT_STATE_KEY='rate_Test',LAST_SUCCESSFUL_REQUEST_KEY='last';
 const AW_GM_DB_PREFIX='test_Test_',DIAGNOSTIC_TEXT_LIMIT=30000;
 const CHECK_NEW_CARD_INTERVAL=177000,EMPTY_DB_RECHECK_MS=60000,RESUME_DELAY_MS=300;
 const STORAGE_KEY_WATCH='enabled',PAUSE_ON_LIMIT_ENABLED_KEY='pauseOnLimit',COLLECTION_PAUSED_KEY='paused',PAUSE_DATE_KEY='date',SMART_PROGRESSION_KEY='progress';
 const RETRY_NO_HASH_MS=5000,NEXT_LOOP_EXTRA_DELAY=0,NO_CARD_RETRY_DELAY_MS=15000,MAX_FAILED_ATTEMPTS_KEY='maxFailures';
 const GUNDAM_PAGE_PATH='/aniserials/video/action/2919-pokemon.html',GUNDAM_TRIP_TIMEOUT_MS=300000;
 const GUNDAM_TRIP_STORAGE='aw_gundam_trip_v1';
 ${source.match(/^ +const GUNDAM_FRAME_.+$/gm).join('\n')}
 const TAB_LOCK_KEY='lock',TAB_ID='tab',ANIME_DB_KEY='db';let storageListenerId=null,storageHandler=null,rateLimitStorageListenerId=null;
 let rateLimitUntil=0,scriptEnabledWatch=true,checkNewCardTimeoutId=null,nextRunAt=0,isLoopRunning=false;
 let visible=true,leader=true,animeDbEmpty=false,pauseOnLimitEnabled=true,diagnosticRequestSequence=0,panelPaused=false;
 const formatMs=ms=>String(ms);
 const currentUser='Test',cfg={modAutoLootCards:true},unsafeWindow={dle_login_hash:'test-only',new_hidden_game:0};
 let watchGundamNode=null,watchGundamObserver=null,watchGundamProbe=null,watchGundamAfterSnow=null;
 let watchGundamBusy=false,watchGundamSeenDay='',watchGundamHandledDay='',watchGundamCollectedDay='';
 let resolveWatchGundamTrip=null,watchGundamTripDeadline=0,watchGundamFrame=null;
 let gundamWidget=null;
 const window={__suiteAutoLootCardsInstalled:true,innerWidth:1000,innerHeight:600,addEventListener(){},removeEventListener(){}};
 window.top=window;
 const body={children:[],append(...nodes){this.children.push(...nodes);for(const node of nodes){node.isConnected=true;for(const child of node.children)child.isConnected=true;}}};
 const document={hasFocus:()=>true,visibilityState:'visible',querySelector:()=>gundamWidget,body,
  createElement(tag){return {tag,style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},
   append(...nodes){this.children.push(...nodes);},remove(){this.isConnected=false;body.children=body.children.filter(n=>n!==this);}};}};
 const snowMessage='Вы нашли снежный камень духа и стали ближе к небесному просветлению, ваша награда 100 камней духа';
 const gundamMessage='Гандаму было приятно пообщаться и он оставил в награду 100 камней духа';
 function makeGundam(moving=false){
  return {isConnected:true,moving,x:550,classList:{contains:()=>gundamWidget.moving},closest:()=>({}),
   getBoundingClientRect:()=>({left:gundamWidget.x,right:gundamWidget.x+60,width:60,top:500,bottom:590,height:90})};
 }
 const getComputedStyle=()=>({visibility:'visible',pointerEvents:'auto'});
 class MutationObserver{
  constructor(callback){this.callback=callback;this.observed=[];}
  observe(node,options){this.observed.push([node,options]);}
  disconnect(){this.observed.length=0;}
 }
 const location=new URL('https://'+domain+'/labyrinth/');
 const navigations=[];
 let canNavigate=false;
 location.replace=url=>{
  if(!canNavigate) throw Error('navigation unavailable');
  location.href=new URL(url,location.href).href;
  navigations.push(location.href);
 };
 const sessionStorage={getItem:k=>tabStorage.get(k)??null,setItem:(k,v)=>tabStorage.set(k,v),removeItem:k=>tabStorage.delete(k)};
 const logs=[],requests=[],replies=[],notices=[],skippedEpisodes=[],timers=new Map(),listeners=new Map();let tid=0,lid=0,processed=0;
 const cptShow=(...args)=>notices.push(args);
 const snowNotices=[],snowLocks=new Map();
 const navigator={locks:{request(key,callback){
  const pending=(snowLocks.get(key)||Promise.resolve()).then(callback,callback);
  snowLocks.set(key,pending.catch(()=>{}));return pending;
 }}};
 const GM_getValue=async(k,d)=>structuredClone(storage.has(k)?storage.get(k):d);
 const GM_setValue=async(k,v)=>{const old=storage.get(k);storage.set(k,structuredClone(v));for(const l of listeners.values())if(l.key===k)l.fn(k,old,v);};
 const GM_deleteValue=async k=>storage.delete(k);
 const GM_addValueChangeListener=(key,fn)=>{listeners.set(++lid,{key,fn});return lid;},GM_removeValueChangeListener=id=>listeners.delete(id);
 const setTimeout=(fn,ms)=>{timers.set(++tid,{fn,ms});return tid;},clearTimeout=id=>timers.delete(id);
 function fireTimer(id){const timer=timers.get(id);if(timer){timers.delete(id);timer.fn();}}
 const suiteTelemetryLog=(module,event,data,level)=>logs.push({module,event,data:data.data,level});
 const diagnosticSanitizeHeaders=()=>({});
 const getMoscowTimeString=()=>'',readTabLock=()=>null,suiteGetAuthPause=()=>false,suiteIsAuthenticationError=()=>false;
 const startTabLockHeartbeat=()=>{},stopTabLockHeartbeat=()=>{},removeTabLockIfMine=()=>{},suiteTelemetryPersistPending=async()=>{};
 const log=()=>{},warn=()=>{},error=()=>{},updateButtonState=()=>{},renderPanelLiveState=()=>{};
 let skipGuardStopped=false;
 const stopNotices=[],showMessageModal=(...args)=>stopNotices.push(args);
 const safePush=(...args)=>snowNotices.push(args);
 const stopMainCardCheckLogic=()=>{nextRunAt=0;isLoopRunning=false;};
 const isTabVisible=()=>visible,isThisTabLeader=()=>leader,tryAcquireTabLock=()=>leader,claimTabLock=()=>leader,isLockStale=()=>false;
 const refreshAnimeDbEmptyState=async()=>false,clearAnimeDbEmptyState=async()=>{},getMskDateKey=()=>new Date(now+10800000).toISOString().slice(0,10);
 const updateCardCounter=async()=>{},setDailyProgress=async()=>{},getMsUntilMskMidnight=()=>3600000;
 const state={index:0,ep_offset:2,failed_attempts:1,cards_collected:3};
 const pool=[{anime_id:1,min_ep:1,s:1,t_id:1,t_title:'T'}];
 const order=[1,2,3],buildOrderedPool=async()=>pool,updateSmartTarget=async()=>state,getEpOrder=async()=>order;
 const isCurrentServerDayConfirmed=async()=>false,confirmCurrentServerDay=async()=>{},ensureDailyKodikWarmup=async()=>{};
 const processCardReward=async()=>{processed++;},saveRequestLog=async()=>{};
 const saveSkippedEpisode=async data=>skippedEpisodes.push(data);
 const fetch=async(url,opts)=>{requests.push({url,method:opts?.method,body:opts?.body,at:now});const reply=replies.shift();if(!reply)throw Error('unexpected network');if(reply instanceof Error)throw reply;return reply;};
 `+rewardPatterns+'\n'+funcs,c);
 return {c,run:s=>vm.runInContext(s,c),storage};
}
async function main(){
 // Every stage stops immediately even when requireOk=false on preparation requests.
 for(const stage of [0,1,2]){
  const r=runtime();
  r.run(`for(let i=0;i<${stage};i++)replies.push(new Response('{}'));replies.push(new Response('limited',{status:429}));`);
  await r.run('mainCardCheckLogic()');
  check(r.run('requests.length')===stage+1,'chain stopped at stage '+stage);
  check(r.run('rateLimitUntil-now')===60000,'fixed one minute at stage '+stage);
  check(r.run('state.failed_attempts===1 && state.ep_offset===2 && state.cards_collected===3'),'429 preserves progress');
  check(r.run('skippedEpisodes.length')===0,'429 never skips an episode');
  check(r.run('nextRunAt-now')===60000,'timer schedules cooldown, not 15s');
  check(r.run('getPanelCountdown().full').includes('429'),'existing countdown explains HTTP pause');
  check(r.run("logs.filter(e=>e.event==='rate_limit_paused').length")===1,'one pause record per actual 429');
  check(r.run("logs.find(e=>e.event==='rate_limit_paused').level")==='warn','pause is warning');
  r.run('now+=59999');await r.run('mainCardCheckLogic()');
  check(r.run('requests.length')===stage+1,'no traffic during pause');
  r.run('now+=1;replies.push(new Response("{}"),new Response("{}"),new Response(JSON.stringify({cards:[{id:1}]})))');
  await r.run('mainCardCheckLogic()');
  check(r.run('processed')===1,'reward processing resumes normally');
  check(!r.storage.has('rate_Test'),'successful card response clears cooldown');
  check(r.run("logs.filter(e=>e.event==='rate_limit_resumed').length")===1,'one resume event for entire chain');
  check(r.run("logs.find(e=>e.event==='rate_limit_resumed').data.waitedMs")===60000,'actual wait logged');
  check(r.run("logs.find(e=>e.event==='rate_limit_recovered').level")==='info','recovery is not an error');
 }
 const repeat=runtime();
 for(let i=0;i<4;i++){
  repeat.run("replies.push(new Response('{}',{status:429}))");await repeat.run('mainCardCheckLogic()');
  check(repeat.run('nextRunAt-now')===60000,'repeated 429 does not increase wait '+i);
  repeat.run('now+=60000');
 }
 for(const [header,expected] of [[null,60000],['30',60000],['120',120000],['garbage',60000],['Sat, 24 Oct 2026 12:03:00 GMT',180000]]){
  const r=runtime();r.c.retryHeader=header;
  r.run("replies.push(new Response('limited',{status:429,headers:retryHeader?{'Retry-After':retryHeader}:{}}))");
  await r.run('mainCardCheckLogic()');
  check(r.run('rateLimitUntil-now')===expected,'Retry-After policy '+header);
 }
 const first=runtime();first.run("replies.push(new Response('limited',{status:429}))");await first.run('mainCardCheckLogic()');
 const other=runtime(first.storage);other.run('now+=20000');
 check(await other.run('restoreTimerFromStorage()'),'reload restores pending pause');
 check(other.run('nextRunAt-now')>=40000,'reload retains remaining time');
 other.run('scheduleNext(300)');check(other.run('nextRunAt-now')===40000,'focus cannot shorten known pause');
 await other.run('mainCardCheckLogic()');check(other.run('requests.length')===0,'new tab reads shared pause before any request');
 other.run('now+=40000;visible=false');await other.run('mainCardCheckLogic()');check(other.run('requests.length')===0,'hidden tab does not resume');
 other.run('visible=true;leader=false');await other.run('mainCardCheckLogic()');check(other.run('requests.length')===0,'nonleader does not resume');
 const listener=runtime();listener.run('installStorageListener()');
 await listener.run("GM_setValue(RATE_LIMIT_STATE_KEY,{blockedAt:now,until:now+60000})");
 check(listener.run('nextRunAt-now')===60000,'GM notification updates active timer');
 listener.run('removeStorageListener()');check(listener.run('listeners.size')===0,'all listeners cleaned up');
 // Partial resumption followed by another restriction must not be reported recovered.
 const again=runtime();again.run("replies.push(new Response('limited',{status:429}))");await again.run('mainCardCheckLogic()');
 again.run("now+=60000;replies.push(new Response('{}'),new Response('limited',{status:429}))");await again.run('mainCardCheckLogic()');
 check(again.run("!logs.some(e=>e.event==='rate_limit_recovered')"),'preparatory success is not recovery');
 check(again.run('requests.length')===3,'second restriction prevents reward request');
 await again.run('confirmAutoLootRateLimitRecovery({cards:[]})');check(again.storage.has('rate_Test'),'late successful response cannot clear current pause');
 again.run('now+=60000');await again.run("checkAutoLootRateLimit('/ajax/card_for_watch/')");
 await again.run('confirmAutoLootRateLimitRecovery(null)');check(again.storage.has('rate_Test'),'null response is not recovery');
 const failed=runtime();failed.run("replies.push(new Response('limited',{status:429}))");await failed.run('mainCardCheckLogic()');
 failed.run("now+=60000;replies.push(new Error('offline'))");await failed.run('mainCardCheckLogic()');
 check(failed.run("!logs.some(e=>e.event==='rate_limit_recovered')"),'network failure after pause is not recovery');
 const empty=runtime();empty.run('state.failed_attempts=0');
 empty.run("replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({reason:'no'})))");await empty.run('mainCardCheckLogic()');
 check(empty.run("notices[0][2]==='Карта не выпала' && notices[0][3]==='Повторим через 15 секунд.'"),'first empty response has short retry notice');
 check(empty.run('state.failed_attempts===1 && skippedEpisodes.length===0 && nextRunAt-now===15000'),'ordinary retry logic unchanged');
 empty.run("now+=15000;replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({reason:'no'})))");await empty.run('mainCardCheckLogic()');
 check(empty.run("notices[1][2]==='Переходим к следующей серии' && notices[1][3]==='Карта не выпала за 2 попытки.'"),'threshold uses attempt count before reset');
 check(empty.run('state.failed_attempts===0 && skippedEpisodes.length===1'),'threshold still skips and resets');
 check(empty.run("notices.every(n=>n[4]==='cpt-neon-blue')"),'empty result stays informational blue');
 const guarded=runtime();
 guarded.run("state.failed_attempts=0;state.ep_offset=0;order.push(4,5,6)");
 for(let i=1;i<=10;i++){
  guarded.run("now+=20000;replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({reason:'no'})))");
  await guarded.run('mainCardCheckLogic()');
  check(guarded.run('skippedEpisodes.length')===Math.floor(i/2),'only a full series of attempts counts as one skip');
  check(guarded.run('scriptEnabledWatch')===(i<10),'only five consecutive skipped episodes stop the collector');
 }
 check(guarded.storage.get('enabled')===false && guarded.run('nextRunAt')===0,'no retry timer or automatic restart');
 check(guarded.run("stopNotices.length===1 && stopNotices[0][1].includes('Проверьте') && stopNotices[0][1].includes('вручную')"),'visible manual restart warning');
 const reloaded=runtime(guarded.storage);
 await reloaded.run('mainCardCheckLogic()');
 check(reloaded.run('requests.length===0 && !scriptEnabledWatch'),'reload cannot restart the stopped loop');
 check(reloaded.run("getPanelCountdown().compact.includes('5 серий') && getPanelCountdown().full.includes('вручную')"),'remember the reason even when the panel is collapsed');
 await reloaded.run('toggleWatch()');
 check(reloaded.storage.get('enabled')===true && !reloaded.storage.has('test_Test_no_card_streak'),'manual start resets the streak');
 const split=runtime();
 for(let i=1;i<=4;i++)await split.run('registerAutoLootSkip("1_s1_e'+i+'")');
 const skipTab=runtime(split.storage);
 check(!(await skipTab.run('registerAutoLootSkip("1_s1_e4")')),'duplicate skip cannot trigger early');
 check(await skipTab.run('registerAutoLootSkip("2_s1_e1")'),'streak survives tab changes and anime boundaries');
 const custom=runtime();custom.storage.set('maxFailures',5);custom.run('state.failed_attempts=4');
 custom.run("replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({reason:'no'})))");await custom.run('mainCardCheckLogic()');
 check(custom.run("notices[0][3]==='Карта не выпала за 5 попыток.'"),'custom attempt threshold appears in notice');
 custom.run("handleCardError('no','site')");check(custom.run("notices[1][2]==='Карта не выпала' && notices[1][3]===''"),'site response does not promise an automatic retry');
 const mixed=runtime();
 mixed.run("pool[0].episode_translations=[{t_id:'20',t_title:'Другой перевод',episodes:[3]}]; replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({cards:[{id:1}]})))");
 await mixed.run('mainCardCheckLogic()');
 check(mixed.run("requests.length===3 && requests.every(r=>r.body?.includes('kodik_data[translation][id]=20') && r.body.includes('kodik_data[episode]=3'))"),'watch requests use the voice that actually has the target episode');
 const snow=runtime();
 snow.run("location.pathname=GUNDAM_PAGE_PATH");
 snow.run("replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({cards:{id:1},snow_stone_gift:' test-snow '})),new Response(JSON.stringify({status:'ok'})));");
 await snow.run('mainCardCheckLogic()');
 await snow.run('Promise.all([...snowLocks.values()])');
 check(snow.run('processed')===1,'snow activation does not replace ordinary card processing');
 check(snow.run("requests.length===4 && requests[3].url==='/index.php?controller=ajax&mod=find_snow_diamond' && requests[3].method==='POST' && requests[3].body.get('code')==='test-snow' && requests[3].body.get('user_hash')==='test-only'"),'automatically activate the returned code through the existing redemption endpoint');
 check(snow.run("snowNotices.length===1 && snowNotices[0][0]==='success'"),'confirmed activation shows success');
 check(snow.run("logs.some(e=>e.event==='snow_stone_collected') && !JSON.stringify(logs).includes('test-snow')"),'confirmed activation logged without exposing gift code');

 const reloadSnow=runtime(snow.storage);
 reloadSnow.run("location.pathname=GUNDAM_PAGE_PATH");
 reloadSnow.run('let animationStarts=0; unsafeWindow.startSnowGift=()=>{animationStarts++;};');
 await reloadSnow.run("Promise.all([collectWatchSnowStone('test-snow','test-only'), collectWatchSnowStone(' Нет ','test-only'), collectWatchSnowStone(null,'test-only')])");
 check(reloadSnow.run('requests.length')===0,'reload and empty or placeholder rewards make no additional claim');
 reloadSnow.run("replies.push(new Response(JSON.stringify({status:'no'})))");
 await reloadSnow.run("Promise.all([collectWatchSnowStone('another-snow','test-only'),collectWatchSnowStone('another-snow','test-only')])");
 check(reloadSnow.run('requests.length===1 && snowNotices.length===0'),'duplicate callbacks make one request and rejection has no success notice');
 check(reloadSnow.run('animationStarts===0'),'duplicate and rejected codes cannot start the site animation');

 const stoneOnly=runtime();
 stoneOnly.run("location.pathname=GUNDAM_PAGE_PATH");
 stoneOnly.run("replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({reason:'no',snow_stone_gift:12345})),new Response(JSON.stringify({status:'ok'})));");
 await stoneOnly.run('mainCardCheckLogic()');
 await stoneOnly.run('Promise.all([...snowLocks.values()])');
 check(stoneOnly.run("processed===0 && requests.length===4 && requests[3].body.get('code')==='12345'"),'numeric gift code can be redeemed when no card is present');
 check(stoneOnly.run('snowNotices.length===1 && skippedEpisodes.length===1'),'snow claim leaves the no-card response handling in place');

 const limitedSnow=runtime();
 limitedSnow.run("location.pathname=GUNDAM_PAGE_PATH");
 limitedSnow.run("replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({cards:{id:1},snow_stone_gift:'limited-snow'})),new Response('limited',{status:429}));");
 await limitedSnow.run('mainCardCheckLogic()');
 await limitedSnow.run('Promise.all([...snowLocks.values()])');
 check(limitedSnow.run('processed===1 && rateLimitUntil-now===60000'),'snow claim 429 preserves card and uses the existing cooldown');
 limitedSnow.run("now+=60000;replies.push(new Response(JSON.stringify({status:'ok'})));");
 await limitedSnow.run("collectWatchSnowStone('limited-snow','test-only')");
 check(limitedSnow.run("requests.length===5 && snowNotices.length===1"),'explicit throttling permits another attempt if the site repeats the code');

 const followup=runtime();
 followup.run("location.pathname=GUNDAM_PAGE_PATH");
 followup.run("replies.push(new Response(JSON.stringify({status:'ok',text:snowMessage})));");
 await followup.run("collectWatchSnowStone('first-winter-code','test-only',true)");
 check(followup.run("logs.some(e=>e.event==='snow_stone_found' && e.data.hasCard) && snowNotices[0][1]===snowMessage"),'snow occurrence and confirmed reward are recorded');
 followup.run('fireTimer(watchGundamProbe);fireTimer(watchGundamAfterSnow.timer);');
 check(followup.run("logs.some(e=>e.event==='gundam_after_snow'&&!e.data.visible&&e.data.reason==='window_elapsed'&&e.data.animation==='unavailable')"),'absence and missing site starter are recorded once');
 followup.run('let finishSiteAnimation; unsafeWindow.startSnowGift=function(){ if(this!==unsafeWindow) throw Error("wrong page window"); return new Promise(resolve=>{ finishSiteAnimation=()=>{ gundamWidget=makeGundam(); resolve(); }; }); };');
 followup.run("replies.push(new Response(JSON.stringify({status:'ok',text:snowMessage})),new Response(JSON.stringify({status:'ok',result:gundamMessage})));");
 await followup.run("collectWatchSnowStone('second-winter-code','test-only',true)");
 check(followup.run("typeof finishSiteAnimation==='function' && watchGundamAfterSnow.animation==='starting' && snowNotices.length===2"),'snow success starts the site animation without waiting to report the stone');
 followup.run('finishSiteAnimation();');
 await followup.run('Promise.resolve()');
 followup.run('fireTimer(watchGundamProbe);');
 check(followup.run("requests.length===2 && watchGundamObserver.observed.every(o=>o[1].attributeFilter.join() === 'class')"),'two different stones are collected and hidden Gundam is ignored');
 followup.run('gundamWidget.moving=true;gundamWidget.x=1010;watchGundamObserver.callback();fireTimer(watchGundamProbe);');
 check(followup.run('requests.length===2 && watchGundamProbe!==null'),'moving Gundam waits until entering the viewport');
 followup.run('gundamWidget.x=550;fireTimer(watchGundamProbe);');
 await followup.run('Promise.all([...snowLocks.values()])');
 check(followup.run("requests.length===3 && requests[2].url==='/index.php?controller=ajax&mod=new_hidden_game' && requests[2].body.toString()==='user_hash=test-only'"),'Gundam posts only once after becoming clickable');
 check(followup.run("logs.some(e=>e.event==='gundam_after_snow'&&e.data.visible&&!e.data.visibleAtSnowClaim&&e.data.animation==='started') && logs.some(e=>e.event==='gundam_collected'&&e.data.source==='auto') && snowNotices[2][1]===gundamMessage"),'post-snow appearance, confirmation and exact notice are recorded');
 followup.run('watchGundamObserver.callback();fireTimer(watchGundamProbe);');
 await followup.run('Promise.all([...snowLocks.values()])');
 check(followup.run('requests.length')===3,'animation cycles cannot repeat today’s Gundam claim');

 const unavailableAnimation=runtime();
 unavailableAnimation.run("location.pathname=GUNDAM_PAGE_PATH");
 unavailableAnimation.run("unsafeWindow.startSnowGift=()=>Promise.reject(Error('stylesheet failed')); replies.push(new Response(JSON.stringify({status:'ok',text:snowMessage})));");
 await unavailableAnimation.run("collectWatchSnowStone('snow-with-animation-error','test-only')");
 unavailableAnimation.run('fireTimer(watchGundamAfterSnow.timer);');
 check(unavailableAnimation.run("snowNotices[0][1]===snowMessage && logs.some(e=>e.event==='gundam_after_snow' && e.data.animation==='failed')"),'animation load failure leaves the snow reward confirmed and is recorded separately');

 const nextTab=runtime(followup.storage);
 nextTab.run('gundamWidget=makeGundam(true);refreshWatchGundamWidget();fireTimer(watchGundamProbe);');
 await nextTab.run('Promise.all([...snowLocks.values()])');
 check(nextTab.run('requests.length===0 && watchGundamCollectedDay===getMskDateKey()'),'another tab reads today’s confirmed reward from storage');
 nextTab.run("now+=86400000;replies.push(new Response(JSON.stringify({status:'ok',result:gundamMessage})));watchGundamObserver.callback();fireTimer(watchGundamProbe);");
 await nextTab.run('Promise.all([...snowLocks.values()])');
 check(nextTab.run('requests.length')===1,'a new day can collect its own Gundam reward');

 const alreadyGreeted=runtime();
 await alreadyGreeted.run("recordWatchGundamCollection(getMskDateKey(),'site')");
 alreadyGreeted.run('gundamWidget=makeGundam(true);refreshWatchGundamWidget();fireTimer(watchGundamProbe);');
 check(alreadyGreeted.run('requests.length')===0,'manual greeting also reserves the daily reward');
 const disabledGundam=runtime();
 disabledGundam.run('gundamWidget=makeGundam(true);unsafeWindow.new_hidden_game=1;refreshWatchGundamWidget();fireTimer(watchGundamProbe);');
 check(disabledGundam.run('requests.length')===0,'an already-used site state never sends a greeting');
 disabledGundam.run('unsafeWindow.new_hidden_game=0;visible=false;scheduleWatchGundamProbe();');
 check(disabledGundam.run('requests.length===0 && watchGundamProbe===null'),'hidden tabs do not schedule a greeting');

 const uncertainGundam=runtime();
 uncertainGundam.run("replies.push(new Error('connection interrupted'));gundamWidget=makeGundam(true);refreshWatchGundamWidget();fireTimer(watchGundamProbe);");
 await uncertainGundam.run('Promise.all([...snowLocks.values()])');
 uncertainGundam.run('watchGundamObserver.callback();fireTimer(watchGundamProbe);');
 check(uncertainGundam.run("requests.length===1 && logs.some(e=>e.event==='gundam_collect_failed')"),'an uncertain greeting is logged and never resent that day');

 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 // Simulate a pending trip persisted before upgrading.
 async function oldTrip(r,code){
  await r.run(`(async()=>{const id='previous-version';sessionStorage.setItem(GUNDAM_TRIP_STORAGE,id);
   await GM_setValue(GUNDAM_TRIP_STORAGE+'_'+location.host,{id,code:${JSON.stringify(code)},account:currentUser,
    hasCard:true,returnUrl:location.href,resumeAt:nextRunAt,expiresAt:now+GUNDAM_TRIP_TIMEOUT_MS});location.replace(GUNDAM_PAGE_PATH);})()`);
 }
 const readTrip="GM_getValue(GUNDAM_TRIP_STORAGE+'_'+location.host,null)";
 const runTrip='(async()=>runWatchGundamTrip(await '+readTrip+'))()';
 const returnTrip='(async()=>resumeWatchAfterGundamTrip(await '+readTrip+'))()';
 for(const domain of ['animesss.tv','animesss.com']){
  const shared=new Map(),tabStorage=new Map();
  const original=runtime(shared,domain,tabStorage);
  const from='https://'+domain+'/user/cards/?page=2#filters';
  original.run('canNavigate=true; location.href='+JSON.stringify(from)+';');
  await oldTrip(original,'transferred-snow');
  const trip=await original.run(readTrip);
  const url=original.run('location.href');
  check(url==='https://'+domain+'/aniserials/video/action/2919-pokemon.html' && trip.returnUrl===from,'open the Pokémon page in the same tab on the current domain and preserve the full source URL');
  check(!url.includes('transferred-snow') && original.run('navigations.length===1'),'legacy snow code is not in the URL');

  let pokemon=runtime(shared,domain,tabStorage);
  pokemon.run('canNavigate=true; location.href='+JSON.stringify(url)+'; visible=false;');
  pokemon.run("replies.push(new Response(JSON.stringify({status:'ok',text:snowMessage})),new Response(JSON.stringify({status:'ok',result:gundamMessage})));");
  let tabRun=pokemon.run(runTrip);
  await settle();
  check(pokemon.run("body.children[0].style.position==='fixed' && body.children[0].children[1].textContent.includes('5 минут')"),'destination shows a large centered waiting window');
  check(pokemon.run('requests.length===0 && navigations.length===0'),'an initially hidden page keeps waiting without using the snow');
  pokemon.run('visible=true; now+=500; fireTimer([...timers.keys()][0]);');
  await settle();
  check(pokemon.run('requests.length===0 && navigations.length===0'),'a visible destination waits for the native animation function');
  pokemon.run("unsafeWindow.startSnowGift=async()=>{gundamWidget=makeGundam();}; now+=500; fireTimer([...timers.keys()][0]);");
  await settle();
  check(pokemon.run("requests.length===1 && requests[0].body.get('code')==='transferred-snow' && watchGundamObserver!==null"),'destination claims snow once and starts the native animation');
  if(domain==='animesss.com'){
   pokemon=runtime(shared,domain,tabStorage);
   pokemon.run('canNavigate=true; location.href='+JSON.stringify(url)+';');
   pokemon.run("unsafeWindow.startSnowGift=async()=>{gundamWidget=makeGundam();}; replies.push(new Response(JSON.stringify({status:'ok',result:gundamMessage})));");
   tabRun=pokemon.run(runTrip);
   await settle();
   check(pokemon.run('requests.length===0 && watchGundamObserver!==null'),'reloading the destination resumes animation without spending snow twice');
  }
  pokemon.run('gundamWidget.moving=true; watchGundamObserver.callback(); fireTimer(watchGundamProbe);');
  await tabRun;
  check(pokemon.run('location.href')===from && pokemon.run("requests.at(-1).url.includes('new_hidden_game')"),'confirmed Gundam reward returns to the original query and anchor');
  const home=runtime(shared,domain,tabStorage);
  home.run('canNavigate=true; location.href='+JSON.stringify(from)+';');
  await home.run(returnTrip);
  check(home.run('getWatchGundamTripId()===null && requests.length===0 && snowNotices[0][1]===gundamMessage'),'restore original page and show reward without repeating redemption');
  home.run("replies.push(new Response(JSON.stringify({status:'ok'})));");
  await home.run("collectWatchSnowStone('later-snow','test-only')");
  check(home.run('navigations.length===0 && !requests.length && watchGundamFrame.snow.only'),'subsequent snow waits for an anime page after the daily reward');
 }

 const sharedTimeout=new Map(),timeoutTabStorage=new Map();
 const departure=runtime(sharedTimeout,'animesss.tv',timeoutTabStorage);
 departure.run('canNavigate=true;');
 await oldTrip(departure,'snow-before-hidden-timeout');
 const hidden=runtime(sharedTimeout,'animesss.tv',timeoutTabStorage);
 hidden.run("canNavigate=true; location.href=new URL(GUNDAM_PAGE_PATH,location.href).href; visible=false;");
 const hiddenTrip=hidden.run(runTrip);
 await settle();
 hidden.run('now+=GUNDAM_TRIP_TIMEOUT_MS; fireTimer([...timers.keys()][0]);');
 await hiddenTrip;
 const timeout=await hidden.run(readTrip);
 check(hidden.run("location.pathname==='/labyrinth/' && requests.length===0") && timeout.result.reason==='tab_hidden','return after timeout with the prerequisite that stayed unavailable');
 const fallback=runtime(sharedTimeout,'animesss.tv',timeoutTabStorage);
 fallback.run("canNavigate=true; replies.push(new Response(JSON.stringify({status:'ok'})));");
 await fallback.run(returnTrip);
 check(fallback.run("navigations.length===0 && requests.length===0 && watchGundamFrame.snow.only && watchGundamFrame.snow.pending[0].code==='snow-before-hidden-timeout'"),'recover unspent snow only through the anime frame without restarting the trip');

 const rewardTimeoutStorage=new Map(),rewardTimeoutTab=new Map();
 const rewardDeparture=runtime(rewardTimeoutStorage,'animesss.tv',rewardTimeoutTab);
 rewardDeparture.run('canNavigate=true;');
 await oldTrip(rewardDeparture,'snow-without-appearance');
 const waiting=runtime(rewardTimeoutStorage,'animesss.tv',rewardTimeoutTab);
 waiting.run("canNavigate=true; location.href=new URL(GUNDAM_PAGE_PATH,location.href).href; unsafeWindow.startSnowGift=async()=>{}; replies.push(new Response(JSON.stringify({status:'ok'})));");
 const waitingTrip=waiting.run(runTrip);
 await settle();
 waiting.run('now+=120000; fireTimer(watchGundamAfterSnow.timer);');
 check(waiting.run('location.pathname===GUNDAM_PAGE_PATH && requests.length===1'),'keep waiting for Gundam after the short diagnostic window');
 waiting.run('now+=GUNDAM_TRIP_TIMEOUT_MS-120000; fireTimer([...timers].find(([,entry])=>entry.ms===GUNDAM_TRIP_TIMEOUT_MS)?.[0]);');
 await waitingTrip;
 const rewardTimeout=await waiting.run(readTrip);
 check(waiting.run("location.pathname==='/labyrinth/' && requests.length===1") && rewardTimeout.snowCollected && rewardTimeout.result.status==='reward_timeout','return at the five-minute deadline when only the snow was confirmed');
 await waiting.run(returnTrip);
 check(waiting.run('requests.length===1 && getWatchGundamTripId()===null'),'returning after timeout never resends the confirmed snow');

 // An embedded page must skip all suite startup, even if the site has changed window.name.
 for(const child of [{name:'aw-gundam-frame'},{name:'',frameElement:{name:'aw-gundam-frame'}}]){
  const context={window:{top:{},...child}};
  vm.runInNewContext(source,context);
  check(!context.window.__suiteAutoLootCardsInstalled,'the named preview never starts another copy of the helper');
 }
 // A visible, same-origin iframe runs only the site animation. A single parent controls all claims.
 const frameSetup=`
 let starts=0,destroyed=0,framePosts=0,frameSnowPosts=0,frameWidget=null;
 const frameDoc={
  body:{},head:{append(){}},createElement:document.createElement,getElementById:()=>null,
  querySelector:()=>frameWidget
 };
 const framePage={
  location:new URL(GUNDAM_PAGE_PATH,location.href),document:frameDoc,dle_login_hash:'test-only',new_hidden_game:0,
  innerWidth:200,innerHeight:110,SnowGift:{},matchMedia:()=>({matches:false}),
  async startSnowGift(){
   starts++;frameWidget={isConnected:true,moving:false,x:220,ownerDocument:frameDoc,
    classList:{contains:()=>frameWidget.moving},closest:()=>({}),
    getBoundingClientRect:()=>({left:frameWidget.x,right:frameWidget.x+50,width:50,top:10,bottom:90,height:80})};
   this.SnowGift.current={paused:false,elapsed:12500,destroy:()=>{destroyed++;frameWidget=null;framePage.SnowGift.current=null;}};
  },
  fetch(url,opts){if(url.includes('find_snow_diamond'))frameSnowPosts++;else framePosts++;return fetch(url,opts);}
 };
 frameDoc.defaultView=framePage;
 function loadPreview(){const frame=watchGundamFrame.frame;frame.contentWindow=framePage;frame.onload();}
 function movePreview(){frameWidget.moving=true;frameWidget.x=60;watchGundamObserver.callback();fireTimer(watchGundamProbe);}
 `;
 async function openPreview(r){
  r.run(frameSetup);
  r.run("canNavigate=true;replies.push(new Response(JSON.stringify({status:'ok',text:snowMessage})));");
  await r.run("collectWatchSnowStone('preview-snow','test-only',true)");
  await settle();
 }
 async function expirePreview(r){
  r.run('now+=GUNDAM_FRAME_TIMEOUT_MS;fireTimer(watchGundamFrame.timer);');
  await settle();
 }
 for(const domain of ['animesss.tv','animesss.com']){
  const r=runtime(new Map(),domain);
  r.run(frameSetup);
  r.run("canNavigate=true;replies.push(new Response('{}'),new Response('{}'),new Response(JSON.stringify({cards:{id:1},snow_stone_gift:'frame-snow'})),new Response(JSON.stringify({status:'ok'})));");
  await r.run('mainCardCheckLogic()');
  await r.run('Promise.all([...snowLocks.values()])');
  await settle();
  check(r.run('processed===1 && requests.length===3 && navigations.length===0 && watchGundamFrame.attempt===1 && timers.get(watchGundamFrame.timer).ms===120000'),'card bookkeeping only before the two-minute preview');
  check(r.run("watchGundamFrame.frame.src===GUNDAM_PAGE_PATH && watchGundamFrame.panel.style.pointerEvents==='none' && watchGundamFrame.frame.tabIndex===-1"),'small Pokémon preview stays on the current domain, without stealing clicks or focus');
  r.run("gundamWidget=makeGundam(true);refreshWatchGundamWidget();fireTimer(watchGundamProbe);");
  check(r.run('requests.length===3 && !watchGundamObserver'),'a visible parent widget cannot stand in for an unloaded iframe');
  r.run('loadPreview()');await settle();
  check(r.run("requests.length===4 && frameSnowPosts===1 && requests[3].url==='https://'+domain+'/index.php?controller=ajax&mod=find_snow_diamond' && requests[3].body.get('code')==='frame-snow' && logs.some(e=>e.event==='snow_stone_collected' && e.data.route==='iframe')"),'snow is claimed exactly once in the anime frame');
  check(r.run("starts===1 && watchGundamObserver.observed.length===2 && watchGundamNode===frameWidget"),'one observer watches only the frame widget and its root');
  r.run("frameWidget.moving=true;watchGundamObserver.callback();fireTimer(watchGundamProbe);");
  check(r.run('framePosts===0 && watchGundamProbe!==null'),'frame viewport is used instead of the larger parent viewport');
  r.run("replies.push(new Response(JSON.stringify({status:'ok',result:gundamMessage})));movePreview();");
  await r.run('Promise.all([...snowLocks.values()])');await settle();
  check(r.run("framePosts===1 && requests.at(-1).url==='https://'+domain+'/index.php?controller=ajax&mod=new_hidden_game' && navigations.length===0"),'one greeting from the iframe, no navigation');
  check(r.run("body.children.length===0 && watchGundamFrame===null && watchGundamObserver===null && !watchGundamProbe && resolveWatchGundamTrip===null"),'success removes frame, observer and callbacks');
  check(r.run("logs.some(x=>x.event==='gundam_frame_result' && x.data.status==='collected' && x.data.attempt===1) && !/frame-snow|test-only/.test(JSON.stringify(logs))"),'attempt outcome without a raw gift or login hash');
  r.run("replies.push(new Response(JSON.stringify({status:'ok'})));");
  await r.run("collectWatchSnowStone('new-snow','test-only');");
  check(r.run("requests.length===5 && watchGundamFrame.snow.only"),'daily greeting does not allow a snow claim on a non-anime page');
  r.run('loadPreview()');await settle();
  check(r.run("requests.length===6 && !watchGundamFrame && navigations.length===0 && framePosts===1 && frameSnowPosts===2 && starts===1"),'another snow is collected in the anime frame without repeating the animation or greeting');
 }
 const retryStorage=new Map(),retryTab=new Map(),retryRoute=runtime(retryStorage,'animesss.com',retryTab);
 const retryFrom='https://animesss.com/labyrinth/?room=2#atlas';
 retryRoute.run('location.href='+JSON.stringify(retryFrom)+';');
 await openPreview(retryRoute);
 retryRoute.run('framePage.matchMedia=()=>({matches:true});loadPreview()');await settle();
 for(let n=1;n<=3;n++){
  retryRoute.run('framePage.SnowGift.current.paused=true;framePage.SnowGift.current.elapsed=0;');
  check(retryRoute.run('watchGundamFrame.attempt')===n && retryRoute.run('requests.length===1 && navigations.length===0'),'no early navigation or duplicate snow, attempt '+n);
  await expirePreview(retryRoute);
 }
 check(retryRoute.run("starts===3 && destroyed===2 && framePosts===0 && body.children.length===0 && navigations.length===1"),'two animation restarts reuse the loaded page, third timeout switches to same-tab route');
 check(retryRoute.run("logs.filter(x=>x.event==='gundam_frame_result' && x.data.reason==='reduced_motion' && x.data.paused && x.data.elapsedMs===120000).length===3"),'paused animation and timing logged once per attempt');
 const retryTrip=await retryRoute.run(readTrip);
 check(retryTrip.snowCollected && !retryTrip.code && retryTrip.returnUrl===retryFrom && retryTrip.expiresAt-retryTrip.startedAt===300000,'fallback retains confirmed state, full URL and timeout without storing another snow code');
 const retryDestination=runtime(retryStorage,'animesss.com',retryTab);
 retryDestination.run("canNavigate=true;location.pathname=GUNDAM_PAGE_PATH;unsafeWindow.startSnowGift=async()=>{gundamWidget=makeGundam(true);};replies.push(new Response(JSON.stringify({status:'ok',result:gundamMessage})));");
 retryDestination.c.departedAt=retryTrip.startedAt;
 retryDestination.run('now=departedAt;');
 const retryDone=retryDestination.run(runTrip);
 await settle();retryDestination.run('fireTimer(watchGundamProbe)');await retryDone;
 check(retryDestination.run("requests.length===1 && requests[0].url.includes('new_hidden_game')") && retryDestination.run('location.href')===retryFrom,'fallback only greets and returns with exact query and hash');
 check(retryDestination.run("logs.some(x=>x.event==='gundam_trip_returned' && x.data.status==='collected' && x.data.route==='trip' && x.data.widgetPresent && x.data.snowCollected)"),'trip logs the final widget before cleanup');
 const cancelled=runtime();
 await openPreview(cancelled);
 cancelled.run("visible=false;");await expirePreview(cancelled);
 check(cancelled.run("!watchGundamFrame && !navigations.length && !framePosts"),'hidden tabs cannot redirect on timeout');
 const changed=runtime();
 await openPreview(changed);changed.run("framePage.dle_login_hash='different';loadPreview();");await settle();
 check(changed.run("!watchGundamFrame && !framePosts && !starts && logs.some(x=>x.data.status==='account_changed')"),'login mismatch stops before animation or greeting');
 const noFrame=runtime();
 await openPreview(noFrame);
 for(let n=1;n<=3;n++)await expirePreview(noFrame);
 check(noFrame.run("navigations.length===1 && requests.length===0 && !watchGundamFrame && logs.filter(x=>x.data.reason==='frame_loading').length===3"),'unavailable frame also falls back after three tries');
 const pendingTrip=await noFrame.run(readTrip);
 check(!pendingTrip.snowCollected && pendingTrip.pendingSnow.length===1 && !noFrame.run("location.href.includes('preview-snow')"),'unclaimed snow is transferred privately only when the iframe could not load');
 const pendingDestination=runtime();
 pendingDestination.c.pendingTrip=structuredClone(pendingTrip);
 pendingDestination.run("now=pendingTrip.startedAt;canNavigate=true;location.pathname=GUNDAM_PAGE_PATH;unsafeWindow.startSnowGift=async()=>{gundamWidget=makeGundam(true)};replies.push(new Response(JSON.stringify({status:'ok'})),new Response(JSON.stringify({status:'ok',result:gundamMessage})));");
 const pendingDone=pendingDestination.run('runWatchGundamTrip(pendingTrip)');
 await settle();
 check(pendingDestination.run("requests.length===1 && requests[0].url.includes('find_snow_diamond') && requests[0].body.get('code')==='preview-snow' && pendingTrip.snowCollected && !pendingTrip.pendingSnow.length"),'destination claims the unspent snow before starting animation');
 pendingDestination.run("fireTimer(watchGundamProbe)");await pendingDone;
 check(pendingDestination.run("requests.length===2 && requests[1].url.includes('new_hidden_game') && navigations.length===1"),'one greeting after fallback snow claim and bounded return');

 const multiple=runtime();
 await openPreview(multiple);
 multiple.run("replies.push(new Response(JSON.stringify({status:'ok'})),new Response(JSON.stringify({status:'ok'})));");
 await multiple.run("Promise.all([collectWatchSnowStone('another-one','test-only'),collectWatchSnowStone('preview-snow','test-only')])");
 check(multiple.run("!requests.length && watchGundamFrame.snow.pending.length===2"),'distinct codes await the anime page, duplicates are ignored');
 multiple.run("loadPreview();");await settle();
 check(multiple.run("frameSnowPosts===2 && starts===1 && requests[0].body.get('code')==='preview-snow' && requests[1].body.get('code')==='another-one'"),'multiple pending stones use the same frame before one animation');
 multiple.run("now+=60000;const originalTimer=watchGundamFrame.timer;");
 await multiple.run("collectWatchSnowStone('during-animation','test-only')");await settle();
 check(multiple.run("requests.length===3 && frameSnowPosts===3 && starts===1 && watchGundamFrame.timer===originalTimer && watchGundamFrame.attempt===1"),'snow during the wait does not restart attempts or open another page');

 const rejected=runtime();
 await openPreview(rejected);
 rejected.run("replies[0]=new Response(JSON.stringify({status:'no'}));loadPreview()");await settle();
 check(rejected.run("frameSnowPosts===1 && !framePosts && !starts && !watchGundamFrame && !navigations.length && logs.some(x=>x.data.status==='snow_unconfirmed')"),'a rejected snow cannot start Gundam or reuse its code');
 const delayedSnow=runtime();
 await openPreview(delayedSnow);
 delayedSnow.run("let confirmSnow;replies[0]=new Promise(resolve=>{confirmSnow=()=>resolve(new Response(JSON.stringify({status:'ok'})));});loadPreview();refreshWatchGundamWidget();");
 await settle();
 check(delayedSnow.run("frameSnowPosts===1 && !starts && !watchGundamObserver"),'no animation before the site confirms the snow');
 delayedSnow.run("confirmSnow()");await settle();
 check(delayedSnow.run("frameSnowPosts===1 && starts===1 && watchGundamObserver"),'the confirmed snow starts animation in the same iframe');
 const second=runtime();
 await openPreview(second);second.run('loadPreview()');await settle();
 await expirePreview(second);
 second.run("replies.push(new Response(JSON.stringify({status:'ok',result:gundamMessage})));movePreview()");
 await second.run('Promise.all([...snowLocks.values()])');await settle();
 check(second.run("framePosts===1 && starts===2 && !navigations.length && logs.some(x=>x.data.attempt===2 && x.data.status==='collected')"),'success on the second attempt cancels the third and fallback');
 const lost=runtime();
 await openPreview(lost);lost.run("loadPreview();");await settle();
 lost.run("replies.push(new Error('connection lost'));movePreview();");
 await lost.run('Promise.all([...snowLocks.values()])');await settle();
 check(lost.run("framePosts===1 && !watchGundamFrame && !navigations.length && logs.some(x=>x.data.status==='request_failed')"),'unconfirmed POST never triggers another attempt');

 const pausedTrip=runtime(new Map(),'animesss.com');
 pausedTrip.run("canNavigate=true;location.pathname=GUNDAM_PAGE_PATH;unsafeWindow.matchMedia=()=>({matches:true});unsafeWindow.startSnowGift=async()=>{gundamWidget=makeGundam();unsafeWindow.SnowGift={current:{paused:true,elapsed:0}};};");
 pausedTrip.c.savedTrip=structuredClone(retryTrip);
 const pausedDone=pausedTrip.run('now=savedTrip.startedAt;runWatchGundamTrip(savedTrip)');
 await settle();
 pausedTrip.run('now+=120000;fireTimer(watchGundamAfterSnow.timer)');
 await pausedDone;
 check(pausedTrip.run("!requests.length && navigations.length===1 && logs.some(x=>x.event==='gundam_trip_returned' && x.data.status==='animation_paused' && x.data.reason==='reduced_motion' && x.data.elapsedMs===120000)"),'confirmed reduced motion pause returns at the first checkpoint instead of waiting 5 minutes');
 const stale=runtime();
 await openPreview(stale);stale.run('framePage.new_hidden_game=1;loadPreview()');await settle();
 check(stale.run("!starts && !framePosts && frameSnowPosts===1 && !watchGundamFrame && logs.some(x=>x.data.status==='already_collected')"),'newer site state in frame prevents unnecessary animation or duplicate claim');
 const delayed=runtime();
 await openPreview(delayed);
 delayed.run("const savedAnimation=framePage.startSnowGift;delete framePage.startSnowGift;loadPreview();");
 check(delayed.run("!starts && !framePosts && watchGundamFrame.reason==='animation_not_ready'"),'iframe can load before its animation script');
 delayed.run("framePage.startSnowGift=savedAnimation;refreshWatchGundamWidget();refreshWatchGundamWidget();");await settle();
 check(delayed.run("starts===1 && watchGundamObserver!==null"),'heartbeat picks up a late site script exactly once');
 await delayed.run("recordWatchGundamCollection(getMskDateKey(),'site')");await settle();
 check(delayed.run("!watchGundamFrame && !framePosts && !navigations.length && !watchGundamObserver"),'native greeting during frame wait stops automation');
 const throttled=runtime();
 await openPreview(throttled);throttled.run('loadPreview()');await settle();
 throttled.run("replies.push(new Response('limited',{status:429}));movePreview();");
 await throttled.run('Promise.all([...snowLocks.values()])');await settle();
 check(throttled.run("framePosts===1 && !watchGundamFrame && !navigations.length && rateLimitUntil-now===60000 && logs.some(x=>x.data.status==='rate_limit')"),'429 on a greeting does not trigger frame retries or immediate navigation');
 const blockedNavigation=runtime();
 await openPreview(blockedNavigation);
 blockedNavigation.run('canNavigate=false;');
 for(let n=1;n<=3;n++)await expirePreview(blockedNavigation);
 check(blockedNavigation.run("requests.length===0 && getWatchGundamTripId()===null && logs.some(e=>e.event==='gundam_trip_failed' && e.data.reason==='navigation_failed')"),'navigation failure never claims snow on the wrong page and clears the trip');

 console.log(JSON.stringify({result:'AUTOLOOT_RATE_LIMIT_OK',checks}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
