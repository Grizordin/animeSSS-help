// Offline profile controls: Sakura collection header and legacy profile layout.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'..','AnimeSSS_help.user.js'),'utf8');
new vm.Script(source);
const css=source.match(/globalStyle\.textContent = `([\s\S]*?)`;/)[1];
const start=source.indexOf('  function addProfileButtons(){');
const functions=source.slice(start,source.indexOf('  // ============================================================',start));
new vm.Script(functions);
async function checkSakura(page){
 await page.addStyleTag({content:`
  #sk-cards {padding:16px;container-type:inline-size}
  #as-sakura .sk-head {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
  #as-sakura #sk-collection-title {flex:1;min-width:0;font-size:19px;font-weight:700}
  #as-sakura .sk-link {font-size:14px}
  @container (max-width:305px){
   #as-sakura .sk-show .sk-head .sk-link {font-size:0;width:34px}
  }
 `});
 await page.addScriptTag({content:'const cfg={modProfileBtns:true};'+functions});
 return page.evaluate(()=>{
  document.body.innerHTML=`
   <div id="as-sakura">
    <div class="sk-head"><a class="sk-link" href="/user/Other/watchlist/">Все</a></div>
    <section class="sk-show" id="sk-cards">
     <div class="sk-head">
      <a id="sk-collection-title" href="/user/cards/?name=Test%20%26%20User">Коллекция карт</a>
      <a class="sk-link" href="/user/cards/?name=Test%20%26%20User">Все карты</a>
     </div>
     <div class="sk-stage"><button data-sk-step="1">Дальше</button></div>
    </section>
    <a href="#sk-cards" class="wish-button">Карты</a>
   </div>`;
  let passed=0;
  const check=(v,m)=>{if(!v)throw Error(innerWidth+'px: '+m);passed++;};
  const header=document.querySelector('#sk-cards .sk-head'),title=header.firstElementChild,all=header.lastElementChild;
  const original=document.body.innerHTML;
  addProfileButtons();
  const group=header.querySelector('.suite-profile-links');
  addProfileButtons();
  check(group && group===title.nextElementSibling && group.nextElementSibling===all,'stable group between native links');
  const links=[...group.children],rects=links.map(a=>a.getBoundingClientRect());
  check(document.querySelectorAll('.suite-profile-link').length===4 && links.length===4,'only four shortcuts in the collection');
  check(links.map(a=>a.textContent.trim()).join('|')==='Открытые S|Желаемое|На модерации|Замены','shortcut order');
  const name='Test%20%26%20User';
  const paths=['/user/cards/?name='+name+'&rank=s&locked=0','/user/cards/?name='+name+'&locked=0&in_list=1',
   '/user/'+name+'/cards_created/?moderation=1','/user/'+name+'/cards_replacements/'];
  check(links.every((a,i)=>a.href===location.origin+paths[i]),'profile and filters');
  const bounds=header.getBoundingClientRect(),left=title.getBoundingClientRect(),right=all.getBoundingClientRect();
  check(left.right<=right.left && parseFloat(getComputedStyle(all).fontSize)>0,'native links still visible');
  check(rects.every(r=>r.left>=bounds.left && r.right<=bounds.right && r.bottom<=bounds.bottom),'contained in header');
  check(links.every(a=>a.scrollWidth<=a.clientWidth+1),'no clipped text');
  if(bounds.width<=520){
   check(rects[0].top>=Math.max(left.bottom,right.bottom),'shortcuts below native links');
   check(rects[0].top===rects[1].top && rects[2].top===rects[3].top && rects[2].top>=rects[0].bottom,'two rows');
   check(rects[0].left===rects[2].left && rects[1].left===rects[3].left && rects[1].left>rects[0].right,'two columns');
   check(rects.every(r=>r.height>=44),'phone touch targets');
  }else{
   check(rects.every(r=>r.top===rects[0].top),'four shortcuts in a row');
   if(bounds.width>760)check(left.right<=rects[0].left && right.left>=rects[3].right && left.top<rects[0].bottom && right.bottom>rects[0].top,'desktop placement');
   else check(rects[0].top>=Math.max(left.bottom,right.bottom),'intermediate width');
  }
  links[1].remove();
  check(!profileButtonsReady(title),'missing link detected');
  addProfileButtons();
  check(profileButtonsReady(title) && header.querySelectorAll('.suite-profile-links').length===1,'partial redraw repaired');
  cleanupProfileButtons();
  check(document.body.innerHTML===original,'native controls and unrelated links restored');
  cfg.modProfileBtns=false;addProfileButtons();
  check(document.body.innerHTML===original,'disabled');
  cfg.modProfileBtns=true;addProfileButtons();
  title.href=all.href='/user/cards/?name=Other';
  addProfileButtons();
  check(header.querySelector('.replacements-button').pathname==='/user/Other/cards_replacements/','changed profile');
  cleanupProfileButtons();
  title.removeAttribute('href');addProfileButtons();
  check(profileButtonsReady(all) && all.previousElementSibling.classList.contains('suite-profile-links'),'fallback to all cards');
  return passed;
 });
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});let passed=0;
 try{
  for(const [name,width,mobile] of [['desktop',1200,false],['desktop-narrow',390,false],['tablet',720,true],['phone-small',320,true],['phone',390,true],['phone-zoomed-out',980,true],['phone-landscape',844,true]]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:mobile,hasTouch:mobile});
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width, initial-scale=1">'}):r.abort());
   await page.goto('https://offline.test/user/Test/');
   await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:16px;background:#111;color:#ddd;font-family:Arial}.profile{padding:20px;border:1px solid #303030;border-radius:18px;background:#1b1b1b}.usn-sect__header{display:flex;align-items:center;flex-wrap:wrap;gap:10px}.usn-sect__title{color:inherit;text-decoration:none;font-size:18px;display:inline-flex;align-items:center;gap:8px}.fal{width:26px;height:30px;border-radius:8px;background:#301821;flex-shrink:0}.cards{margin-top:20px;height:160px;background:#242126;border-radius:12px}'});
   await page.addStyleTag({content:css});
   await page.evaluate(()=>{
    document.body.innerHTML='<section class="profile"><header class="usn-sect__header d-flex ai-center c-gap-10 r-gap-10"><a class="usn-sect__title" href="/user/cards/?name=Test%20%26%20User"><span class="fal fa-yin-yang"></span>Коллекция карт</a></header><div class="cards">Карты</div></section><div id="unrelated" class="usn-sect__header d-flex ai-center c-gap-10 r-gap-10"><a class="usn-sect__title">Другой блок</a></div>';
   });
   const result=await page.evaluate(({functions,mobile})=>new Function('mobile',`
    const cfg={modProfileBtns:true};${functions}
    let passed=0;const check=(v,m)=>{if(!v)throw Error(m);passed++;};
    const header=document.querySelector('.profile header'),native=header.firstElementChild,other=document.querySelector('#unrelated');
    const paint=e=>{const s=getComputedStyle(e);return [s.flexDirection,s.alignItems,s.marginLeft,s.width].join('|');};
    const before=paint(header),nativeBefore=native.outerHTML,otherBefore=paint(other);
    addProfileButtons();addProfileButtons();
    const links=[...header.querySelectorAll('a')],rects=links.map(e=>e.getBoundingClientRect());
    check(links.length===5,'no duplicates');check(native.outerHTML===nativeBefore,'native link intact');
    check(paint(other)===otherBefore&&!other.classList.contains('suite-profile-buttons'),'unrelated blocks untouched');
    check(window.matchMedia('(hover:none) and (pointer:coarse)').matches===mobile,'expected pointer mode');
    check(links.map(e=>e.textContent.trim()).join('|')==='Коллекция карт|Открытые S|Желаемое|На модерации|Замены','link order');
    check(new URL(links[1].href).searchParams.get('name')==='Test & User','encoded username preserved');
    check(new URL(links[1].href).searchParams.get('rank')==='s'&&new URL(links[2].href).searchParams.get('in_list')==='1','filter URLs preserved');
    check(links[3].pathname.includes('/Test%20%26%20User/cards_created/')&&links[4].pathname.includes('/Test%20%26%20User/cards_replacements/'),'moderation and replacement URLs preserved');
    if(mobile){
     check(getComputedStyle(header).flexDirection==='column','mobile column');
     check(rects.every(r=>Math.abs(r.left-rects[0].left)<.1),'all links share the same left edge');
     check(rects.every((r,i)=>!i||r.top>=rects[i-1].bottom),'one link per row');
     check(links.every(e=>getComputedStyle(e).marginLeft==='0px'&&getComputedStyle(e).marginRight==='0px'),'no mobile horizontal margins');
     check(rects.every(r=>r.right<=header.getBoundingClientRect().right+.1),'no overflow');
    }else{
     check(paint(header)===before,'desktop header unchanged');
     check(links.slice(1).map(e=>getComputedStyle(e).marginLeft).join(',')==='40px,55px,55px,55px','desktop margins unchanged');
    }
    cleanupProfileButtons();
    check(header.children.length===1&&!header.classList.contains('suite-profile-buttons'),'cleanup removes links and marker');
    check(paint(header)===before&&native.outerHTML===nativeBefore,'native layout restored');
    cfg.modProfileBtns=false;addProfileButtons();check(header.children.length===1&&!header.classList.contains('suite-profile-buttons'),'disabled module leaves native layout');
    cfg.modProfileBtns=true;addProfileButtons();check(header.children.length===5,'reenable restores exactly four links');
    return passed;
   `)(mobile),{functions,mobile});
   passed+=result;
   if(name==='phone'||name==='desktop'){
    const dir=path.join(__dirname,'..','output','profile-buttons');fs.mkdirSync(dir,{recursive:true});
    await page.locator('.profile').screenshot({path:path.join(dir,name+'.png')});
   }
   passed+=await checkSakura(page);
   await page.close();
  }
  console.log(JSON.stringify({result:'PROFILE_BUTTONS_OK',passed}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
