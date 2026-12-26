/* Local German QWERTZ keyboard for typed German answers. Native input remains available. */
const GermanKeyboard=(()=>{
 const fields='input[lang="de"],input[lang="de-DE"],#fillAnswer,textarea[lang="de"]';
 const lower=['qwertzuiopü','asdfghjklöä','yxcvbnmß'];
 const key=(value,label=value,other='')=>`<button type="button" class="gk-key ${other}" data-gk="${value}" aria-label="${value===' ' ? 'გამოტოვება':value==='Backspace'?'წაშლა':value==='Shift'?'დიდი ასო':label}">${label}</button>`;
 let expanded=false,shift=false;
 function full(panel){panel.querySelector('.gk-full').innerHTML=lower.map(row=>`<div class="gk-row" style="--cols:${row.length}">${[...row].map(c=>key(shift?(c==='ß'?'ẞ':c.toUpperCase()):c)).join('')}</div>`).join('')+`<div class="gk-row gk-special">${key('Shift','⇧',shift?'gk-selected':'')}${key(' ','გამოტოვება')}${key('Backspace','⌫')}${key('.','.')}${key('!','!')}${key('?','?')}</div>`}
 function change(input,value){
   if(input.disabled||input.readOnly)return;
   let start=input.selectionStart??input.value.length,end=input.selectionEnd??start;
   if(value==='Backspace'){if(start===end&&start>0)start-=Array.from(input.value.slice(0,start)).pop()?.length||1;value=''}
   input.setRangeText(value,start,end,'end');
   input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function attach(scope=document){for(let input of scope.querySelectorAll(fields)){
   if(input.disabled||input.readOnly||input.dataset.gkAttached||!['text','search','textarea'].includes(input.type))continue;
   input.dataset.gkAttached='1';
   let panel=document.createElement('div');panel.className='gk-panel';panel.setAttribute('role','group');panel.setAttribute('aria-label','გერმანული კლავიატურა');
   panel.innerHTML=`<div class="gk-mini">${['ä','ö','ü','ß'].map(c=>key(c)).join('')}<button type="button" class="gk-toggle" aria-expanded="false">⌨ DE</button></div><div class="gk-full" hidden></div>`;
   input.insertAdjacentElement('afterend',panel);
   let toggle=panel.querySelector('.gk-toggle'),grid=panel.querySelector('.gk-full');
   function open(value){
     expanded=value;grid.hidden=!value;toggle.setAttribute('aria-expanded',String(value));toggle.textContent=value?'⌃ DE':'⌨ DE';
     if(value){shift=false;full(panel);input.blur();input.setAttribute('inputmode','none')}
     else{input.setAttribute('inputmode','text')}
   }
   if(expanded)open(true);
   // Preserve the text selection; touching on-screen keys must not bring up the Android IME.
   panel.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
   panel.addEventListener('click',e=>{
      let b=e.target.closest('button');if(!b)return;
      if(b===toggle){open(!expanded);return}
      let value=b.dataset.gk;if(value===undefined)return;
      if(value==='Shift'){shift=!shift;full(panel);return}
      change(input,value);if(shift&&value!=='Backspace'){shift=false;full(panel)}
   });
 }}
 return {attach};
})();
