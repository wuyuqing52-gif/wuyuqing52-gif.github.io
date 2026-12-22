import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web10';
const url='http://127.0.0.1:4190/work/douyin-esports.html?preview=web10&admin_preview=1';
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
 const values=[['24','1466:68514','20.4'],['24','1466:68517','112万'],['24','1466:68519','20万'],['24','1466:68522','4.9次'],['25','1451:77643','118'],['25','1451:77648','351'],['25','1451:77653','16'],['25','1451:77657','329.5'],['25','1451:77661','672.4'],['25','1451:77665','+132.4']];
 for(const width of [320,390,760,1024,1147,1440,1920]){
  await page.setViewportSize({width,height:1000});
  for(const number of ['23','24','25']){
   const figure=page.locator('#es-page-'+number);await figure.scrollIntoViewIfNeeded();
   await figure.locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+'/'+number);
   assert.ok(await figure.evaluate(el=>el.getBoundingClientRect().height>100),'empty '+number);
   if(width===1440||width===390)await figure.locator('..').screenshot({path:out+'/'+width+'-'+number+'.png'});
  }
  for(const [number,id,value] of values){
   const scope=number==='25'?'#es-page-25 .ecw-scale-content':width>760?'#es-page-'+number+' > .ec-canvas':'#es-page-'+number+' .ecw-mobile';
   assert.equal(await page.locator(scope+' [data-node-id="'+id+'"]').textContent(),value,'changed metric '+id);
  }
  for(const band of await page.locator('.ecw-band').all()){
   const layers=await band.evaluate(e=>{const s=getComputedStyle(e),a=getComputedStyle(e,'::before'),b=getComputedStyle(e,'::after');return {fill:s.backgroundColor,image:s.backgroundImage,top:a.backgroundImage,bottom:b.backgroundImage,height:parseFloat(a.height),total:e.getBoundingClientRect().height};});
   assert.equal(layers.fill,'rgba(0, 0, 0, 0)');assert.equal(layers.image,'none');
   assert.ok(layers.top.includes('radial-gradient')&&layers.bottom.includes('radial-gradient'));
   assert.ok(layers.top.includes('rgba(0, 0, 0, 0)')&&layers.bottom.includes('rgba(0, 0, 0, 0)'),'edge must fade to transparent');
   assert.ok(layers.height<layers.total/3,'gradient should not fill the whole chapter');
  }
  if(width>760){
   const gaps=await page.locator('#es-page-23 > .ec-canvas').evaluate(e=>[['1466:63299','1466:63300'],['1466:63301','1466:63302']].map(([copy,title])=>e.querySelector('[data-node-id="'+title+'"]').getBoundingClientRect().top-e.querySelector('[data-node-id="'+copy+'"]').getBoundingClientRect().bottom));
   assert.ok(Math.abs(gaps[0]-gaps[1])<.1,'unequal advancement explanations');
  }
 }
 await page.setViewportSize({width:1440,height:1000});
 for(const [selector,name,edge] of [['.ecw-band-discussion','discussion-entry','top'],['.ecw-band-discussion','discussion-exit','bottom'],['.ecw-band-impact','impact-entry','top']]){
  await page.evaluate(([selector,edge])=>{const r=document.querySelector(selector).getBoundingClientRect();scrollTo(0,scrollY+(edge==='top'?r.top:r.bottom)-180);},[selector,edge]);
  await page.screenshot({path:out+'/1440-'+name+'-gradient.png'});
 }
 assert.equal(await page.locator('.ecw-scale-metrics').count(),2);
 for(const options of [{javaScriptEnabled:false},{reducedMotion:'reduce'}]){
  const fallback=await load(options);await fallback.setViewportSize({width:390,height:1000});
  for(const number of ['23','24','25']){const figure=fallback.locator('#es-page-'+number);await figure.scrollIntoViewIfNeeded();assert.ok(await figure.evaluate(e=>e.getBoundingClientRect().height>100));assert.ok(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  assert.equal(await fallback.locator('#es-page-25 .ecw-scale-metrics .ecw-scale-metric').count(),6);await fallback.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: all 24 units (02–25), two edge-only gradient bands with transparent interiors, seven widths, exact original metrics, advancement copy spacing, six native scale units, no-JS/reduced motion.');
}finally{await browser.close();}
