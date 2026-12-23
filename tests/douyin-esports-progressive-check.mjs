import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../output/esports-progressive',import.meta.url));await mkdir(out,{recursive:true});
const base=process.env.BASE_URL||'http://127.0.0.1:4190';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const [width,options] of [[1006,{}],[390,{}],[390,{javaScriptEnabled:false}],[1440,{reducedMotion:'reduce'}]]){
  const p=await browser.newPage({viewport:{width,height:900},...options}),errors=[],requests=new Set(),modules=new Set();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.resourceType()==='image')requests.add(r.url());if(/(motion|esports-cover-animation)\.js/.test(r.url()))modules.add(r.url())});
  await p.route('https://redbook-admin.**',r=>r.abort());await p.goto(base+'/work/douyin-esports.html?admin_preview=1');
  assert.equal(await p.locator('.ecw-unit').count(),24);assert.equal(await p.locator('.ecw-nav a').count(),6);assert.equal(await p.locator('[data-esports]').count(),5);assert.equal(await p.locator('template[data-ecw-original]').count(),0);
  await p.waitForTimeout(1200);if(options.javaScriptEnabled!==false)assert.ok(requests.size<250,'too many initial image requests '+requests.size);assert.equal(modules.size,0,'offscreen modules downloaded at startup');
  if(options.javaScriptEnabled!==false){assert.equal(await p.locator('[data-ecw-clone]').count(),0);
   await p.locator('.ecw-nav a[href$="#es-impact"]').click();await p.waitForTimeout(500);assert.equal(modules.size,0,'directory jump loaded skipped demos');assert.ok(await p.locator('.ecw-scale-content').isVisible());assert.equal(await p.locator('.ecw-scale-metric').count(),3);assert.ok(await p.locator('#es-impact').evaluate(e=>e.getBoundingClientRect().top<350));await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
   await p.locator('.ecw-state-list').scrollIntoViewIfNeeded();if(!options.reducedMotion){await p.waitForFunction(()=>document.querySelectorAll('[data-ecw-clone]').length===7);const a=await p.locator('.ecw-state-list').evaluate(e=>e.scrollLeft);await p.waitForTimeout(900);const b=await p.locator('.ecw-state-list').evaluate(e=>e.scrollLeft);assert.ok(b>a+3,'carousel did not start after warming');}
   if(width>760&&!options.reducedMotion){await p.locator('#es-page-10').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.ecw-chart-waiting')?.classList.contains('ecw-chart-shown'));}
   await p.locator('#es-page-12').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelectorAll('[data-esports="rating"] [role="radio"]').length===5);const rating=p.locator('[data-esports="rating"]');await rating.getByRole('radio',{name:'4 星',exact:true}).click();await rating.locator('input').fill('按需加载后仍可操作');
   await p.setViewportSize({width:width===390?1440:390,height:900});assert.equal(await rating.locator('input').inputValue(),'按需加载后仍可操作');
   await p.locator('#es-page-22').scrollIntoViewIfNeeded();await p.locator('[data-ec-demo="duel"]').click();await p.waitForFunction(()=>document.querySelector('.ec-demo-viewer [data-esports="duel"] input'));assert.ok(await p.locator('.ec-demo-viewer').isVisible());await p.locator('[data-ec-demo-close]').click();
  }else{for(const id of ['es-page-02','es-page-15','es-page-25']){await p.locator('#'+id).scrollIntoViewIfNeeded();assert.ok(await p.locator('#'+id).evaluate(e=>e.getBoundingClientRect().height>100));}}
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS progressive '+width+'/'+JSON.stringify(options));
 }
}finally{await browser.close();}
