import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../output/esports-ai-loading',import.meta.url));await mkdir(out,{recursive:true});
const base=process.env.BASE_URL||'http://127.0.0.1:4190';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return{promise,resolve};};
async function create(){const p=await browser.newPage({viewport:{width:1006,height:846}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://redbook-admin.**',r=>r.abort());return {p,errors};}
async function enter(p){await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiLayoutReady==='true');await p.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+60);window.aiReturnY=scrollY;});}
async function results(p){await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');await p.locator('[data-ai-choice="2"]').click();assert.equal(await p.locator('[data-ai-submit]').isEnabled(),true);}
try{
 // Fonts and unrelated native illustrations cannot veto the local AI demo.
 {const {p,errors}=await create(),gate=deferred();let blocked=0;
  await p.route('**/*',async r=>{const u=r.request().url();if(/\.(woff2?|ttf)(\?|$)/.test(u)||u.includes('/assets/douyin-esports/')){blocked++;await gate.promise;}await r.continue();});
  try{await p.goto(base+'/work/douyin-esports.html?admin_preview=1',{waitUntil:'domcontentloaded'});await enter(p);
   await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');assert.ok(blocked>0);assert.equal(await p.locator('.ecw-ai-panel').isVisible(),true);
gate.resolve();await results(p);assert.deepEqual(errors,[]);console.log('PASS: blocked global fonts/native images do not block opening; generation completes once gallery can load');
  }finally{gate.resolve();await p.close();}}
 // A cold gallery can wait at 94%, without hiding the procedural mesh or losing entry.
 {const {p,errors}=await create(),gate=deferred();
  await p.route('**/assets/esports-ai/*',async r=>{if(/(cover-(blue|purple|ice)|generation-(grid|streak))/.test(r.request().url()))await gate.promise;await r.continue();});
  try{await p.goto(base+'/work/douyin-esports.html?admin_preview=1',{waitUntil:'domcontentloaded'});await enter(p);
   await p.waitForFunction(()=>Number(document.querySelector('[data-ai-particles]').dataset.progress)>20);assert.equal(await p.locator('.ecw-ai-panel').isVisible(),true);
   const bright=await p.locator('[data-ai-particles]').evaluate(e=>{const {data}=e.getContext('2d').getImageData(0,0,e.width,e.height);let n=0;for(let i=0;i<data.length;i+=4)if(data[i]>60&&data[i+1]>60)n++;return n;});assert.ok(bright>100,'empty mesh before assets');
   await p.locator('[data-ai-particles]').screenshot({path:out+'/procedural-fallback.png'});
   await p.waitForFunction(()=>document.querySelector('[data-ai-particles]').dataset.progress==='94');await p.waitForTimeout(350);assert.equal(await p.locator('[data-ai-particles]').getAttribute('data-progress'),'94');
   await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(100);const time=await p.locator('[data-ecw-ai]').getAttribute('data-ai-time');gate.resolve();await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAssets==='ready');await p.waitForTimeout(250);
   assert.equal(await p.evaluate(()=>scrollY),0);assert.equal(await p.locator('.ecw-ai-panel').isVisible(),false);assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-time'),time);
   await p.evaluate(()=>scrollTo(0,window.aiReturnY));await results(p);assert.deepEqual(errors,[]);console.log('PASS: immediate mesh, gallery wait, offscreen suspension, return resumes');
  }finally{gate.resolve();await p.close();}}
 // Failure has an in-place retry, and does not consume the quota or typed prompt.
 {const {p,errors}=await create();let allow=false;
  await p.route('**/assets/esports-ai/generation-grid-lossless.webp*',r=>allow?r.continue():r.abort());
  await p.goto(base+'/work/douyin-esports.html?admin_preview=1',{waitUntil:'domcontentloaded'});await enter(p);
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='error');assert.match(await p.locator('[data-ai-status]').textContent(),/重试/);assert.equal(await p.locator('[data-ai-quota]').textContent(),'今日还可生成 5 次');const prompt=await p.locator('[data-ai-prompt]').inputValue();assert.ok(prompt.length>0);
  allow=true;await p.locator('[data-ai-submit]').click();await results(p);assert.equal(await p.locator('[data-ai-prompt]').inputValue(),prompt);assert.equal(await p.locator('[data-ai-quota]').textContent(),'今日还可生成 4 次');assert.deepEqual(errors,[]);await p.close();console.log('PASS: asset failure recovers through existing generate action');}
 // If scripts arrive after the reader has left, do not pop over a different section.
 {const {p,errors}=await create(),gate=deferred();
  await p.route('**/esports-cover-animation.js*',async r=>{await gate.promise;await r.continue();});
  try{await p.goto(base+'/work/douyin-esports.html?admin_preview=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiLayoutReady==='true');await p.waitForSelector('#es-impact',{state:'attached'});await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));gate.resolve();
   await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiLayoutReady==='true');await p.waitForTimeout(200);assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-auto'),'waiting');await enter(p);await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');assert.deepEqual(errors,[]);console.log('PASS: late scripts keep first playback for return to the scene');
  }finally{gate.resolve();await p.close();}}
}finally{await browser.close();}
