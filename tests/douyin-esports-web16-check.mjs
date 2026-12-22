import {chromium} from '/Users/bytedance/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const out='/Users/bytedance/Documents/ChatGPT/2026/output/esports-web16';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const [width,height,advance=0] of [[1006,846],[1440,1000],[1920,1000],[1006,846,1100]]){
  const tag=width+(advance?'-fast':''),p=await browser.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://redbook-admin.**',r=>r.abort());await p.goto('http://127.0.0.1:4190/work/douyin-esports.html?preview=web16&admin_preview=1');
  await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('[data-ecw-ai] img[src]')].map(i=>i.decode()));});await p.waitForTimeout(100);
  await p.evaluate(()=>{const b=document.querySelector('.ecw-story-ai-beat'),c=b.querySelector('.ecw-unit-4');scrollTo(0,scrollY+b.getBoundingClientRect().top-parseFloat(c.style.getPropertyValue('--ecw-ai-copy-top'))+60);});
  if(advance)await p.evaluate(n=>scrollBy(0,n),advance);
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiState==='results');
  await p.evaluate(()=>{
   const root=document.querySelector('[data-ecw-ai]');
   root.addEventListener('click',e=>{if(e.target.closest('[data-ai-submit]')&&root.dataset.aiState==='results'){
    const read=()=>({y:scrollY,copy:document.querySelector('.ecw-story-ai-beat .ecw-story-native-copy').getBoundingClientRect().top,window:document.querySelector('.ecw-create-window').getBoundingClientRect().top});
    window.beforeApply=read();requestAnimationFrame(()=>requestAnimationFrame(()=>window.afterApply=read()));
   }},{capture:true});
  });
  await p.waitForFunction(()=>document.querySelector('[data-ecw-ai]').dataset.aiAuto==='complete');await p.waitForTimeout(150);
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-pair-released'),'true');
  const jump=await p.evaluate(()=>({before:window.beforeApply,after:window.afterApply}));
  for(const k of ['y','copy','window'])assert.ok(Math.abs(jump.before[k]-jump.after[k])<1,'completion jumped '+k+'/'+width);
  const anchor=await p.evaluate(()=>scrollY),records=[];
  async function sample(){return p.evaluate(()=>{
   const c=document.querySelector('.ecw-story-ai-beat .ecw-story-native-copy').getBoundingClientRect(),w=document.querySelector('.ecw-create-window').getBoundingClientRect(),next=document.querySelector('.ecw-unit-5').getBoundingClientRect();
   return {y:scrollY,left:c.top,leftCenter:c.top+c.height/2,right:w.top,rightBottom:w.bottom,rightCenter:w.top+w.height/2,nextTop:next.top};
  });}
  const first=await sample();records.push(first);await p.screenshot({path:out+'/'+tag+'-applied.png'});
  for(const step of [40,160,320,520,700]){
   await p.evaluate(y=>scrollTo(0,y),anchor+step);await p.waitForTimeout(80);const now=await sample();records.push(now);
   assert.ok(Math.abs((now.left-first.left)+(now.y-first.y))<1,'left not normal scroll '+width+'/'+step);
   assert.ok(Math.abs((now.right-first.right)-(now.left-first.left))<1,'right lagged or dropped '+width+'/'+step);
   assert.ok(now.rightBottom<now.nextTop,'popup overlaps registration '+width+'/'+step);
   if(step===160||step===520)await p.screenshot({path:out+'/'+tag+'-scroll-'+step+'.png'});
  }
  for(const step of [160,0,-100,0]){
   await p.evaluate(y=>scrollTo(0,y),anchor+step);await p.waitForTimeout(100);const now=await sample();records.push(now);
   assert.ok(Math.abs((now.right-first.right)-(now.left-first.left))<1,'reverse misalignment '+width+'/'+step);
  }
  assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-auto'),'complete');assert.equal(await p.locator('[data-ecw-ai]').getAttribute('data-ai-applied'),'1');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  await writeFile(out+'/'+tag+'-shared-scroll.json',JSON.stringify({jump,records},null,2));await p.close();
 }
 console.log('PASS: shared normal-scroll release after application, no completion jump or right-side drop, no next-section overlap, reversible alignment/state, three desktop sizes and fast traversal.');
}finally{await browser.close();}
