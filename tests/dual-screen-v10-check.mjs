import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185',out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const trigger=async(page,kind,p)=>{await page.locator('.ds-'+kind+'-scroll').evaluate((deck,p)=>{const fixed=deck.querySelector('.ds-'+(deck.classList.contains('ds-tech-scroll')?'tech':'editor')+'-fixed');scrollTo({top:deck.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(fixed).top)+p*(deck.offsetHeight-fixed.offsetHeight),behavior:'instant'});},p);};
const settled=async(page,kind,index)=>{await page.waitForFunction(({kind,index})=>{const deck=document.querySelector('.ds-'+kind+'-scroll');const section=kind==='tech'?deck:deck.querySelector('#ds-editor');return kind==='tech'?section.dataset.playback==='settled'&&Number(section.dataset.progress)===index:section.dataset.editorPlayback==='settled'&&Number(section.dataset.editorActive)===index;},{kind,index});};
const fraction=page=>page.locator('.ds-editor-scroll').evaluate(deck=>{const fixed=deck.querySelector('.ds-editor-fixed');return (parseFloat(getComputedStyle(fixed).top)-deck.getBoundingClientRect().top)/(deck.offsetHeight-fixed.offsetHeight);});
try{
 for(const width of [1327,390,1920]){
  const page=await browser.newPage({viewport:{width,height:846}}),errors=[];page.on('pageerror',e=>errors.push(e.stack));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.goto(origin+'/work/dual-screen.html',{waitUntil:'networkidle'});
  assert.equal(await page.locator('.ds-next').count(),0);const copy=await page.locator('#ds-results').textContent();assert.ok(!/7k|1\.6w|1158w|1430w/.test(copy));assert.ok(copy.includes('开播规模扩大')&&copy.includes('观看规模增长'));
  if(width>760){
   await trigger(page,'tech',.3);const before=await page.evaluate(()=>scrollY);await page.waitForTimeout(280);
   const mid=Number(await page.locator('.ds-tech-scroll').getAttribute('data-progress'));assert.ok(mid>0&&mid<1,String(mid));assert.ok(Math.abs(await page.evaluate(()=>scrollY)-before)<2);
   await settled(page,'tech',1);const techFraction=await page.locator('.ds-tech-scroll').evaluate(deck=>{const fixed=deck.querySelector('.ds-tech-fixed');return (parseFloat(getComputedStyle(fixed).top)-deck.getBoundingClientRect().top)/(deck.offsetHeight-fixed.offsetHeight);});assert.ok(Math.abs(techFraction-.85)<.01,String(techFraction));
   await trigger(page,'tech',.6);await settled(page,'tech',0);
   await trigger(page,'editor',.2);
   await page.waitForFunction(()=>document.querySelector('#ds-editor [data-node-id="779:26447"]').classList.contains('ds-demo-hover'));
   await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#ds-editor .ds-demo-click')).opacity)>.3);
   if(width===1327)await page.screenshot({path:new URL('v10-editor-first-click.png',out).pathname});
   await settled(page,'editor',1);assert.ok(Math.abs(await fraction(page)-.46)<.01);assert.equal(await page.locator('#ds-editor .live-editor-track').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41),-1920);
   await trigger(page,'editor',.6);await page.waitForFunction(()=>document.querySelector('#ds-editor [data-node-id="788:34093"]').classList.contains('ds-demo-hover'));
   await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#ds-editor .ds-demo-click')).opacity)>.3);
   if(width===1327)await page.screenshot({path:new URL('v10-editor-second-click.png',out).pathname});
   await settled(page,'editor',2);assert.ok(Math.abs(await fraction(page)-.9)<.01);assert.equal(await page.locator('#ds-editor .live-editor-track').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41),-3840);
   await trigger(page,'editor',.75);await settled(page,'editor',1);assert.ok(Math.abs(await fraction(page)-.46)<.01);
   await trigger(page,'editor',.3);await settled(page,'editor',0);assert.ok(Math.abs(await fraction(page)-.04)<.01);
   await page.locator('#ds-editor [data-live-step="2"]').click();await settled(page,'editor',2);await page.locator('#ds-editor [data-live-step="0"]').click();await settled(page,'editor',0);
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(150);assert.equal(await page.locator('.ds-tech-scroll,.ds-editor-scroll').count(),0);
  }else assert.equal(await page.locator('.ds-tech-scroll,.ds-editor-scroll').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log(JSON.stringify({width,errors}));await page.close();
 }
 console.log('v10: complete autonomous transitions, forward/reverse snap, hover/click lead-in, copy, footer and reduced motion passed.');
}finally{await browser.close();}
