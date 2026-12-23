import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../output/esports-ai-animation',import.meta.url));await mkdir(out,{recursive:true});
const base=process.env.BASE_URL||'http://127.0.0.1:4190';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const [width,height,options] of [[1440,1000,{}],[1006,846,{}],[390,900,{}],[1440,1000,{reducedMotion:'reduce'}]]){
  const tag=width+(options.reducedMotion?'-reduced':''),p=await browser.newPage({viewport:{width,height},...options}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://redbook-admin.**',r=>r.abort());await p.goto(base+'/work/douyin-esports.html?preview=ai-mesh&admin_preview=1');
  await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('[data-ecw-ai] img[src]')].map(i=>i.decode()));});
  if(width>760&&!options.reducedMotion){
   await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiLayoutReady==='true');
   await p.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+60);});
   await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');
   assert.ok((await p.locator('[data-ai-prompt]').inputValue()).includes('大仙杯'));
  }else{
   await p.locator('[data-ai-native-open]').scrollIntoViewIfNeeded();await p.locator('[data-ai-native-open]').click();
   await p.locator('[data-ai-example]').click();await p.waitForFunction(()=>document.querySelector('[data-ai-prompt]').value.length>45);
   await p.locator('[data-ai-style="1"]').click();await p.locator('[data-ai-submit]').click();
  }
  const canvas=p.locator('[data-ai-particles]');
  if(!options.reducedMotion){
   await p.waitForFunction(()=>Number(document.querySelector('[data-ai-particles]').dataset.progress)>20);
   await canvas.screenshot({path:out+'/'+tag+'-generating.png'});
   const first=await canvas.getAttribute('data-progress');await p.waitForTimeout(250);assert.ok(Number(await canvas.getAttribute('data-progress'))>Number(first));
   // Leaving the scene suspends both business progress and the canvas clock.
   await p.evaluate(()=>{window.returnY=scrollY;scrollTo(0,0);});await p.waitForTimeout(100);
   const paused=await canvas.getAttribute('data-progress');await p.waitForTimeout(350);assert.equal(await canvas.getAttribute('data-progress'),paused);
   await p.evaluate(()=>scrollTo(0,window.returnY));
   await p.waitForFunction(()=>Number(document.querySelector('[data-ai-particles]').dataset.reveal)>.15&&Number(document.querySelector('[data-ai-particles]').dataset.reveal)<.9);
   await canvas.screenshot({path:out+'/'+tag+'-reveal.png'});
  }
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');
  await p.locator('[data-ai-choice="2"]').click();await p.waitForTimeout(250);
  assert.equal(await p.locator('[data-ai-choice="2"]').getAttribute('aria-checked'),'true');
  assert.equal(await canvas.getAttribute('data-selection'),'2');assert.equal(await canvas.getAttribute('data-reveal'),'1');
  const stable=await canvas.evaluate(e=>e.toDataURL());await p.locator('[data-ai-choice="2"]').click();assert.equal(await canvas.evaluate(e=>e.toDataURL()),stable,'repeated selection flashed');
  assert.equal(await p.locator('[data-ai-particles]').count(),1);assert.equal(await p.locator('[data-ai-quota]').textContent(),'今日还可生成 4 次');
  await p.locator('.ecw-ai-panel').screenshot({path:out+'/'+tag+'-results.png'});
  await p.locator('[data-ai-submit]').click();
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),'2');assert.ok(await p.locator('[data-ecw-ai] .ecw-ai-cover-layer img').count()>0);
  assert.ok((await p.locator('[data-ecw-ai] .ecw-ai-cover-layer img').first().getAttribute('src')).endsWith('cover-ice-lossless.webp'));
  assert.ok(await p.locator('.ecw-ai-panel').isHidden());
  if(width>760&&!options.reducedMotion){
   assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-pair-released'),'true');
   const read=()=>p.evaluate(()=>({y:scrollY,left:document.querySelector('.ecw-story-ai-beat .ecw-unit-4').getBoundingClientRect().top,right:document.querySelector('.ecw-create-window').getBoundingClientRect().top}));
   const a=await read();await p.evaluate(()=>scrollBy(0,160));await p.waitForTimeout(150);const b=await read();
   assert.ok(Math.abs((b.left-a.left)+(b.y-a.y))<1);assert.ok(Math.abs((b.right-a.right)-(b.left-a.left))<1);
  }
  await p.locator('[data-ai-native-open]').scrollIntoViewIfNeeded();await p.locator('[data-ai-native-open]').click();await p.locator('[data-ai-back]').click();
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-state'),'form');
  await p.locator('[data-ai-submit]').click();if(!options.reducedMotion){await p.waitForTimeout(200);await p.locator('[data-ai-back]').click();assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-state'),'form');}
  if(options.reducedMotion){await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');assert.equal(await canvas.getAttribute('data-selection'),'0');}
  await p.locator('[data-ai-close]').click();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+tag);
  assert.equal(await p.locator('.ecw-unit').count(),24);assert.equal(await p.locator('[data-esports]').count(),5);assert.deepEqual(errors,[]);
  await p.close();console.log('PASS '+tag);
 }
}finally{await browser.close();}
