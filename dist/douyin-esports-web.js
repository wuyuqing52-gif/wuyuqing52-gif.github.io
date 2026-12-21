/* Native page scrolling, a quiet chapter bar, and preserved source geometry. */
(()=>{
 'use strict';
 const nav=document.querySelector('.ecw-nav');if(!nav)return;
 const links=[...nav.querySelectorAll('a')],chapters=links.map(a=>document.querySelector(a.hash));
 let pending=false;
 function update(){
  pending=false;
  const top=parseFloat(getComputedStyle(nav).top)||0;
  nav.classList.toggle('is-stuck',nav.getBoundingClientRect().top<=top+.5);
  let current=0;chapters.forEach((chapter,i)=>{if(chapter.getBoundingClientRect().top<=top+nav.offsetHeight+100)current=i;});
  links.forEach((link,i)=>{if(i===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
})();
