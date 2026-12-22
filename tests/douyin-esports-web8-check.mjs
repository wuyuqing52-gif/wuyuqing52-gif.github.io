import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web8';
const url='http://127.0.0.1:4190/work/douyin-esports.html?preview=web8&admin_preview=1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
await mkdir(out,{recursive:true});
async function load(options={}){
 const page=await browser.newPage({viewport:{width:1440,height:1000},...options});
 await page.route('https://redbook-admin.**',route=>route.abort());await page.goto(url);return page;
}
try{
 const p=await load(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
 assert.equal(await p.locator('.ecw-unit').count(),24);assert.equal(await p.locator('.ecw-nav a').count(),6);
 assert.equal(await p.locator('.ecw-state-track > .ecw-state:not([data-ecw-clone])').count(),7);
 assert.equal(await p.locator('[data-ecw-clone][aria-hidden="true"]').count(),7);
 assert.equal(await p.locator('[data-ec-zoom]').count(),0);
 const view=p.locator('.ecw-state-list');await view.scrollIntoViewIfNeeded();
 await p.waitForTimeout(1000);const a=await view.evaluate(e=>e.scrollLeft);
 await view.hover();await p.waitForTimeout(800);const b=await view.evaluate(e=>e.scrollLeft);assert.ok(b>a+10,'hover must not pause');
 await p.locator('[data-ecw-marquee-pause]').click();const paused=await view.evaluate(e=>e.scrollLeft);await p.waitForTimeout(500);assert.ok(Math.abs(await view.evaluate(e=>e.scrollLeft)-paused)<1,'pause');
 await p.locator('[data-ecw-marquee-pause]').click();await p.waitForTimeout(500);assert.ok(await view.evaluate(e=>e.scrollLeft)>paused+5,'resume');
 await p.locator('#es-page-18').scrollIntoViewIfNeeded();await p.waitForTimeout(200);const off=await view.evaluate(e=>e.scrollLeft);await p.waitForTimeout(500);assert.ok(Math.abs(await view.evaluate(e=>e.scrollLeft)-off)<1,'offscreen stop');
 await view.scrollIntoViewIfNeeded();await p.waitForTimeout(500);assert.ok(await view.evaluate(e=>e.scrollLeft)>off+5,'return resumes');
 await p.locator('[data-ecw-marquee-pause]').click();
 const period=await p.locator('.ecw-state-track').evaluate(e=>e.querySelector('[data-ecw-clone]').offsetLeft-e.firstElementChild.offsetLeft);
 await view.evaluate((e,period)=>{e.scrollLeft=period-5;},period);
 await p.locator('[data-ecw-marquee-pause]').click();await p.waitForTimeout(750);
 assert.ok(await view.evaluate(e=>e.scrollLeft)<25,'loop boundary must wrap to identical first group');
 await p.locator('[data-ecw-marquee-pause]').click();
 assert.ok(await p.locator('[data-ecw-clone]').evaluateAll(nodes=>nodes.every(e=>e.inert)));
 for(const width of [320,390,760,1024,1147,1440,1920]){
  await p.setViewportSize({width,height:1000});
  const tops=await p.locator('.ecw-state-track > .ecw-state:not([data-ecw-clone])').evaluateAll(items=>items.map(e=>e.getBoundingClientRect().top));
  assert.ok(Math.max(...tops)-Math.min(...tops)<1,'all seven states in one row');
  for(const number of ['13','15','16','17','18']){
   const f=p.locator('#es-page-'+number);await f.scrollIntoViewIfNeeded();await f.locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+'/'+number);
   assert.ok(await f.evaluate(e=>e.getBoundingClientRect().height>100),'empty '+number);
   if(width===1440||width===390)await f.locator('..').screenshot({path:out+'/'+width+'-'+number+'.png'});
  }
  const root=width>760?'#es-page-12 > .ec-canvas':'#es-page-12 .ecw-mobile';
  const card=p.locator(root+' [data-node-id="1456:117429"]');
  const stroke=await card.evaluate(e=>{const s=getComputedStyle(e,'::before');return {gradient:s.backgroundImage,padding:s.paddingTop,radius:s.borderRadius,opacity:getComputedStyle(e).opacity,fill:e.getAttribute('style')};});
  assert.ok(stroke.gradient.startsWith('linear-gradient'));assert.equal(stroke.padding,'1.5px');assert.equal(stroke.radius,'28px');assert.equal(stroke.opacity,'1');assert.ok(stroke.fill.includes("opacity='0.4'"));
  if(width===1440){await card.scrollIntoViewIfNeeded();await card.screenshot({path:out+'/1440-photo-stroke.png'});}
  for(const [num,id] of [['15','1450:73595'],['16','1465:60277']]){
   assert.ok(await p.locator('#es-page-'+num+' [data-node-id="'+id+'"]').evaluateAll(nodes=>nodes.every(e=>getComputedStyle(e).display==='none')),'separator still shown');
  }
 }
 await p.setViewportSize({width:1440,height:1000});await p.evaluate(()=>scrollTo(0,document.querySelector('.ecw-band-discussion').getBoundingClientRect().top+scrollY-180));await p.screenshot({path:out+'/1440-discussion-band.png'});
 assert.ok(await p.locator('.ecw-band-discussion').evaluate(e=>{const s=getComputedStyle(e);return s.borderTopLeftRadius==='56px'&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e,'::before').backgroundImage.includes('radial-gradient');}));
 for(const [num,ids] of [['15',['1450:73579','1450:73609']],['16',['1465:60261','1465:60291']]]){
  const root='#es-page-'+num+' > .ec-canvas ';await p.locator('#es-page-'+num).scrollIntoViewIfNeeded();
  console.log('join',num,await p.locator(root+'[data-node-id="'+ids[0]+'"],'+root+'[data-node-id="'+ids[1]+'"]').evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.nodeId,top:r.top,bottom:r.bottom};})));
 }
 for(const options of [{javaScriptEnabled:false},{reducedMotion:'reduce'}]){
  const fallback=await load(options);
  assert.equal(await fallback.locator('[data-ecw-clone]').count(),0);assert.equal(await fallback.locator('[data-ecw-marquee-pause]').isVisible(),false);
  for(const number of ['13','16','17','18']){await fallback.locator('#es-page-'+number).scrollIntoViewIfNeeded();assert.ok(await fallback.locator('#es-page-'+number).evaluate(e=>e.getBoundingClientRect().height>100));}
  assert.ok(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await fallback.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: 02–25, continuous seven-group marquee including hover/pause/offscreen, seven widths, original gradient stroke and 40% fill, removed rules, chapter-edge gradients, no-JS/reduced motion.');
}finally{await browser.close();}
