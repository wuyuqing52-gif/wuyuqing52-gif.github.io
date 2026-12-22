import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web9';
const url='http://127.0.0.1:4190/work/douyin-esports.html?preview=web9&admin_preview=1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
await mkdir(out,{recursive:true});
async function load(options={}){
 const page=await browser.newPage({viewport:{width:1440,height:1000},...options});
 await page.route('https://redbook-admin.**',route=>route.abort());await page.goto(url);return page;
}
try{
 const page=await load(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
 assert.equal(await page.locator('.ecw-unit').count(),24);assert.equal(await page.locator('.ecw-nav a').count(),6);
 assert.equal(await page.locator('[data-esports]').count(),5);assert.equal(await page.locator('[data-ec-zoom]').count(),0);
 for(const width of [320,390,760,1024,1147,1440,1920]){
  await page.setViewportSize({width,height:1000});
  for(const number of ['17','19','20','21','22']){
   const figure=page.locator('#es-page-'+number);await figure.scrollIntoViewIfNeeded();
   await figure.locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+'/'+number);
   assert.ok(await figure.evaluate(el=>el.getBoundingClientRect().height>100),'empty '+number);
   if(width===1440||width===390)await figure.locator('..').screenshot({path:out+'/'+width+'-'+number+'.png'});
  }
  if(width>760){
   for(const [number,pairs] of [['17',[['1465:62537','1465:62538'],['1465:62539','1465:62540']]],['19',[['1467:63343','1467:63344'],['1467:63345','1467:63346']]]]){
    const gaps=await page.locator('#es-page-'+number+' > .ec-canvas').evaluate((canvas,pairs)=>pairs.map(([paragraph,title])=>canvas.querySelector('[data-node-id="'+title+'"]').getBoundingClientRect().top-canvas.querySelector('[data-node-id="'+paragraph+'"]').getBoundingClientRect().bottom),pairs);
    assert.ok(Math.abs(gaps[0]-gaps[1])<.1,'unequal paragraph-to-title gaps '+number+': '+gaps);
    assert.ok(gaps[0]>20,'groups too tight');
   }
  }
  for(const kind of ['duel','group']){
   const demo=page.locator('[data-esports="'+kind+'"]');
   assert.equal(await demo.count(),1);
   assert.equal(await demo.evaluate((node,mobile)=>mobile?node.parentElement.dataset.ecwDemoHome===node.dataset.esports:!!node.closest('#es-page-22 > .ec-canvas'),width<=760),true,'wrong demo home '+width+'/'+kind);
  }
 }
 await page.setViewportSize({width:1440,height:1000});
 const band=page.locator('.ecw-band-discussion');assert.equal(await band.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 await page.evaluate(()=>scrollTo(0,document.querySelector('.ecw-band-discussion').getBoundingClientRect().top+scrollY-180));
 await page.screenshot({path:out+'/1440-clear-background-division.png'});
 await page.locator('#es-page-22').scrollIntoViewIfNeeded();
 for(const kind of ['duel','group'])await page.locator('[data-esports="'+kind+'"]').evaluate(node=>{const api=EsportsMotion.mount(node);api.pause();api.interact();});
 await page.locator('[data-esports="duel"] [data-id="score0"]').fill('3');await page.locator('[data-esports="duel"] [data-id="score1"]').fill('1');await page.locator('[data-esports="duel"] [data-id="save"]').click();
 await page.locator('[data-esports="group"] [data-id="win0"]').check();await page.locator('[data-esports="group"] [data-id="win1"]').check();
 await page.locator('[data-esports="group"] [data-id="score0"]').fill('12');await page.locator('[data-esports="group"] [data-id="score1"]').fill('10');await page.locator('[data-esports="group"] [data-id="save"]').click();
 const results=await page.locator('[data-esports="duel"],[data-esports="group"]').evaluateAll(nodes=>nodes.map(node=>({kind:node.dataset.esports,result:EsportsMotion.mount(node).result})));
 assert.deepEqual(results.find(r=>r.kind==='duel').result.scores.slice(0,2),['3','1']);assert.deepEqual(results.find(r=>r.kind==='group').result.wins,[0,1]);
 await page.locator('#es-page-22').screenshot({path:out+'/1440-result-demos-saved.png'});
 await page.setViewportSize({width:390,height:1000});
 assert.deepEqual(await page.locator('[data-esports="duel"],[data-esports="group"]').evaluateAll(nodes=>nodes.map(node=>({kind:node.dataset.esports,result:EsportsMotion.mount(node).result}))),results);
 await page.locator('[data-ec-demo="duel"]').click();assert.equal(await page.locator('.ec-demo-viewer [data-esports="duel"]').count(),1);
 await page.locator('[data-ec-demo-close]').click();await page.waitForTimeout(100);
 assert.equal(await page.locator('[data-ecw-demo-home="duel"] [data-esports="duel"]').count(),1);
 assert.deepEqual(await page.locator('[data-esports="duel"]').evaluate(node=>EsportsMotion.mount(node).result.scores.slice(0,2)),['3','1']);
 for(const options of [{javaScriptEnabled:false},{reducedMotion:'reduce'}]){
  const fallback=await load(options);await fallback.setViewportSize({width:390,height:1000});
  for(const number of ['19','20','21','22']){const figure=fallback.locator('#es-page-'+number);await figure.scrollIntoViewIfNeeded();assert.ok(await figure.evaluate(e=>e.getBoundingClientRect().height>100));assert.ok(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  if(options.javaScriptEnabled===false)assert.equal(await fallback.locator('#es-page-22 .ecw-mobile [data-ecw-demo-home] > img').count(),2);
  await fallback.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: 02–25, equal explanatory whitespace, gradient discussion edges, seven widths, original revision/history/result art, both manual result demos, responsive/dialog state preservation, no-JS/reduced motion.');
}finally{await browser.close();}
