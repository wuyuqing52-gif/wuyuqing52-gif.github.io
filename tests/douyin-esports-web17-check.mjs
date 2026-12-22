import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web19';await mkdir(out,{recursive:true});
const values=[['1451:77643','118','1451:77644','万'],['1451:77648','351','1451:77649','场'],['1451:77653','16','1451:77654','场'],['1451:77657','329.5','1451:77658','万'],['1451:77661','672.4','1451:77662','万'],['1451:77665','+132.4','1451:77666','%']];
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const [width,options] of [[320,{}],[390,{}],[760,{}],[1024,{}],[1440,{}],[1920,{}],[390,{javaScriptEnabled:false}],[1440,{reducedMotion:'reduce'}]]){
  const p=await browser.newPage({viewport:{width,height:1000},...options}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://redbook-admin.**',r=>r.abort());await p.goto('http://127.0.0.1:4190/work/douyin-esports.html?preview=web19&admin_preview=1');
  if(options.javaScriptEnabled!==false)await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  await p.evaluate(async()=>await document.fonts.ready);
  const scope=p.locator('#es-page-25 .ecw-scale-content');await scope.scrollIntoViewIfNeeded();
  assert.equal(await scope.locator('.ecw-scale-metric').count(),6);assert.equal(await scope.locator('.is-card,.ecw-scale-back').count(),0);assert.equal(await scope.locator('.is-open').count(),6);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  for(const [id,value,unitId,unit] of values){
   const n=scope.locator('[data-node-id="'+id+'"]'),u=scope.locator('[data-node-id="'+unitId+'"]');
   assert.equal(await n.textContent(),value);assert.equal(await u.textContent(),unit);assert.ok(await n.isVisible());assert.ok(await u.isVisible());
   const gap=await n.evaluate((e,unitId)=>{const n=e.getBoundingClientRect(),u=e.parentElement.querySelector('[data-node-id="'+unitId+'"]').getBoundingClientRect();return u.left-n.right;},unitId);
   assert.ok(gap>=9.5&&gap<=10.5,'overlap/unequal gap '+width+'/'+id+'/'+gap);
   const paint=await n.evaluate(e=>({clip:getComputedStyle(e).backgroundClip,color:getComputedStyle(e).color,font:getComputedStyle(e).fontFamily,background:getComputedStyle(e).backgroundImage}));
   assert.equal(paint.clip,'text');assert.equal(paint.color,'rgba(0, 0, 0, 0)');assert.ok(paint.font.includes('Douyin Number'));assert.ok(paint.background.includes('linear-gradient'));
  }
  for(const metric of await scope.locator('.ecw-scale-metric').all()){
   const s=await metric.evaluate(e=>({background:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor,radius:getComputedStyle(e).borderRadius}));
   assert.equal(s.background,'none');assert.equal(s.color,'rgba(0, 0, 0, 0)');assert.equal(s.radius,'0px');
  }
  const dividers=await scope.locator('.ecw-scale-metric+.ecw-scale-metric').evaluateAll(es=>es.map(e=>{const s=getComputedStyle(e,'::before');return{image:s.backgroundImage,width:parseFloat(s.width),height:parseFloat(s.height),content:s.content};}));
  assert.equal(dividers.length,4);
  for(const line of dividers){assert.equal(line.content,'""');assert.ok(line.image.includes('linear-gradient')&&line.image.includes('227, 214, 255')&&line.image.includes('187, 168, 249, 0'));
   assert.equal(width>760?line.width:line.height,2,'native separator thickness');assert.ok(width>760?line.height>=140:line.width>=200,'empty separator');}
  const cardHeights=await scope.locator('.is-open').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height));assert.ok(Math.max(...cardHeights)-Math.min(...cardHeights)<1,'unequal metric groups');
  assert.equal(await p.locator('.ecw-unit').count(),24);assert.equal(await p.locator('[data-esports]').count(),5);
  if(width===1440||width===390)await p.locator('.ecw-unit-23').screenshot({path:out+'/'+width+'-'+(options.javaScriptEnabled===false?'nojs':options.reducedMotion?'reduced':'metrics')+'.png'});
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('PASS: all six exact original metrics/units, 10px non-overlapping baseline groups, original numeral font/gradients, all six open/no-background units, six widths and no-JS/reduced motion, original24 units/5 demos.');
}finally{await browser.close();}
