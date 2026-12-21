import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web6';
const url='http://127.0.0.1:4190/work/douyin-esports.html?preview=web6&admin_preview=1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
await mkdir(out,{recursive:true});
async function load(options={}){
 const page=await browser.newPage({viewport:{width:1440,height:1000},...options});
 await page.route('https://redbook-admin.**',route=>route.abort());
 await page.goto(url);return page;
}
try{
 const page=await load(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
 assert.equal(await page.locator('.ecw-unit').count(),17);
 assert.equal(await page.locator('.ecw-nav a').count(),6);
 assert.equal(await page.locator('[data-esports]').count(),5);
 assert.equal(await page.locator('[data-ec-zoom]').count(),0);
 for(const width of [320,390,760,1024,1440,1920]){
  await page.setViewportSize({width,height:1000});
  for(const number of ['13','14','15']){
   const figure=page.locator('#es-page-'+number),unit=figure.locator('..');
   await figure.scrollIntoViewIfNeeded();
   await figure.locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+'/'+number);
   assert.ok(await figure.evaluate(el=>el.getBoundingClientRect().height>100),'empty figure '+number);
   assert.equal(await unit.locator('.ecw-heading h2').evaluate(el=>getComputedStyle(el).textAlign),'center');
   if(width===1440||width===390)await unit.screenshot({path:out+'/'+width+'-'+number+'.png'});
  }
  const scope='#es-page-13 .ecw-state:not([data-ecw-clone])';
  for(const id of ['1450:68475','1450:68549','1450:68624','1450:68698','1450:68773','1450:68847','1450:68922','1450:69100','1450:69279','1450:69353','1450:69428','1450:69606','1450:69785','1450:69963']){
   assert.equal(await page.locator(scope+' [data-node-id="'+id+'"]').count(),1,'missing state '+id);
  }
  const steps=page.locator('#es-page-15 .ecw-live-focus');
  assert.equal(await steps.isVisible(),width>760);
  if(width>760){
   const geometry=await page.locator('#es-page-15 > .ec-canvas').evaluate(canvas=>{
    const figure=canvas.parentElement.getBoundingClientRect();
    return [...canvas.querySelectorAll('[data-figma-slot]')].filter(el=>['1450:71565','1450:72243','1450:73038','1450:74439','1450:76329'].includes(el.dataset.figmaSlot)).map(el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,figureBottom:figure.bottom};});
   });
   assert.equal(geometry.length,5);assert.ok(Math.max(...geometry.map(r=>r.top))-Math.min(...geometry.map(r=>r.top))<1);
   assert.ok(geometry.every(r=>r.bottom<r.figureBottom+1),'clipped device');
  }
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.locator('#es-page-15').scrollIntoViewIfNeeded();
 const steps=page.locator('[data-ecw-step]');
 await steps.nth(2).click();assert.equal(await steps.nth(2).getAttribute('aria-pressed'),'true');
 await page.keyboard.press('ArrowRight');assert.equal(await steps.nth(3).evaluate(el=>el===document.activeElement),true);
 await page.keyboard.press('Enter');assert.equal(await steps.nth(3).getAttribute('aria-pressed'),'true');
 await page.keyboard.press('Escape');assert.equal(await page.locator('[data-ecw-step][aria-pressed="true"]').count(),0);
 await page.locator('#es-page-12').scrollIntoViewIfNeeded();
 await page.locator('#es-page-12 [aria-label="4 星"]').click();await page.waitForTimeout(800);
 const input=page.locator('#es-page-12 [aria-label="写下评论，仅本地演示"]');await input.fill('保持原稿设计');
 await page.setViewportSize({width:390,height:1000});assert.equal(await input.inputValue(),'保持原稿设计');
 assert.deepEqual(errors,[]);
 for(const options of [{javaScriptEnabled:false},{reducedMotion:'reduce'}]){
  const fallback=await load(options);
  for(const number of ['13','14','15']){await fallback.locator('#es-page-'+number).scrollIntoViewIfNeeded();assert.ok(await fallback.locator('#es-page-'+number).evaluate(el=>el.getBoundingClientRect().height>100));}
  if(options.javaScriptEnabled===false)assert.equal(await fallback.locator('.ecw-live-focus').isVisible(),false);
  else assert.equal(await fallback.locator('[data-ecw-step]').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await fallback.close();
 }
 console.log('PASS: 17 continuous units, seven original paired states, two entry paths, five unclipped/top-aligned phones, six widths, keyboard focus, original rating state across responsive moves, no-JS/reduced motion, no errors.');
}finally{await browser.close();}
