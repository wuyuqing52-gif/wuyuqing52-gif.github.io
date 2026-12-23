import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../output/esports-ai-replay',import.meta.url));await mkdir(out,{recursive:true});
const base=process.env.BASE_URL||'http://127.0.0.1:4190';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const waitDone=p=>p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='complete',{},{timeout:60000});
async function enter(p){await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiLayoutReady==='true');await p.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+60);});}
try{
 for(const [width,options] of [[1440,{}],[1006,{}],[390,{}],[1440,{reducedMotion:'reduce'}]]){
  const p=await browser.newPage({viewport:{width,height:1000},...options}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://redbook-admin.**',r=>r.abort());await p.route('**/b37f9a57e5347a2b.png',r=>r.abort());
  await p.goto(base+'/work/douyin-esports.html?admin_preview=1');await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  if(width>760&&!options.reducedMotion){await enter(p);await waitDone(p);}else{await p.locator('[data-ai-native-open]').scrollIntoViewIfNeeded();await p.locator('[data-ai-native-open]').click();await p.locator('[data-ai-example]').click();await p.waitForFunction(()=>document.querySelector('[data-ai-prompt]').value.length>45);await p.locator('[data-ai-submit]').click();await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');await p.locator('[data-ai-submit]').click();}
  const replay=p.locator('[data-ai-replay]');assert.equal(await replay.count(),1);await replay.scrollIntoViewIfNeeded();assert.equal(await replay.isEnabled(),true);
  const read=()=>p.evaluate(()=>({scroll:scrollY,copy:document.querySelector('.ecw-story-ai-beat .ecw-unit-4').getBoundingClientRect().top,create:document.querySelector('.ecw-create-window').getBoundingClientRect().top,space:document.querySelector('.ecw-ai-scroll-space').getBoundingClientRect().height}));
  const before=await read();await replay.click();const after=await read();
  assert.ok(Math.abs(before.scroll-after.scroll)<1,'scroll jump '+width);assert.ok(Math.abs(before.copy-after.copy)<1,'left copy jump '+width);assert.ok(Math.abs(before.create-after.create)<1,'prototype jump '+width);assert.equal(before.space,after.space,'sticky spacer restored');
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),null);assert.equal(await p.locator('[data-ai-quota]').textContent(),'今日还可生成 5 次');
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');
  const paint=await p.locator('[data-ai-submit]').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,image:getComputedStyle(e).backgroundImage}));assert.ok(paint.image.startsWith('linear-gradient'));assert.equal(paint.bg,'rgba(0, 0, 0, 0)');assert.ok(!paint.image.includes('url('));
  assert.equal(await p.locator('.ecw-create-window [data-node-id="1449:73345"]').evaluate(e=>getComputedStyle(e).visibility),'hidden');
  await p.locator('.ecw-ai-panel').screenshot({path:out+'/'+width+(options.reducedMotion?'-reduced':'')+'-generating.png'});
  if(!options.reducedMotion){await replay.click();await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');}
  await waitDone(p);assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),'1');assert.ok(await p.locator('[data-ecw-ai]').getAttribute('data-ai-assets')==='ready');
  await replay.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');await p.locator('[data-ai-close]').click();assert.ok(await p.locator('.ecw-ai-panel').isHidden());
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS replay '+width+'/'+JSON.stringify(options));
 }

 {const p=await browser.newPage({viewport:{width:1006,height:1000}});let release;const gate=new Promise(r=>release=r);await p.route('https://redbook-admin.**',r=>r.abort());
  await p.route('**/assets/esports-ai/*',async r=>{await gate;await r.continue();});
  try{await p.goto(base+'/work/douyin-esports.html?admin_preview=1',{waitUntil:'domcontentloaded'});await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});await enter(p);await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');
   const style=await p.locator('[data-ai-submit]').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,image:getComputedStyle(e).backgroundImage}));assert.equal(style.bg,'rgba(0, 0, 0, 0)');assert.ok(style.image.startsWith('linear-gradient'));
   assert.equal(await p.locator('.ecw-create-window [data-node-id="1449:73345"]').evaluate(e=>getComputedStyle(e).visibility),'hidden');release();await waitDone(p);
   assert.equal(await p.locator('.ecw-create-window [data-node-id="1449:73345"]').evaluate(e=>getComputedStyle(e).visibility),'visible');console.log('PASS unloaded assets: gradient stable and underlying action hidden only during overlay');
  }finally{release();await p.close();}
 }
}finally{await browser.close();}

