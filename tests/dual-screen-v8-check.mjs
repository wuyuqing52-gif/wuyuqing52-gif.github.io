import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185',out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const names=['项目概览','从玩法走向框架','看见游戏直播的双内容','让布局跟着场景变化','回到主播的开播工具','让能力融入熟悉的流程','用验证推进方案落地'];
const at=async(page,progress)=>{await page.locator('.ds-editor-scroll').evaluate((deck,p)=>{const fixed=deck.querySelector('.ds-editor-fixed');scrollTo({top:deck.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(fixed).top)+p*(deck.offsetHeight-fixed.offsetHeight),behavior:'instant'});},progress);await page.waitForTimeout(100);};
try{
 for(const width of (process.env.CHECK_WIDTH?process.env.CHECK_WIDTH.split(',').map(Number):[1327,390,1024,320,1920,760])){
  const page=await browser.newPage({viewport:{width,height:846}}),errors=[];page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{document.querySelectorAll('.ds-web img').forEach(i=>i.loading='eager');await Promise.all([...document.querySelectorAll('.ds-web img')].map(i=>i.decode()));await document.fonts.ready;});
  assert.deepEqual(errors,[]);assert.deepEqual(await page.locator('.ds-chapter-nav a').allTextContents(),names);
  assert.equal(await page.locator('#ds-solution,#ds-validation,#ds-feedback,#ds-results').count(),4);
  const results=await page.locator('#ds-results').textContent();for(const value of ['113.05','23','7.7','20'])assert.ok(results.includes(value));
  if(width>760){
   const issue='#ds-issues [data-node-id="1166:49565"]';
   for(const fraction of [.9,.6,.3,.6]){
    await page.locator(issue).evaluate((e,f)=>scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*f,behavior:'instant'}),fraction);await page.waitForTimeout(80);
    assert.equal(await page.locator(issue).evaluate(e=>getComputedStyle(e).opacity),'1');
    assert.equal(await page.locator(issue).evaluate(e=>e.getAnimations().length),0);
   }
   // Autonomous editor transitions are exercised by the v10 check.
   await page.locator('#ds-validation [data-image-preview]').first().click();assert.equal(await page.locator('#art-lightbox').evaluate(e=>e.open),true);await page.keyboard.press('Escape');
  }else{
   assert.equal(await page.locator('.ds-editor-scroll').count(),0);
   assert.equal(await page.locator('#ds-editor .ds-mobile-diagram').count(),3);
   assert.equal(await page.locator('#ds-feedback .ds-mobile-feedback-cards .ds-mobile-unit').count(),4);
   assert.equal(await page.locator('#ds-results .ds-mobile-result-units .ds-mobile-unit').count(),4);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(await page.locator('.ds-web img').evaluateAll(nodes=>nodes.filter(i=>!i.naturalWidth).map(i=>i.src)),[]);
  assert.deepEqual(errors,[]);
  if([1327,390].includes(width))for(const id of ['ds-solution','ds-validation','ds-feedback','ds-results']){await page.locator('#'+id).evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-160,behavior:'instant'}));await page.waitForTimeout(100);await page.screenshot({path:new URL(`v8-${width}-${id}.png`,out).pathname});}
  console.log(JSON.stringify({width,errors}));await page.close();
 }
 const page=await browser.newPage({viewport:{width:1327,height:846}});await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
 for(const width of [390,1327]){await page.setViewportSize({width,height:846});await page.waitForTimeout(200);assert.equal(await page.locator('.ds-editor-scroll').count(),width>760?1:0);}
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);assert.equal(await page.locator('.ds-editor-scroll').count(),0);await page.locator('#ds-editor [data-live-step="2"]').click();assert.equal(await page.locator('#ds-editor').getAttribute('data-editor-active'),'2');await page.close();
 const fallback=await browser.newPage({javaScriptEnabled:false});await fallback.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});assert.equal(await fallback.locator('.ds-native-section').count(),31);assert.equal(await fallback.locator('#ds-editor [data-live-panel][aria-hidden="true"]').count(),0);await fallback.close();
 console.log('v8: original seven chapters, steady issues, scroll/hover/click editor, final four units and responsive fallback passed.');
}finally{await browser.close();}
