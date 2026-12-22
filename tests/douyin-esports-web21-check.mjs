import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web21';await mkdir(out,{recursive:true});
const url=(process.env.BASE_URL||'http://127.0.0.1:4190')+'/work/douyin-esports.html?preview=web21&admin_preview=1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const [width,options] of [[320,{}],[390,{}],[760,{}],[1024,{}],[1440,{}],[1920,{}],[390,{javaScriptEnabled:false}],[1440,{reducedMotion:'reduce'}]]){
  const p=await browser.newPage({viewport:{width,height:1000},...options}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://redbook-admin.**',r=>r.abort());await p.goto(url);await p.evaluate(async()=>await document.fonts.ready);
  if(options.javaScriptEnabled!==false)await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  const scope=p.locator(width>760?'#es-page-24>.ec-canvas .ecw-impact-count':'#es-page-24 .ecw-impact-primary .ecw-impact-count');
  await scope.scrollIntoViewIfNeeded();await p.evaluate(async()=>await document.fonts.ready);
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.ecw-impact-count')).display==='flex');
  assert.equal(await scope.locator('[data-node-id="1466:68514"]').textContent(),'20.4');assert.equal(await scope.locator('[data-node-id="1466:68515"]').textContent(),'万人');
  const r=await scope.evaluate(e=>{
   const n=e.querySelector('[data-node-id="1466:68514"]'),u=e.querySelector('[data-node-id="1466:68515"]'),nr=n.getBoundingClientRect(),ur=u.getBoundingClientRect(),c=e.closest('.ec-canvas').getBoundingClientRect();
   return {gap:ur.left-nr.right,scale:c.width/1920,align:getComputedStyle(e).alignItems,font:getComputedStyle(n).fontFamily,background:getComputedStyle(n).backgroundImage,n:nr.toJSON(),u:ur.toJSON()};
  });
  assert.ok(r.gap>8&&Math.abs(r.gap-24*r.scale)<.8,'overlap '+width+'/'+r.gap);assert.equal(r.align,'baseline');assert.ok(r.font.includes('Douyin Number'));assert.ok(r.background.includes('linear-gradient'));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  assert.equal(await p.locator('.ecw-scale-content .ecw-scale-metric').count(),3);assert.equal(await p.locator('.ecw-unit').count(),24);assert.equal(await p.locator('[data-esports]').count(),5);
  if(width===1440||width===390)await scope.screenshot({path:out+'/'+width+'-'+(options.javaScriptEnabled===false?'nojs':options.reducedMotion?'reduced':'count')+'.png'});
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('PASS:20.4/万人 in one native baseline row,24px design-space gap across six widths/no-JS/reduced motion, original font/gradient, final3 metrics and original24 units/5 demos.');
}finally{await browser.close();}
