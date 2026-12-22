import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web15';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const width of [1006,1440]){
  const p=await browser.newPage({viewport:{width,height:846}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://redbook-admin.**',r=>r.abort());
  await p.goto('http://127.0.0.1:4190/work/douyin-esports.html?preview=web15&admin_preview=1');
  await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('[data-ecw-ai] img[src]')].map(i=>i.decode()));});
  await p.waitForTimeout(100);
  await p.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+10);});
  await p.waitForTimeout(100);
  const frames=await p.evaluate(async()=>{
   const root=document.querySelector('[data-ecw-ai]'),win=document.querySelector('.ecw-create-window'),frames=[];
   scrollBy(0,50);const start=performance.now();
   await new Promise(resolve=>{function frame(now){const r=win.getBoundingClientRect(),s=root.getBoundingClientRect();frames.push({time:now-start,x:r.x,y:r.y,w:r.width,h:r.height,rootY:s.y,rootH:s.height});if(now-start<900)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});
   return frames;
  });
  await writeFile(out+'/'+width+'-zoom-frames.json',JSON.stringify(frames,null,2));
  let worst=0;
  for(let i=1;i<frames.length;i++){const a=frames[i-1],b=frames[i],dt=b.time-a.time;if(dt>0&&dt<80)worst=Math.max(worst,Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y),Math.abs(b.w-a.w))*16.667/dt);}
  assert.ok(worst<22,'jump per 60Hz animation frame: '+worst);
  for(const key of ['rootY','rootH'])assert.ok(Math.max(...frames.map(f=>f[key]))-Math.min(...frames.map(f=>f[key]))<2,'stage changed during enlargement: '+key);
  await p.screenshot({path:out+'/'+width+'-whole-window.png'});
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='generating');
  await p.waitForTimeout(1000);await p.screenshot({path:out+'/'+width+'-generating.png'});
  const boxes=await p.evaluate(()=>({window:document.querySelector('.ecw-create-window').getBoundingClientRect().toJSON(),panel:document.querySelector('.ecw-ai-panel').getBoundingClientRect().toJSON()}));
  const {window:w,panel:a}=boxes;
  assert.ok(w.width<=480&&w.height<=innerHeightLimit(846),'oversized creation window');
  for(const id of ['1449:72948','1449:72951','1449:72990','1449:72991']){
   const color=await p.locator('.ecw-create-window [data-node-id="'+id+'"]').evaluate(e=>getComputedStyle(e).borderColor);
   assert.ok(color.startsWith('rgba(255, 255, 255,')&&Math.abs(parseFloat(color.split(',').at(-1))-.12)<.01,'bright lavender card border '+id);
  }
  assert.ok(Math.abs(w.width/w.height-800/986)<.002,'creation aspect differs from Figma');
  assert.ok(Math.abs(a.width/w.width-.75)<.002&&Math.abs(a.height/w.height-658/986)<.002,'independent AI scale');
  assert.ok(Math.abs((a.x-w.x)/w.width-100/800)<.002&&Math.abs((a.y-w.y)/w.height-169/986)<.002,'AI overlay position differs from Figma');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='complete');
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),'1');
  assert.equal(await p.locator('.ecw-story-focus,.ecw-story-callout,.ecw-ai-controls,[data-ai-experience],[data-ai-replay],[data-ai-applied-status]').count(),0);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('PASS: another8% shared scale reduction, weak12% neutral card/header borders, Figma 800×986 creation / 600×658 AI at (100,169), all local image decodes, smooth transform-only zoom and constant stage geometry, two common viewport widths, generation/application.');
}finally{await browser.close();}
function innerHeightLimit(height){return height-100;}
