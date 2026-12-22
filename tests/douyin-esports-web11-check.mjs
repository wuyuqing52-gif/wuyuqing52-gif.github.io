import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web15';
const url='http://127.0.0.1:4190/work/douyin-esports.html?preview=web15&admin_preview=1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
await mkdir(out,{recursive:true});
const errors=[];
async function load(options={}){
 const page=await browser.newPage({viewport:{width:1440,height:1000},...options});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://redbook-admin.**',route=>route.abort());await page.goto(url);
 if(options.javaScriptEnabled!==false){
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.ecw-story-visual img')].map(i=>i.decode().catch(()=>{})));});
  await page.waitForTimeout(100);
 }
 return page;
}
async function arrive(page){
 await page.evaluate(()=>{const beat=document.querySelector('.ecw-story-ai-beat'),copy=beat.querySelector('.ecw-unit-4'),pin=parseFloat(copy.style.getPropertyValue('--ecw-ai-copy-top'));scrollTo(0,scrollY+beat.getBoundingClientRect().top-pin+60);});
 await page.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='running');
}
async function shot(page,name){await page.screenshot({path:out+'/'+name+'.png'});}
try{
 const page=await load(),root=page.locator('[data-ecw-ai]');
 assert.equal(await page.locator('.ecw-unit').count(),24);assert.equal(await page.locator('[data-esports]').count(),5);assert.equal(await root.count(),1);
 assert.equal(await page.locator('.ecw-story-focus,.ecw-story-callout,.ecw-ai-controls,[data-ai-experience],[data-ai-replay],[data-ai-applied-status]').count(),0);
 await arrive(page);await page.waitForTimeout(500);await shot(page,'1440-focus');
 const top=await page.locator('.ecw-story-ai-beat .ecw-unit-4').evaluate(e=>e.getBoundingClientRect().top);
 await page.evaluate(()=>scrollBy(0,100));await page.waitForTimeout(100);
 assert.ok(Math.abs(await page.locator('.ecw-story-ai-beat .ecw-unit-4').evaluate(e=>e.getBoundingClientRect().top)-top)<1,'left copy must stay pinned');
 await page.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='form'&&!document.querySelector('.ecw-ai-panel').hidden);
 const wb=await page.locator('.ecw-create-window').boundingBox(),pb=await page.locator('.ecw-ai-panel').boundingBox();
 assert.ok(wb.width<=521&&Math.abs(wb.width/wb.height-800/986)<.002,'modest creation size and Figma ratio');
 assert.ok(Math.abs(pb.width/wb.width-.75)<.005&&Math.abs(pb.width/pb.height-600/658)<.002,'AI must share the exact Figma scale');
 assert.ok(pb.x>wb.x&&pb.y>wb.y&&pb.x+pb.width<wb.x+wb.width+1&&pb.y+pb.height<wb.y+wb.height+1,'AI layer must sit over entire creation window');
 assert.ok(await page.locator('.ecw-create-window').evaluate(e=>getComputedStyle(e).opacity!=='0'),'underlying window disappeared');
 await shot(page,'1440-form-auto');
 await page.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');await page.waitForTimeout(500);await shot(page,'1440-particles');
 const earlyCanvas=await page.locator('[data-ai-particles]').evaluate(e=>e.toDataURL());await page.waitForTimeout(1100);await shot(page,'1440-particles-dispersed');
 assert.notEqual(await page.locator('[data-ai-particles]').evaluate(e=>e.toDataURL()),earlyCanvas,'particle scene did not advance');
 // Normal scroll away pauses the virtual clock; returning does not restart.
 const before=Number(await root.getAttribute('data-ai-time'));await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(900);
 const paused=Number(await root.getAttribute('data-ai-time'));assert.ok(paused-before<150,'offscreen clock ran');
 await page.waitForTimeout(350);assert.equal(Number(await root.getAttribute('data-ai-time')),paused);
 await arrive(page);
 // Exercise document-hidden branch without relying on headless tab visibility.
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(150);
 const hiddenTime=Number(await root.getAttribute('data-ai-time'));await page.waitForTimeout(400);assert.equal(Number(await root.getAttribute('data-ai-time')),hiddenTime);
 await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
 await page.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results',{},{timeout:12000});await shot(page,'1440-results-auto');
 await page.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='complete',{},{timeout:8000});
 assert.equal(await root.getAttribute('data-ai-applied'),'1');assert.ok(await page.locator('.ecw-ai-panel').isHidden());await page.waitForTimeout(750);await shot(page,'1440-applied');
 for(const scope of ['.ecw-story-visual>.ecw-region:first-child','.ecw-create-window']){
  const layer=page.locator(scope+' [data-node-id="1449:73177"] > .ecw-ai-cover-layer');const box=await layer.boundingBox();
  assert.ok(box.width>20&&box.height>10&&Math.abs(box.width/box.height-1.797)<.02,'thumbnail must use visible native mask '+scope);
  assert.equal(await layer.locator('[data-ai-cover]').getAttribute('data-ai-cover'),'1');
 }
 const header=page.locator('.ecw-story-visual>.ecw-region:first-child [data-node-id="1449:73023"] > .ecw-ai-cover-layer');
 const hb=await header.boundingBox();assert.ok(hb.width>100&&hb.width<180&&hb.height<100,'head image must not cover entire phone');
 // Once applied, reverse-scroll and re-entry preserve the new cover, no replay.
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);await arriveAfterApply(page);
 assert.equal(await root.getAttribute('data-ai-auto'),'complete');assert.equal(await root.getAttribute('data-ai-applied'),'1');
 await page.close();

 const manual=await load({reducedMotion:'reduce'}),mr=manual.locator('[data-ecw-ai]');
 await manual.locator('[data-ai-native-open]').click();await manual.locator('[data-ai-submit]').click();
 assert.match(await manual.locator('[data-ai-status]').textContent(),/请先描述/);
 await manual.locator('[data-ai-example]').click();assert.ok((await manual.locator('[data-ai-prompt]').inputValue()).length>40);
 await manual.locator('[data-ai-style="1"]').focus();await manual.keyboard.press('ArrowRight');
 assert.equal(await mr.getAttribute('data-ai-style'),'2');
 await manual.locator('[data-ai-reference]').setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:Buffer.from('test')});
 assert.match(await manual.locator('[data-ai-status]').textContent(),/请选择/);
 await manual.locator('[data-ai-reference]').setInputFiles(new URL('../dist/assets/esports-ai/fd106da519a72928.png',import.meta.url).pathname);
 await manual.waitForFunction(()=>document.querySelector('[data-ai-reference-preview]').naturalWidth>0);
 assert.ok(await manual.locator('[data-ai-reference-preview]').isVisible());
 await manual.locator('[data-ai-submit]').click();await manual.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');
 await manual.locator('[data-ai-choice="2"]').click();assert.equal(await mr.getAttribute('data-ai-selection'),'2');
 await manual.locator('[data-ai-submit]').click();assert.equal(await mr.getAttribute('data-ai-applied'),'2');
 await manual.locator('[data-ai-native-open]').click();await manual.keyboard.press('Escape');assert.ok(await manual.locator('.ecw-ai-panel').isHidden());
 assert.equal(await manual.locator('[data-ai-prompt]').inputValue(),await mr.getAttribute('data-ai-prompt-example'));
 await manual.close();

 // Manual takeover/cancel retains typed content and stops pending auto clicks.
 const cancel=await load();await arrive(cancel);await cancel.waitForFunction(()=>!document.querySelector('.ecw-ai-panel').hidden);
 await cancel.locator('[data-ai-prompt]').click();await cancel.locator('[data-ai-prompt]').fill('蓝紫舞台与金属奖杯');
 assert.equal(await cancel.locator('[data-ecw-ai]').getAttribute('data-ai-auto'),'manual');
 await cancel.locator('[data-ai-submit]').click();await cancel.locator('[data-ai-back]').click();
 assert.equal(await cancel.locator('[data-ecw-ai]').getAttribute('data-ai-state'),'form');
 await cancel.waitForTimeout(500);assert.equal(await cancel.locator('[data-ai-prompt]').inputValue(),'蓝紫舞台与金属奖杯');await cancel.close();

 for(const width of [320,390,760,1006,1024,1440,1920]){
  const p=await load({viewport:{width,height:1000}});
  if(width>760){await arrive(p);await p.waitForFunction(()=>!document.querySelector('.ecw-ai-panel').hidden);await p.locator('[data-ai-prompt]').click();}
  else await p.locator('[data-ai-native-open]').click();
  await p.locator('[data-ai-example]').click();
  await p.waitForTimeout(1200);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  const rect=await p.locator('.ecw-ai-panel').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width+1,'panel clipped '+width);
  assert.ok(await p.locator('[data-ai-submit]').isVisible());await shot(p,width+'-form');
  await p.emulateMedia({reducedMotion:'reduce'});await p.locator('[data-ai-submit]').click();await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');
  await p.locator('[data-ai-choice="2"]').click();await shot(p,width+'-results');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'results overflow '+width);
  if(width<=760)assert.equal(await p.locator('.ecw-ai-scroll-space').evaluate(e=>getComputedStyle(e).display),'none');
  await p.locator('[data-ai-submit]').click();assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),'2');await p.close();
 }
 const nojs=await load({javaScriptEnabled:false,viewport:{width:390,height:1000}});
 assert.equal(await nojs.locator('[data-ecw-ai] details').count(),1);await nojs.locator('[data-ecw-ai] summary').click();
 assert.equal(await nojs.locator('.ecw-ai-fallback [data-ai-cover]').count(),3);assert.ok(await nojs.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await nojs.close();
 assert.deepEqual(errors,[]);
 console.log('PASS: pinned copy, entire creation-window zoom/no purple selection or local magnification, AI overlay with underlying window retained, automatic full flow, native-mask cover replacement, offscreen/hidden pause, manual takeover, keyboard/cancel/upload, seven widths, mobile/reduced/no-JS, all24 units and5 original demos.');
}finally{await browser.close();}
async function arriveAfterApply(page){await page.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+60);});await page.waitForTimeout(100);}
