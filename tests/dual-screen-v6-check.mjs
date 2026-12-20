import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185',out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 for(const width of (process.env.CHECK_WIDTH?process.env.CHECK_WIDTH.split(',').map(Number):[1440,390,1024,320,1920,760])){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{document.querySelectorAll('.ds-web img').forEach(i=>i.loading='eager');const images=[...document.querySelectorAll('.ds-web img')];const decoded=await Promise.allSettled(images.map(i=>i.decode()));const failures=decoded.flatMap((r,i)=>r.status==='rejected'?[{src:images[i].src,naturalWidth:images[i].naturalWidth}]:[]);if(failures.length)throw Error(JSON.stringify(failures));await document.fonts.ready;});
  assert.equal(await page.locator('.ds-ring-controls,.ds-ring-dots').count(),0);
  assert.equal(await page.locator('.ds-ring-card').count(),5);
  assert.equal(await page.locator('.ds-web iframe').count(),2);
  assert.equal(await page.locator('#ds-mechanism-merged,#ds-mechanism-split,#ds-interviews,#ds-pivot,#ds-interface,#ds-metrics,#ds-survey,#ds-awareness,#ds-usability,#ds-constraints,#ds-goals').count(),11);
  assert.equal(await page.locator('#ds-awareness [data-live-bar]').count(),7);
  assert.equal(await page.locator('#ds-usability [data-live-bar]').count(),9);
  assert.ok((await page.locator('#ds-survey').textContent()).includes('2025.03.17 21:30'));
  assert.ok((await page.locator('#ds-metrics').textContent()).includes('2.61'));
  assert.ok(await page.locator('#ds-metrics [data-node-id="1143:50291"]').evaluate(e=>{const r=e.getBoundingClientRect(),last=e.lastElementChild.getBoundingClientRect();return last.right<=r.right+1;}));
  const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,
   missing:[...document.querySelectorAll('.ds-web img')].filter(i=>!i.naturalWidth).map(i=>i.src),
   overflow:[...document.querySelectorAll('.ds-mobile-unit,.ds-content-frame,.ds-focus-device,.ds-overview-card')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left < -1 || r.right>innerWidth+1);}).map(e=>({class:e.className,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right})),
   margin:getComputedStyle(document.querySelector('#ds-overview')).marginTop}));
  assert.ok(metrics.scroll<=width+1,JSON.stringify(metrics));assert.deepEqual(metrics.missing,[]);assert.deepEqual(metrics.overflow,[]);assert.deepEqual(errors,[]);
  if(width>760){
   await page.locator('.ds-layout-story').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-240,behavior:'instant'}));await page.waitForFunction(()=>document.querySelector('.ds-layout-story').dataset.readingPlayback==='settled');
   const aligned=await page.evaluate(()=>({title:document.querySelector('.ds-layout-beat .live-native-bold').getBoundingClientRect().top,image:document.querySelector('.ds-layout-scene.is-active .live-layout-screen-cut').getBoundingClientRect().top}));
   assert.ok(Math.abs(aligned.title-aligned.image)<8,JSON.stringify(aligned));
   assert.equal(await page.locator('.ds-focus-step,.ds-focus-device').count(),0);
   const axes=await page.locator('#ds-exploration').evaluate(section=>{
    const imageIds=['1143:49903','1143:49907','1143:49911'],titleIds=['1143:49905','1143:49909','1143:49913'];
    return imageIds.map((id,i)=>{const a=section.querySelector(`[data-node-id="${id}"]`).getBoundingClientRect(),b=section.querySelector(`[data-node-id="${titleIds[i]}"]`).getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2);});
   });assert.ok(axes.every(delta=>delta<1),JSON.stringify(axes));
   for(const [progress,index] of [[.30,1],[.60,0]]){
    await page.locator('.ds-tech-scroll').evaluate((deck,p)=>{const fixed=deck.querySelector('.ds-tech-fixed'),viewport=deck.querySelector('.ds-tech-viewport');window.scrollTo({top:deck.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(fixed).top)+p*(deck.offsetHeight-viewport.offsetHeight),behavior:'instant'});},progress);
    await page.waitForFunction(index=>{const deck=document.querySelector('.ds-tech-scroll');return Number(deck.dataset.progress)===index&&deck.dataset.playback==='settled';},index);
    const framing=await page.locator('.ds-tech-viewport').evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:innerHeight};});assert.ok(framing.top>0&&framing.bottom<=framing.height+1,JSON.stringify(framing));
   }
   if(width===1440){
    await page.locator('#ds-issues [data-node-id="1166:49578"]').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.65,behavior:'instant'}));await page.waitForTimeout(100);
    assert.equal(await page.locator('#ds-issues').getAttribute('data-goal-wipe'),'played');
    assert.ok(await page.locator('#ds-issues [data-node-id="1166:49578"]').evaluate(e=>e.getAnimations().some(a=>a.effect.getKeyframes().some(k=>String(k.clipPath).includes('100%')))));
   }
   if(width===1440){
    await page.locator('.ds-ring').scrollIntoViewIfNeeded();await page.mouse.move(5,500);await page.waitForTimeout(350);
    assert.equal(await page.locator('.ds-ring').evaluate(e=>e.classList.contains('is-autoplay')),true);
    await page.locator('.ds-ring').focus();await page.keyboard.press('Space');
    assert.ok((await page.locator('.ds-ring').getAttribute('aria-label')).includes('已暂停'));
    const before=Number(await page.locator('.ds-ring-card.is-active').getAttribute('data-index'));
    await page.keyboard.press('ArrowRight');await page.waitForTimeout(700);
    assert.equal(Number(await page.locator('.ds-ring-card.is-active').getAttribute('data-index')),(before+1)%5);
    await page.locator('.ds-ring-card.is-active .ds-ring-feedback').click();assert.equal(await page.locator('#art-lightbox').evaluate(e=>e.open),true);await page.keyboard.press('Escape');
   }
   await page.locator('#ds-landscape .ds-section-label').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.35,behavior:'instant'}));await page.waitForFunction(()=>document.querySelector('.ds-scroll-story').dataset.readingPlayback==='settled'&&document.querySelector('.ds-scroll-story').dataset.active==='1');
   assert.equal(await page.locator('.ds-story-visual img[src*="orbit-front"]').evaluate(e=>getComputedStyle(e).opacity),'0');
   assert.equal(await page.locator('.ds-story-visual img[src*="hand-filtered"]').evaluate(e=>getComputedStyle(e).opacity),'1');
   for(const [id,index] of [['live-framework-layout','0'],['ds-layout-small','1'],['ds-layout-large','2']]){
    await page.locator('#'+id+' .ds-section-label').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.25,behavior:'instant'}));await page.waitForFunction(index=>{const story=document.querySelector('.ds-layout-story');return story.dataset.active===index&&story.dataset.readingPlayback==='settled';},index);
    assert.equal(await page.locator('.ds-layout-story').getAttribute('data-active'),index);
   }
   await page.locator('#ds-interviews').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-180,behavior:'instant'}));await page.waitForTimeout(100);
   assert.equal(await page.locator('#ds-interviews [data-node-id="1143:50075"]').getAttribute('data-wipe-state'),'played');
   if(width===1440)assert.ok(await page.locator('#ds-interviews [data-node-id="1143:50075"]').evaluate(e=>e.getAnimations().some(a=>a.effect.getKeyframes().some(k=>String(k.clipPath).includes('100%')))));
   for(const id of ['ds-awareness','ds-usability']){
    await page.locator('#'+id+' [data-live-bar]').first().evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-300,behavior:'instant'}));await page.waitForTimeout(100);
    assert.equal(await page.locator('#'+id).getAttribute('data-chart-reveal'),'played');
   }
   assert.equal(await page.locator('.ds-layout-scene.is-active [data-image-preview]').count()>0,true);
   await page.locator('.ds-layout-scene.is-active [data-image-preview]').first().click();assert.equal(await page.locator('#art-lightbox').evaluate(e=>e.open),true);await page.keyboard.press('Escape');
  }else{
   assert.equal(await page.locator('.ds-mobile-quote').count(),1);
   assert.equal(await page.locator('.ds-tech-scroll').count(),0);
   assert.equal(await page.locator('.ds-mobile-focus-cards .ds-mobile-unit').count(),3);
   assert.equal(await page.locator('#ds-metrics .ds-mobile-research-cards .ds-mobile-unit').count(),2);
   await page.locator('.ds-diagram-zoom').first().click();await page.waitForTimeout(150);
   assert.ok(await page.locator('.ds-mobile-diagram-pan').first().evaluate(e=>e.scrollWidth>e.clientWidth));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('.ds-diagram-zoom').first().click();
  }
  if([1440,390].includes(width)){
   for(const [name,id] of [['layout','ds-layout-small'],['scenarios','ds-scenarios'],['issues','ds-issues'],['exploration','ds-exploration'],['mechanism','ds-mechanism-split'],['feedback','ds-interviews'],['interface','ds-interface'],['metrics','ds-metrics'],['awareness','ds-awareness'],['goals','ds-goals']]){
    await page.locator('#'+id).evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-150,behavior:'instant'}));await page.waitForTimeout(650);await page.screenshot({path:new URL(`${width}-v6-${name}.png`,out).pathname});
   }
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:new URL(`${width}-v6-full.png`,out).pathname,fullPage:true});
  }
  console.log(JSON.stringify({width,metrics,errors}));await page.close();
 }
 // Rebuilds must restore both technical panels before changing presentation modes.
 const mode=await browser.newPage({viewport:{width:1440,height:846}}),modeErrors=[];
 mode.on('pageerror',e=>modeErrors.push(e.stack));
 await mode.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
 for(const width of [390,1440]){
  await mode.setViewportSize({width,height:846});await mode.waitForTimeout(250);
  assert.equal(await mode.locator('#ds-mechanism-merged,#ds-mechanism-split').count(),2);
  assert.equal(await mode.locator('.ds-tech-scroll').count(),width>760?1:0);
  assert.ok(await mode.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await mode.emulateMedia({reducedMotion:'reduce'});await mode.waitForTimeout(250);
 assert.equal(await mode.locator('.ds-tech-scroll').count(),0);
 assert.equal(await mode.locator('.ds-ring.is-autoplay').count(),0);
 assert.equal(await mode.locator('#ds-mechanism-merged[aria-hidden],#ds-mechanism-split[aria-hidden]').count(),0);
 await mode.emulateMedia({reducedMotion:'no-preference'});await mode.waitForTimeout(250);
 assert.equal(await mode.locator('.ds-tech-scroll').count(),1);assert.deepEqual(modeErrors,[]);await mode.close();
 const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:1440,height:846}});
 await fallback.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
 assert.equal(await fallback.locator('.ds-native-section').count(),31);
 assert.equal(await fallback.locator('#ds-mechanism-merged[aria-hidden],#ds-mechanism-split[aria-hidden]').count(),0);
 assert.ok(await fallback.locator('#ds-goals').isVisible());await fallback.close();
 console.log('Static exploration, downward feedback wipe, horizontal technical transition, six new research units and responsive layout passed.');
}finally{await browser.close();}
