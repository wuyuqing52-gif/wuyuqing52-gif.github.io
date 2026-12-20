import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185',out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const position=async(page,selector,fraction)=>{await page.locator(selector).evaluate((e,f)=>{const bar=document.querySelector('.site-header').getBoundingClientRect().height+document.querySelector('.ds-chapter-nav').getBoundingClientRect().height;scrollTo({top:e.getBoundingClientRect().top+scrollY-(bar+(innerHeight-bar)*f),behavior:'instant'});},fraction);};
const done=(page,selector,index)=>page.waitForFunction(({selector,index})=>{const e=document.querySelector(selector),beat=e.querySelectorAll('.ds-story-beat,.ds-layout-beat')[index],r=beat.getBoundingClientRect(),bar=document.querySelector('.site-header').getBoundingClientRect().height+document.querySelector('.ds-chapter-nav').getBoundingClientRect().height;return e.dataset.readingPlayback==='settled'&&Number(e.dataset.active)===index&&Math.abs(r.top+r.height/2-(bar+innerHeight)/2)<2;},{selector,index});
const centered=async(page,selector)=>{const delta=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect(),bar=document.querySelector('.site-header').getBoundingClientRect().height+document.querySelector('.ds-chapter-nav').getBoundingClientRect().height;return Math.abs(r.top+r.height/2-(bar+innerHeight)/2);});assert.ok(delta<2,String(delta));};
try{
 for(const width of [1327,390,1920]){
  const page=await browser.newPage({viewport:{width,height:846}}),errors=[];page.on('pageerror',e=>errors.push(e.stack));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
  if(width>760){
   await position(page,'#ds-brief .ds-section-label',.58);await done(page,'.ds-scroll-story',0);await centered(page,'#ds-brief');
   await position(page,'#ds-landscape .ds-section-label',.57);await done(page,'.ds-scroll-story',1);await centered(page,'#ds-landscape');assert.equal(await page.locator('.ds-scroll-story').evaluate(e=>e.classList.contains('is-game')),true);
   await position(page,'#ds-landscape .ds-section-label',.64);await done(page,'.ds-scroll-story',0);await centered(page,'#ds-brief');
   if(width===1327)await page.screenshot({path:new URL('v11-story-snapped.png',out).pathname});
   await position(page,'#live-framework-layout .ds-section-label',.58);await done(page,'.ds-layout-story',0);await centered(page,'#live-framework-layout');
   for(const [id,index] of [['ds-layout-small',1],['ds-layout-large',2]]){await position(page,'#'+id+' .ds-section-label',.57);await done(page,'.ds-layout-story',index);await centered(page,'#'+id);assert.equal(await page.locator('.ds-layout-scene.is-active').count(),1);if(width===1327)await page.screenshot({path:new URL(`v11-layout-${index}.png`,out).pathname});}
   await position(page,'#ds-layout-large .ds-section-label',.64);await done(page,'.ds-layout-story',1);await centered(page,'#ds-layout-small');
   await position(page,'#ds-solution .live-resize-demo',.3);await page.waitForFunction(()=>document.querySelector('#ds-solution .live-resize-demo').dataset.motion==='playing');
   const first=await page.locator('#ds-solution .live-resize-portrait').evaluate(e=>e.getBoundingClientRect().width);await page.waitForTimeout(3500);const next=await page.locator('#ds-solution .live-resize-portrait').evaluate(e=>e.getBoundingClientRect().width);assert.ok(Math.abs(first-next)>1,JSON.stringify({first,next}));assert.equal(await page.locator('#ds-solution .live-resize-portrait').evaluate(e=>e.getAnimations().length),1);
   if(width===1327)await page.screenshot({path:new URL('v11-original-resize-motion.png',out).pathname});
   await page.locator('#ds-solution .live-resize-divider').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#ds-solution .live-resize-divider').getAttribute('aria-valuenow'),'322');assert.equal(await page.locator('#ds-solution .live-resize-demo').getAttribute('data-motion'),'stopped');
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(120);assert.equal(await page.locator('#ds-solution .live-resize-demo').getAttribute('data-motion'),'stopped');
  }else{assert.equal(await page.locator('.ds-scroll-story,.ds-layout-story').count(),0);assert.equal(await page.locator('#ds-solution .live-resize-portrait').evaluate(e=>e.getAnimations().length),0);}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log(JSON.stringify({width,errors}));await page.close();
 }
 const page=await browser.newPage({viewport:{width:1327,height:846}});await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(150);await position(page,'#ds-solution .live-resize-demo',.3);await page.waitForTimeout(150);assert.equal(await page.locator('#ds-solution .live-resize-portrait').evaluate(e=>e.getAnimations().length),0);
 await page.setViewportSize({width:390,height:846});await page.waitForTimeout(150);assert.equal(await page.locator('.ds-scroll-story,.ds-layout-story').count(),0);await page.close();console.log('v11: restored original resize loop/manual input, story and layout snapping, reverse and reduced/mobile fallback passed.');
}finally{await browser.close();}
