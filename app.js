'use strict';
const menuButton=document.querySelector('.menu-toggle');
const menu=document.querySelector('#mobile-nav');
function closeMenu(){
 menu.hidden=true;
 menuButton.setAttribute('aria-expanded','false');
 menuButton.setAttribute('aria-label','Открыть меню');
}
menuButton.addEventListener('click',()=>{
 const open=menuButton.getAttribute('aria-expanded')!=='true';
 menuButton.setAttribute('aria-expanded',String(open));
 menuButton.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
 menu.hidden=!open;
});
menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus();}
});

const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle=document.querySelector('.motion-toggle');
const storyFrames=[...document.querySelectorAll('.story-frame')];
const storySteps=[...document.querySelectorAll('.story-step')];
const storyPositions=[...document.querySelectorAll('.story-position span')];
const photoTargets=[...document.querySelectorAll('.product-photo,.company-gallery figure,.stage-mobile-photo')];
const activeAnimations=new Set();
let storyObserver;
let photoObserver;
let manualReduced=new URLSearchParams(location.search).get('motion')==='off';
try{manualReduced=manualReduced||localStorage.getItem('gaz-motion')==='reduced';}catch{}
function setStoryStage(index){
 storyFrames.forEach((frame,i)=>{frame.classList.toggle('is-active',i===index);frame.setAttribute('aria-hidden',String(i!==index));});
 storySteps.forEach((step,i)=>step.classList.toggle('is-active',i===index));
 storyPositions.forEach((position,i)=>position.classList.toggle('is-active',i===index));
}
function setupMotion(){
 const reduced=manualReduced||motionPreference.matches;
 document.documentElement.dataset.motion=reduced?'reduced':'full';
 document.body.classList.add('motion-ready');
 document.body.classList.toggle('reduced-motion',reduced);
 motionToggle.setAttribute('aria-pressed',String(reduced));
 motionToggle.textContent=reduced?'Движение уменьшено':'Уменьшить движение';
 storyObserver?.disconnect();photoObserver?.disconnect();
 activeAnimations.forEach(animation=>animation.cancel());activeAnimations.clear();
 if(reduced){storyFrames.forEach(frame=>frame.removeAttribute('aria-hidden'));return;}
 setStoryStage(0);
 storyObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting)setStoryStage(storySteps.indexOf(entry.target));});
 },{rootMargin:`-${Math.round(innerHeight*.42)}px 0px -${Math.round(innerHeight*.42)}px 0px`,threshold:0});
 storySteps.forEach(step=>storyObserver.observe(step));
 photoObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   photoObserver.unobserve(entry.target);
   const animation=entry.target.animate([
    {opacity:.65,transform:'translateY(18px)',clipPath:'inset(0 0 12% 0)'},
    {opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0% 0)'}
   ],{duration:700,easing:'cubic-bezier(.23,1,.32,1)'});
   activeAnimations.add(animation);
   animation.finished.then(()=>activeAnimations.delete(animation),()=>activeAnimations.delete(animation));
  });
 },{threshold:.15});
 photoTargets.forEach(target=>photoObserver.observe(target));
}
motionToggle.addEventListener('click',()=>{
 manualReduced=!(manualReduced||motionPreference.matches);
 if(motionPreference.matches){manualReduced=true;}
 try{localStorage.setItem('gaz-motion',manualReduced?'reduced':'full');}catch{}
 setupMotion();
});
motionPreference.addEventListener('change',setupMotion);
setupMotion();

let motionResizeTimer;
window.addEventListener('resize',()=>{clearTimeout(motionResizeTimer);motionResizeTimer=setTimeout(setupMotion,150);});
