import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185',out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const scroll=(page,selector,fraction)=>page.locator(selector).evaluate((e,f)=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*f,behavior:'instant'}),fraction);
const editorDone=(page,index)=>page.waitForFunction(index=>{const s=document.querySelector('#ds-editor');return Number(s.dataset.editorActive)===index&&s.dataset.editorPlayback==='settled';},index);
try{
 for(const width of (process.env.CHECK_WIDTH?process.env.CHECK_WIDTH.split(',').map(Number):[1327,390,1024,320,1920,760])){
  const page=await browser.newPage({viewport:{width,height:846}}),errors=[];page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{document.querySelectorAll('.ds-web img').forEach(i=>i.loading='eager');const images=[...document.querySelectorAll('.ds-web img')];const decoded=await Promise.allSettled(images.map(i=>i.decode()));const failures=decoded.flatMap((r,i)=>r.status==='rejected'?[images[i].src]:[]);if(failures.length)throw Error('Image decode failed: '+failures.join(', '));await document.fonts.ready;});
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#ds-strategy,#ds-editor,#ds-assessment,#ds-options,#ds-alignment').count(),5);
  assert.equal(await page.locator('.ds-web .live-portfolio-signature-cut').count(),0);
  if(width>760){
   const arrow='#ds-interviews [data-node-id="1174:63114"]';
   await scroll(page,arrow,.9);await page.waitForTimeout(150);
   assert.equal(await page.locator(arrow).getAttribute('data-wipe-state'),'waiting');
   await scroll(page,arrow,.64);await page.waitForTimeout(180);
   assert.equal(await page.locator(arrow).getAttribute('data-wipe-state'),'played');
   const wipe=await page.locator(arrow).evaluate(e=>({clip:getComputedStyle(e).clipPath,animations:e.getAnimations().map(a=>({time:a.currentTime,frames:a.effect.getKeyframes()}))}));
   assert.ok(wipe.animations.length>0,JSON.stringify(wipe));assert.notEqual(wipe.clip,'inset(0px)');
   if(width===1327)await page.screenshot({path:new URL('v7-arrow-entry.png',out).pathname});
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
   await scroll(page,arrow,.64);await page.waitForTimeout(100);assert.ok(await page.locator(arrow).evaluate(e=>e.getAnimations().length>0));
   for(const id of ['ds-awareness','ds-usability']){
    const chart=`#${id} [data-live-bar]`,target=`#${id} [data-live-bar]`;
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
    assert.equal(await page.locator('#'+id).getAttribute('data-chart-reveal'),'waiting');
    await page.locator(target).first().evaluate(e=>window.scrollTo({top:e.parentElement.getBoundingClientRect().top+scrollY-innerHeight*.9,behavior:'instant'}));await page.waitForTimeout(100);
    assert.equal(await page.locator('#'+id).getAttribute('data-chart-reveal'),'waiting');
    await page.locator(target).first().evaluate(e=>window.scrollTo({top:e.parentElement.getBoundingClientRect().top+scrollY-innerHeight*.62,behavior:'instant'}));await page.waitForTimeout(200);
    assert.equal(await page.locator('#'+id).getAttribute('data-chart-reveal'),'played');
    assert.ok(await page.locator('#'+id+' .live-digit-track').evaluateAll(nodes=>nodes.length>0&&nodes.some(e=>e.getAnimations().length>0)));
    assert.ok(await page.locator(chart).first().evaluate(e=>e.getAnimations().length>0));
    if(width===1327)await page.screenshot({path:new URL(`v7-${id}-rolling.png`,out).pathname});
    await page.waitForTimeout(1850);
    const numbers=await page.locator('#'+id+' [data-live-counter]').evaluateAll(nodes=>nodes.map(e=>({value:e.dataset.liveCounter,accessible:e.querySelector('.live-number-accessible').textContent,tracks:[...e.querySelectorAll('.live-digit-track')].map(t=>({last:t.lastElementChild.textContent,offset:new DOMMatrix(getComputedStyle(t).transform).m42,expected:-(t.children.length-1)*parseFloat(getComputedStyle(t.firstElementChild).height)}))})));
    assert.ok(numbers.every(n=>n.value===n.accessible&&n.tracks.map(t=>t.last).join('')===n.value.replace(/\D/g,'')&&n.tracks.every(t=>Math.abs(t.offset-t.expected)<1)),JSON.stringify(numbers));
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
    assert.equal(await page.locator('#'+id+' .live-digit-track').count(),0);
    await page.locator(target).first().evaluate(e=>window.scrollTo({top:e.parentElement.getBoundingClientRect().top+scrollY-innerHeight*.62,behavior:'instant'}));await page.waitForTimeout(150);
    assert.ok(await page.locator('#'+id+' .live-digit-track').evaluateAll(nodes=>nodes.some(e=>e.getAnimations().length>0)));
   }
   await scroll(page,'#ds-editor',.2);await page.waitForTimeout(150);
   for(const index of [1,2,0]){
    await page.locator(`#ds-editor [data-live-step="${index}"]`).click();await editorDone(page,index);
    assert.equal(await page.locator('#ds-editor').getAttribute('data-editor-active'),String(index));
    assert.equal(await page.locator('#ds-editor [data-live-panel][aria-hidden="false"]').count(),1);
    if(width===1327)await page.screenshot({path:new URL(`v7-editor-${index}.png`,out).pathname});
   }
   await page.locator('#ds-editor [data-live-step="0"]').click();await editorDone(page,0);
   await page.locator('#ds-editor [data-live-panel="0"] [data-node-id="779:26447"]').click();await editorDone(page,1);
   assert.equal(await page.locator('#ds-editor').getAttribute('data-editor-active'),'1');
   await page.locator('#ds-editor [data-live-panel="1"] [data-live-preview]').hover();
   await page.locator('#ds-editor [data-live-panel="1"] [data-node-id="788:34093"]').click();await editorDone(page,2);await page.waitForTimeout(1800);
   assert.notEqual(await page.locator('#ds-editor [data-live-camera-demo]').getAttribute('data-camera-phase'),'-1');
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
   assert.equal(await page.locator('#ds-editor [data-live-camera-demo]').getAttribute('data-camera-phase'),'-1');
  }else{
   assert.equal(await page.locator('#ds-editor .ds-mobile-diagram').count(),3);
   assert.equal(await page.locator('#ds-options .ds-mobile-option-cards .ds-mobile-unit').count(),2);
   await page.locator('#ds-editor .ds-diagram-zoom').first().click();await page.waitForTimeout(100);
   assert.ok(await page.locator('#ds-editor .ds-mobile-diagram-pan').first().evaluate(e=>e.scrollWidth>e.clientWidth));
   await page.locator('#ds-editor .ds-diagram-zoom').first().click();
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  if([1327,390].includes(width))for(const id of ['ds-strategy','ds-assessment','ds-options','ds-alignment']){await scroll(page,'#'+id,.2);await page.waitForTimeout(200);await page.screenshot({path:new URL(`v7-${width}-${id}.png`,out).pathname});}
  console.log(JSON.stringify({width,errors}));await page.close();
 }
 const page=await browser.newPage({viewport:{width:1327,height:846}});await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
 await page.setViewportSize({width:390,height:846});await page.waitForTimeout(200);assert.equal(await page.locator('#ds-editor .ds-mobile-diagram').count(),3);
 await page.setViewportSize({width:1327,height:846});await page.waitForTimeout(200);assert.equal(await page.locator('#ds-editor .live-editor-controls').count(),1);
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);
 assert.equal(await page.locator('.live-digit-track').count(),0);await scroll(page,'#ds-interviews',.2);await page.waitForTimeout(150);
 assert.equal(await page.locator('#ds-interviews [data-node-id="1174:63114"]').evaluate(e=>getComputedStyle(e).clipPath),'none');
 await page.locator('#ds-editor [data-live-step="2"]').click();assert.equal(await page.locator('#ds-editor').getAttribute('data-editor-active'),'2');
 await page.close();console.log('v7: local arrow wipe, rolling numbers, replay, five new units and editor controls passed.');
}finally{await browser.close();}
