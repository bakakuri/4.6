'use strict';
// Each visual action has immediate press feedback; route and result animations
// affect the changed content only. No timer delays dispatch, grading or save.
window.ColorStoryMotion=(()=>{
 let pending='',stamp=0;
 const classify=a=>{
  if(/answer|check|submit|choice|match|memory|score|verify/.test(a))return 'answer';
  if(/next|finish|resume|start|continue|grade|step|retry|replace/.test(a))return 'next';
  if(/filter|category|level|search|sort|more|tab|week/.test(a))return 'filter';
  if(/open|toggle|show|expand|read/.test(a))return 'open';
  return 'open';
 };
 function enabled(){return !window.matchMedia('(prefers-reduced-motion: reduce)').matches}
 function tap(b){if(!b||b.disabled||!enabled())return;try{
  if(typeof b.animate==='function'){b.animate([{transform:'scale(1)'},{transform:'scale(.966)',offset:.38},{transform:'scale(1)'}],{duration:245,easing:'cubic-bezier(.2,.8,.25,1)'});}
  else {b.classList.add('cs-tapped');setTimeout(()=>b.classList.remove('cs-tapped'),280)}
 }catch{}}
 function note(a){pending=classify(String(a||''));stamp=Date.now()}
 document.addEventListener('click',e=>{const b=e.target.closest('button,[role="button"],summary');if(!b||b.disabled)return;note(b.dataset.act||'open');tap(b);},{capture:true,passive:true});
 document.addEventListener('submit',()=>note('submit'),true);
 function decorate(node,routeChange){if(!enabled()){pending='';return}if(!routeChange&&pending&&Date.now()-stamp<800){node.classList.add('cs-motion-'+pending)}pending=''}
 return {decorate};
})();
