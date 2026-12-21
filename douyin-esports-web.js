/* Native page scrolling, a quiet chapter bar, and preserved source geometry. */
(()=>{
 'use strict';
 const nav=document.querySelector('.ecw-nav');if(!nav)return;
 const links=[...nav.querySelectorAll('a')],chapters=links.map(a=>document.querySelector(a.hash));
 const compact=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),story=document.querySelector('.ecw-story');
 const beats=[...story.querySelectorAll('.ecw-unit')],visual=story.querySelector('.ecw-story-visual');
 let pending=false,current=0,lockedUntil=0,release;
 story.classList.add('is-enhanced');story.dataset.active='0';
 function storyLayout(){
  if(compact.matches||reduced.matches)return;
  const bar=(parseFloat(getComputedStyle(nav).top)||0)+nav.offsetHeight;
  visual.style.top=Math.max(bar+20,bar+(innerHeight-bar-visual.getBoundingClientRect().height)/2)+'px';
 }
 function storyUpdate(){
  if(compact.matches||reduced.matches||performance.now()<lockedUntil)return;
  const bar=(parseFloat(getComputedStyle(nav).top)||0)+nav.offsetHeight,rect=story.getBoundingClientRect();
  if(rect.bottom<=bar||rect.top>=innerHeight)return;
  const center=bar+(innerHeight-bar)/2,second=beats[1].getBoundingClientRect(),mid=second.top+second.height/2;
  const next=current===0?(mid<center+80?1:0):(mid>center+160?0:1);
  if(next!==current){current=next;story.dataset.active=String(next);lockedUntil=performance.now()+650;clearTimeout(release);release=setTimeout(schedule,680);}
 }
 const demoHomes=[...document.querySelectorAll('#es-page-08 > .ec-canvas [data-esports]')].map(node=>({node,home:node.parentElement,kind:node.dataset.esports}));
 function mobileLayout(){
  for(const {node,home,kind} of demoHomes){
   if(document.querySelector('.ec-demo-viewer').contains(node))continue;
   const target=compact.matches?document.querySelector(`[data-ecw-demo-home="${kind}"]`):home;
   if(target&&node.parentElement!==target){if(compact.matches)target.replaceChildren(node);else target.append(node);}
  }
  storyLayout();schedule();
 }
 compact.addEventListener('change',mobileLayout);reduced.addEventListener('change',mobileLayout);
 document.querySelector('.ec-demo-viewer').addEventListener('close',()=>requestAnimationFrame(mobileLayout));
 new ResizeObserver(storyLayout).observe(visual);mobileLayout();
 function update(){
  pending=false;
  const top=parseFloat(getComputedStyle(nav).top)||0;
  nav.classList.toggle('is-stuck',nav.getBoundingClientRect().top<=top+.5);
  let chapterIndex=0;chapters.forEach((chapter,i)=>{if(chapter.getBoundingClientRect().top<=top+nav.offsetHeight+100)chapterIndex=i;});
  links.forEach((link,i)=>{if(i===chapterIndex)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  storyUpdate();
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{storyLayout();schedule();});update();
})();
