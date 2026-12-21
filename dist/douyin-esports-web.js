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
 // Wrap the existing LED-band pixels on their original curved surfaces.
 // Trophy, highlights, rims and background remain the untouched source image.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),hero=document.querySelector('.ecw-unit-0');
 let visible=false,hovered=hero.matches(':hover'),focused=hero.contains(document.activeElement),ready=false,raf=0,last=0,phase=0;
 const surfaces=[];
 const images=[...hero.querySelectorAll('img')].filter(img=>img.getAttribute('src')?.endsWith('/1a2179c27e6da873.png'));
 const paused=()=>reduced.matches||!visible||hovered||focused||document.hidden;
 const sync=()=>{
  if(paused()||!ready){cancelAnimationFrame(raf);raf=0;last=0;}
  else if(!raf)raf=requestAnimationFrame(tick);
  surfaces.forEach(({canvas})=>canvas.hidden=reduced.matches);
 };
 const align=()=>surfaces.forEach(({img,canvas})=>{
  const css=getComputedStyle(img);
  canvas.dataset.active=String(img.getBoundingClientRect().width>0);
  for(const property of ['position','left','top','width','height','transform','transformOrigin','objectFit','objectPosition','filter','maskImage','maskComposite'])canvas.style[property]=css[property];
 });
 let texture,points;
 const BAND={x:438,y:344,w:634,h:174},TW=1536,TH=96;
 function build(source){
  const c=document.createElement('canvas');c.width=1500;c.height=664;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,1500,664);
  const pixels=ctx.getImageData(0,0,1500,664).data;
  const sample=(x,y)=>Math.max(0,Math.min(663,Math.round(y)))*6000+Math.max(0,Math.min(1499,Math.round(x)))*4;
  const top=a=>408-58*Math.cos(a),bottom=a=>478-44*Math.cos(a);
  function unwrap(a0,a1,lo,hi){
   const out=new Uint8ClampedArray(TW*TH*4);
   for(let u=0;u<TW;u++){
    const a=a0+(a1-a0)*u/(TW-1),x=752+314*Math.sin(a),t=lo(a),b=hi(a);
    for(let v=0;v<TH;v++){
     const src=sample(x,t+(b-t)*v/(TH-1)),dest=(v*TW+u)*4;
     out[dest]=pixels[src];out[dest+1]=pixels[src+1];out[dest+2]=pixels[src+2];out[dest+3]=255;
    }
   }
   return out;
  }
  texture=unwrap(-1.03,1.03,top,bottom);
  points=[];
  for(let x=BAND.x;x<BAND.x+BAND.w;x++){
   const relative=(x-752)/314;if(Math.abs(relative)>=1)continue;
   const a=Math.asin(relative),u=(a/Math.PI+.5)*TW;
   {
    const t=top(a),b=bottom(a);
    for(let y=Math.ceil(t);y<Math.min(b,BAND.y+BAND.h);y++){
     const alpha=Math.min(1,(y-t)/2,(b-y)/2,(314-Math.abs(x-752))/2);
     points.push({dest:((y-BAND.y)*BAND.w+x-BAND.x)*4,u,v:Math.max(0,Math.min(TH-1,Math.round((y-t)/(b-t)*(TH-1))))*TW*4,alpha:Math.round(alpha*255)});
    }
   }
  }
 }
 function paint(){
  surfaces.forEach(surface=>{
   if(surface.canvas.dataset.active!=='true')return;
   const data=surface.data.data;data.fill(0);
   for(const p of points){
    const shift=phase*TW;
    const u=((Math.floor(p.u+shift)%TW)+TW)%TW,src=p.v+u*4,t=texture;
    data[p.dest]=t[src];data[p.dest+1]=t[src+1];data[p.dest+2]=t[src+2];data[p.dest+3]=p.alpha;
   }
   surface.ctx.putImageData(surface.data,BAND.x,BAND.y);
   surface.canvas.dataset.orbitPhase=phase.toFixed(5);
  });
 }
 function tick(now){
  raf=0;if(paused())return;
  if(last&&now-last<32){raf=requestAnimationFrame(tick);return;}
  phase=(phase+(last?Math.min(now-last,80):0)/26000)%1;last=now;
  paint();raf=requestAnimationFrame(tick);
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.12}).observe(hero);
 hero.addEventListener('pointerenter',()=>{hovered=true;sync();});hero.addEventListener('pointerleave',()=>{hovered=false;sync();});
 hero.addEventListener('focusin',()=>{focused=true;sync();});hero.addEventListener('focusout',()=>{focused=false;sync();});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);addEventListener('resize',align);
 Promise.all(images.map(img=>img.decode())).then(()=>{
  build(images[0]);
  images.forEach(img=>{
   const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=664;canvas.className='ecw-orbit-canvas';canvas.setAttribute('aria-hidden','true');img.after(canvas);
   const ctx=canvas.getContext('2d');surfaces.push({img,canvas,ctx,data:ctx.createImageData(BAND.w,BAND.h)});
   new ResizeObserver(align).observe(img);
  });
  ready=true;align();paint();sync();
 }).catch(()=>{/* The complete original image remains the static fallback. */});
})();
