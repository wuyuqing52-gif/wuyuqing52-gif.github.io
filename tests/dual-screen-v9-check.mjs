import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4185';
const source=await fs.readFile(new URL('../dual-screen-case.html',import.meta.url),'utf8');
const paints=new Set([...source.matchAll(/<div\b[^>]*data-live-bar[^>]*>\s*<img\b[^>]*src="([^"]+)"/g)].map(m=>m[1]));assert.equal(paints.size,16);
const out=new URL('../outputs/dual-screen-web/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
async function delayedPage(width){
 const page=await browser.newPage({viewport:{width,height:846}}),errors=[],held=new Set();let release;
 const gate=new Promise(resolve=>release=resolve);let paused=true;
 page.on('pageerror',error=>errors.push(error.stack));
 await page.route('**/*',async route=>{const url=new URL(route.request().url());if(!url.href.startsWith(origin))return route.abort();if(paused&&paints.has(url.pathname)){held.add(url.pathname);await gate;}await route.continue();});
 await page.goto(origin+'/work/dual-screen.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ds-awareness')?.dataset.chartReveal==='waiting');
 return {page,errors,held,release:()=>{paused=false;release();}};
}
const enter=async(page,id)=>{await page.locator('#'+id+' [data-live-bar]').first().evaluate(e=>scrollTo({top:e.parentElement.getBoundingClientRect().top+scrollY-innerHeight*.55,behavior:'instant'}));await page.waitForTimeout(180);};
try{
 for(const width of [1327,390]){
  const {page,errors,held,release}=await delayedPage(width);
  assert.equal(await page.locator('.ds-next').count(),0);
  await enter(page,'ds-awareness');
  assert.ok(held.size>0);assert.equal(await page.locator('#ds-awareness .live-digit-track').count(),0);
  assert.equal(await page.locator('#ds-awareness').getAttribute('data-chart-reveal'),'waiting');
  assert.equal(await page.locator('#ds-awareness [data-live-bar] img').first().evaluate(e=>e.naturalWidth),0);
  release();await page.waitForFunction(()=>document.querySelector('#ds-awareness').dataset.chartReveal==='played');await page.waitForTimeout(160);
  const render=await page.locator('#ds-awareness').evaluate(section=>{
   const bar=section.querySelector('[data-live-bar]'),number=bar.nextElementSibling;
   return {paintLoaded:[...section.querySelectorAll('[data-live-bar] img')].every(img=>img.naturalWidth>0),clip:getComputedStyle(bar).clipPath,barStart:bar.getAnimations()[0].startTime,digitStart:number.querySelector('.live-digit-track').getAnimations()[0].startTime};
  });assert.equal(render.paintLoaded,true);assert.equal(render.barStart,render.digitStart);assert.ok(!render.clip.includes('100%'),JSON.stringify(render));
  await page.screenshot({path:new URL(`v9-${width}-first-chart.png`,out).pathname});
  await enter(page,'ds-usability');assert.equal(await page.locator('#ds-usability').getAttribute('data-chart-reveal'),'played');
  assert.ok(await page.locator('#ds-usability [data-live-bar] img').evaluateAll(nodes=>nodes.every(img=>img.naturalWidth>0)));
  assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();console.log(JSON.stringify({width,render}));
 }
 const {page,errors,release}=await delayedPage(1327);
 await enter(page,'ds-awareness');await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(120);
 release();await page.waitForTimeout(350);
 assert.equal(await page.locator('#ds-awareness .live-digit-track').count(),0);assert.equal(await page.locator('#ds-awareness').getAttribute('data-chart-reveal'),'waiting');
 await enter(page,'ds-awareness');assert.equal(await page.locator('#ds-awareness').getAttribute('data-chart-reveal'),'played');assert.ok(await page.locator('#ds-awareness [data-live-bar]').first().evaluate(e=>e.getAnimations().length>0));
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(150);assert.equal(await page.locator('.live-digit-track').count(),0);assert.equal(await page.locator('#ds-awareness [data-live-bar]').first().evaluate(e=>getComputedStyle(e).clipPath),'none');
 assert.deepEqual(errors,[]);await page.close();console.log('v9: delayed first SVG load, synchronized paint/digits, cancelled offscreen start, replay and footer removal passed.');
}finally{await browser.close();}
