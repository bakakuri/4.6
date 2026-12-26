/* Local lexical study. Curated records remain separate from the original BANK IDs. */
const LexicalV16=(()=>{
 const D=window.LexicalV16Data, groups=D.groups, pairs=D.pairs;
 const byParent=new Map(groups.map(g=>[g.id,g])), bySense=new Map(), byPair=new Map(pairs.map(p=>[p.id,p]));
 groups.forEach(g=>g.senses.forEach(s=>bySense.set(s.id,{...s,parent:g.id,level:g.level})));
 const label={new:'ახალი',hard:'საზეპირო',medium:'გასამეორებელი',easy:'ნასწავლი'}, title={syn:'სინონიმები',ant:'ანტონიმები',both:'შერეული კავშირები'};
 const kinds={syn:'მსგავსი მნიშვნელობა',ant:'საპირისპირო მნიშვნელობა'};
 function applyReviewed(rows){
  rows.forEach(w=>{
   const c=D.reviewed[w.id];if(!c||w.lexicalV16Reviewed)return;
   w.sourceKaV16=w.ka;w.sourceAlternativesV16=w.alternatives;w.sourceExamplesV16=w.examples;
   w.sourceFillV16=w.fill;w.ka=c.ka;w.alternatives=c.alternatives.slice();
   w.examples=c.examples.map(e=>({...e}));w.example=w.examples[0].de;w.exampleKa=w.examples[0].ka;
   w.examplePhon='';
   if(w.fill)w.fill={...w.fill,hint:'ქართული მნიშვნელობა: '+w.ka};
   w.distractors=(w.distractors||[]).filter(s=>!([w.ka,...w.alternatives].includes(s)));
   w.lexicalV16Reviewed=true;
  });return rows
 }
 function data(){
  let d=state.lexicalV16;
  if(!d||typeof d!=='object'||Array.isArray(d))d=state.lexicalV16={};
  if(!d.grades||typeof d.grades!=='object'||Array.isArray(d.grades))d.grades={};
  if(!Array.isArray(d.history))d.history=[];
  if(!d.mistakes||typeof d.mistakes!=='object'||Array.isArray(d.mistakes))d.mistakes={};
  if(!['all',...LEVELS].includes(d.level))d.level='all';
  return d
 }
 function senseBucket(id){const b=data().grades[id]?.bucket;return ['hard','medium','easy'].includes(b)?b:'new'}
 function gradeSense(id,bucket){if(!bySense.has(id)||!['hard','medium','easy'].includes(bucket))return false;
  const grades=data().grades;grades[id]={bucket,last:Date.now(),seen:Math.max(0,Number(grades[id]?.seen)||0)+1};save();return true}
 const pairEligible=(p,eligible,level='all')=>!!p&&eligible(p.a)&&eligible(p.b)&&(level==='all'||p.levels.includes(level));
 function available(mode='both',level='all',eligible=isPracticeWord){
  return pairs.filter(p=>(mode==='both'||mode===p.kind)&&pairEligible(p,eligible,level))
 }
 function selectedGroups(level){return groups.filter(g=>level==='all'||g.level===level)}
 function lexicalLink(g){return act('ქარდები','lex16-group','secondary',`data-id="${esc(g.id)}"`)}
 function wordPanel(w){
  const g=byParent.get(w.id), related=(w.sameSpellingIds||[]).filter(id=>id!==w.id&&validId(id)&&(!byWord[id]||byWord[id].ka!==w.ka));
  if(!g&&!related.length)return '';
  return `<section class="lesson-card lex16-panel"><div class="heading"><h2>ცალკე მნიშვნელობები</h2>${png('book','lex16-icon')}</div>${g?`<p class="sub">${g.senses.length} განსხვავებული გამოყენება · დამოუკიდებელი პროგრესი</p><div class="lex16-sense-lines">${g.senses.map((s,i)=>`<button class="lex16-sense-link" data-act="lex16-sense-open" data-id="${esc(g.id)}" data-index="${i}"><span><b>${esc(s.de)}</b><small>${esc(s.ka)}</small></span><i class="lex16-status ${senseBucket(s.id)}">${label[senseBucket(s.id)]}</i></button>`).join('')}</div>${lexicalLink(g)}`:''}${related.length?`<p class="sub spaced">ამავე მართლწერის სხვა ჩანაწერები (განსხვავებული მნიშვნელობა ან მეტყველების ნაწილი):</p>${related.map(id=>{const r=byWord[id];return act(r?esc(r.pos+' · '+r.ka):'დამოუკიდებელი ჩანაწერი · '+esc(levelFor(id)||'A1'),'word-detail','secondary',`data-id="${esc(id)}"`)}).join('')}`:''}</section>`
 }
 function hub(){
  const d=data(),gs=selectedGroups(d.level), gcount=gs.reduce((n,g)=>n+g.senses.length,0);
  const completed=gs.reduce((n,g)=>n+g.senses.filter(s=>senseBucket(s.id)==='easy').length,0);
  let p=relationSession();
  shell(heading('სიტყვების მნიშვნელობები','კონტექსტი · დაკავშირებული სიტყვები')+
  `<section class="lesson-card lex16-panel"><div class="heading"><h2>მნიშვნელობები ცალ-ცალკე</h2>${png('book','lex16-icon')}</div><p class="sub">ერთ გერმანულ სიტყვას სხვადასხვა კონტექსტში შეიძლება განსხვავებული მნიშვნელობა ჰქონდეს. დამოუკიდებლად შეაფასე თითოეული.</p><div class="lex16-levels">${['all',...LEVELS].map(l=>act(l==='all'?'ყველა':l,'lex16-level',d.level===l?'chosen':'secondary',`data-level="${l}" aria-pressed="${d.level===l}"`)).join('')}</div><p class="lex16-count">${completed} / ${gcount} ნასწავლი მნიშვნელობა</p>${bar(gcount?completed/gcount*100:0)}<input type="search" class="search spaced" id="lex16-search" aria-label="მნიშვნელობის ძებნა" placeholder="მოძებნე სიტყვა ან თარგმანი"><div id="lex16-groups" class="lex16-group-list"></div></section>`+
  `<section class="lesson-card lex16-panel"><div class="heading"><h2>სინონიმები და ანტონიმები</h2>${png('test','lex16-icon')}</div><p class="sub">სავარჯიშოში მხოლოდ ორი უკვე ნასწავლი ან გასამეორებელი სიტყვა ხვდება. თითოეული კავშირი კონკრეტულ მნიშვნელობას ეხება.</p>${p&&!p.done?act('დაწყებული ტესტის გაგრძელება','lex16-resume','secondary'):''}<div class="lex16-mode-list">${['syn','ant','both'].map(m=>{const n=available(m,d.level).length;return `<button class="row-btn lex16-mode" data-act="lex16-start" data-mode="${m}" ${n?'':'disabled'}><span><b>${title[m]}</b><small>${n} ხელმისაწვდომი წყვილი</small></span><b>›</b></button>`}).join('')}</div>${mistakeCount(d.level)?act('კავშირების შეცდომების გამეორება · '+mistakeCount(d.level),'lex16-retry','secondary'):''}${!available('both',d.level).length?'<p class="notice">ჯერ ისწავლე დაკავშირებული სიტყვები. ორივე სიტყვა უნდა იყოს ნასწავლი ან საშუალო სირთულის.</p>':''}</section>`+
  `<section class="lesson-card lex16-panel"><h2>ბოლო შედეგები</h2>${d.history.length?d.history.slice(0,7).map(h=>`<div class="lex16-history"><span>${esc(title[h.mode]||'ტესტი')} · ${esc(h.level==='all'?'ყველა':h.level)}</span><b>${esc(h.correct)} / ${esc(h.total)}</b></div>`).join(''):'<p class="sub">შედეგები აქ გამოჩნდება.</p>'}</section>`,'home',false);
  function update(){const input=document.querySelector('#lex16-search'),out=document.querySelector('#lex16-groups');if(!input||!out)return;const q=input.value.trim().toLowerCase();const found=gs.filter(g=>!q||[g.base,...g.senses.flatMap(s=>[s.de,s.ka])].some(x=>x.toLowerCase().includes(q)));out.innerHTML=found.length?found.map(g=>`<button class="row-btn lex16-mode" data-act="lex16-group" data-id="${esc(g.id)}"><span><b>${esc(g.base)}</b><small>${g.level} · ${g.senses.length} მნიშვნელობა · ${g.senses.filter(s=>senseBucket(s.id)==='easy').length} ნასწავლი</small></span><b>›</b></button>`).join(''):'<p class="notice">ამ დონეზე შესატყვისი მნიშვნელობა ვერ მოიძებნა.</p>'}
  document.querySelector('#lex16-search')?.addEventListener('input',update);update()
 }
 function study(){
  const g=byParent.get(view.id);if(!g)return setPage('lexical-v16');let i=Number(view.index)||0;if(i<0||i>=g.senses.length)i=0;
  let s=g.senses[i],revealed=!!view.revealed;
  shell(heading('მნიშვნელობის ქარდი',`${g.base} · ${i+1} / ${g.senses.length}`)+bar((i+1)/g.senses.length*100)+
   `<section class="lesson-card lex16-panel"><div class="heading"><span class="pill">მნიშვნელობა ${i+1}</span><span class="lex16-status ${senseBucket(s.id)}">${label[senseBucket(s.id)]}</span></div>
   <div class="lex16-card"><button class="lex16-face" aria-label="შეეხე თარგმნის სანახავად" data-act="lex16-reveal"><small>${revealed?'ქართული მნიშვნელობა':'გერმანული · კონტექსტი'}</small><strong>${esc(revealed?s.ka:s.de)}</strong><span>${esc(revealed?s.exampleKa:s.example)}</span><small>↻ ${revealed?'გერმანული':'ქართული'}</small></button>${speak(s.example,'speech inline','♪')}</div>
   ${s.plural&&revealed?`<p class="notice">მრავლობითი: ${esc(s.plural)}</p>`:''}
   <div class="lex16-grade">${[['hard','რთული'],['medium','საშუალო'],['easy','მარტივი']].map(([b,t])=>act(t,'lex16-grade','secondary',`data-bucket="${b}" ${revealed?'':'disabled'}`)).join('')}</div>
   <p class="sub">ამ შეფასებას ცალკე მნიშვნელობის პროგრესი აქვს; ძირითადი სიტყვის სტატუსი უცვლელია.</p></section>
   <div class="lex16-grade">${act('‹ წინა','lex16-step','secondary',`data-step="-1" ${i===0?'disabled':''}`)}${act('შემდეგი ›','lex16-step','secondary',`data-step="1" ${i===g.senses.length-1?'disabled':''}`)}</div>${act('სიის ნახვა','lex16-hub','primary')}`,'vocab',false)
 }
 function relationSession(){
  const s=data().session;
  if(!s||!Array.isArray(s.tasks)||s.tasks.length>10||!s.tasks.every(id=>byPair.has(id))||!Array.isArray(s.answers)||!s.answers.every(x=>x&&['syn','ant'].includes(x.chosen)&&byPair.has(x.id)&&typeof x.right==='boolean')||!Number.isInteger(s.index)||s.index!==s.answers.length||s.index>s.tasks.length||!['syn','ant','both'].includes(s.mode)||!['all',...LEVELS].includes(s.level))return null;
  return s
 }
 function endSession(s){
  if(s.done)return;
  s.done=true;const correct=s.answers.filter(x=>x.right).length;
  if(s.answers.length){data().history.unshift({mode:s.mode,level:s.level,correct,total:s.answers.length,at:Date.now()});data().history=data().history.slice(0,30)}save()
 }
 function mistakePairs(level='all'){return available('both',level).filter(p=>data().mistakes[p.id]?.count>0)}
 function mistakeCount(level='all'){return mistakePairs(level).length}
 function retryMistakes(level='all'){const tasks=mistakePairs(level).sort((a,b)=>(data().mistakes[b.id]?.count||0)-(data().mistakes[a.id]?.count||0)).slice(0,10).map(p=>p.id);if(!tasks.length)return false;const d=data(),old=relationSession();if(old&&!old.done&&!confirm('დაწყებული ტესტი ჩანაცვლდეს შეცდომების გამეორებით?'))return false;d.session={mode:'both',level,tasks,index:0,answers:[],done:false};save();setPage('lexical-v16-run',{mode:'relation'});return true}
 function start(mode){
  if(!['syn','ant','both'].includes(mode))return;
  let d=data(),old=relationSession();if(old&&!old.done&&!confirm('დაწყებული ტესტი ჩანაცვლდეს ახალით?'))return;
  const q=available(mode,d.level);if(!q.length)return;
  // Across all modes, both words must already be eligible; relation type is never the question answer cue.
  const tasks=E.seedShuffle(q,Date.now()).slice(0,10).map(p=>p.id);d.session={mode,level:d.level,tasks,index:0,answers:[],done:false};save();setPage('lexical-v16-run',{mode:'relation'})
 }
 function relationRun(){
  let s=relationSession();if(!s)return setPage('lexical-v16');
  // Drop only unattempted pairs if a user marked either word hard elsewhere.
  if(!s.done){const eligible=s.tasks.slice(s.index).filter(id=>pairEligible(byPair.get(id),isPracticeWord,s.level));if(eligible.length!==s.tasks.length-s.index){s.tasks=s.tasks.slice(0,s.index).concat(eligible);save()}}
  if(s.index>=s.tasks.length||s.done){endSession(s);const n=s.answers.length,c=s.answers.filter(x=>x.right).length;
   shell(heading('ტესტის შედეგი','სიტყვების კავშირები')+`<section class="result">${png('progress','result-png')}<div class="score">${E.percent(c,n)}%</div><h2>${c} / ${n} სწორი</h2><p>${n?'პასუხები შენახულია.':'ტესტისთვის შესატყვისი სიტყვები აღარ არის ხელმისაწვდომი.'}</p></section>${s.answers.map(a=>{let p=byPair.get(a.id);return `<section class="lesson-card lex16-panel"><b>${a.right?'✓':'✕'} ${esc(p.ade)} · ${esc(p.bde)}</b><p>${kinds[p.kind]} · ${esc(p.context)}</p></section>`}).join('')}${act('დასრულება','lex16-hub','primary')}`,'home',false);return
  }
  const p=byPair.get(s.tasks[s.index]);
  // Mixed mode classifies the pair. Single-kind mode recalls the partner word.
  // The target cue is in Georgian and identifies the particular context. Accept every
  // curated partner of the prompt with the same relation and meaning, not unknown words.
  const reverse=s.index%2===1, ask=reverse?p.bde:p.ade, hint=reverse?p.aka:p.bka;
  const prompt=s.mode==='both'?'რა კავშირი აქვთ სიტყვებს?':(p.kind==='syn'?'ჩაწერე ნასწავლი სინონიმი':'ჩაწერე ნასწავლი ანტონიმი');
  shell(heading('სიტყვების კავშირები',`კითხვა ${s.index+1} / ${s.tasks.length}`)+bar(s.index/s.tasks.length*100)+
   `<section class="lesson-card lex16-panel"><h2>${esc(prompt)}</h2>${s.mode==='both'?`<div class="lex16-pair">${[p.ade,p.bde].map(de=>`<div><b>${esc(de)}</b>${speak(de,'speech inline','♪')}</div>`).join('<span>↔</span>')}</div><p class="sub">კონტექსტი: ${esc(p.context)}</p>${['syn','ant'].map(k=>act(kinds[k],'lex16-answer','secondary',`data-choice="${k}"`)).join('')}`:`<div class="lex16-pair"><div><b>${esc(ask)}</b>${speak(ask,'speech inline','♪')}</div></div><p class="notice">მოსალოდნელი მნიშვნელობა: ${esc(hint)}</p><p class="sub">ჩაწერე შესაბამისი სიტყვა ნასწავლი წყვილიდან.</p><form id="lex16-form"><input type="text" class="search" lang="de" id="lex16-input" autocomplete="off" spellcheck="false" aria-label="ჩაწერე გერმანული სიტყვა" placeholder="გერმანული სიტყვა" required><button type="submit" class="primary spaced">შემოწმება</button></form>`}</section>`,'home',false);
   document.querySelector('#lex16-form')?.addEventListener('submit',e=>{e.preventDefault();answer(document.querySelector('#lex16-input').value)})
 }
 function answer(choice){
  const s=relationSession();if(!s||s.done||s.index>=s.tasks.length)return;const p=byPair.get(s.tasks[s.index]);if(!pairEligible(p,isPracticeWord,s.level))return relationRun();
  let selected=choice,right=false,expectedWord='';
  if(s.mode!=='both'){
   if(typeof choice!=='string'||!E.normalizeAnswer(choice))return;
   const reverse=s.index%2===1,askId=reverse?p.b:p.a,targetId=reverse?p.a:p.b;
   expectedWord=reverse?p.ade:p.bde;
   const expectedKa=reverse?p.aka:p.bka;
   const accepted=[expectedWord];
   // Additional curated relations are eligible only if the alternate target carries the
   // same Georgian cue and both words are studied, avoiding different senses.
   available(p.kind,'all').forEach(t=>{
    if(t.a===askId&&E.normalizeAnswer(t.bka)===E.normalizeAnswer(expectedKa))accepted.push(t.bde);
    if(t.b===askId&&E.normalizeAnswer(t.aka)===E.normalizeAnswer(expectedKa))accepted.push(t.ade);
   });
   right=accepted.some(w=>E.textAnswerCorrect(choice,w));
   selected=right?p.kind:(p.kind==='syn'?'ant':'syn')
  }else{if(!['syn','ant'].includes(choice))return;right=selected===p.kind}
  s.answers.push({id:p.id,chosen:selected,right,...(s.mode==='both'?{}:{written:String(choice).slice(0,200),expected:expectedWord})});s.index++;
  if(right)delete data().mistakes[p.id];else data().mistakes[p.id]={id:p.id,count:Math.max(0,Number(data().mistakes[p.id]?.count)||0)+1,last:Date.now(),mode:s.mode};
  if(typeof growthEvent==='function')growthEvent('answer',{id:'lex16:'+p.id,correct:right,mode:'lexical'});save();
  // Show explicit feedback immediately, next action advances after feedback.
  shell(heading('პასუხის შემოწმება',`${s.index} / ${s.tasks.length}`)+bar(s.index/s.tasks.length*100)+
   `<section class="lesson-card lex16-panel"><div class="feedback ${right?'':'bad'}"><b>${right?'სწორია! ✓':s.mode==='both'?'არასწორია':'ამ წყვილში სხვა სიტყვა იყო მოსალოდნელი'}</b><p>${s.mode==='both'?kinds[p.kind]:esc(expectedWord)}</p></div><div class="lex16-history"><span><b>${esc(p.ade)}</b><small>${esc(p.aka)}</small></span>${speak(p.ade,'speech inline','♪')}</div><div class="lex16-history"><span><b>${esc(p.bde)}</b><small>${esc(p.bka)}</small></span>${speak(p.bde,'speech inline','♪')}</div><p>${esc(p.context)}</p>${act(s.index===s.tasks.length?'შედეგის ნახვა':'შემდეგი კითხვა','lex16-next','primary')}</section>`,'home',false)
 }
 function run(){if(view.mode==='sense')return study();return relationRun()}
 function action(b){const a=b.dataset.act;if(!a?.startsWith('lex16-'))return false;
  const id=b.dataset.id;
  switch(a){
   case 'lex16-level':if(['all',...LEVELS].includes(b.dataset.level)){data().level=b.dataset.level;save();hub()}break;
   case 'lex16-group':case 'lex16-sense-open':if(byParent.has(id))setPage('lexical-v16-run',{mode:'sense',id,index:Number(b.dataset.index)||0});break;
   case 'lex16-reveal':view.revealed=!view.revealed;study();break;
   case 'lex16-step':{const g=byParent.get(view.id),next=(Number(view.index)||0)+Number(b.dataset.step);if(g&&next>=0&&next<g.senses.length){view.index=next;view.revealed=false;study()}break}
   case 'lex16-grade':{const g=byParent.get(view.id),i=Number(view.index)||0;if(view.revealed&&g&&g.senses[i]&&gradeSense(g.senses[i].id,b.dataset.bucket)){if(i===g.senses.length-1)setPage('lexical-v16');else{view.index=i+1;view.revealed=false;study()}}break}
   case 'lex16-hub':setPage('lexical-v16');break;
   case 'lex16-start':start(b.dataset.mode);break;
   case 'lex16-retry':retryMistakes(data().level);break;
   case 'lex16-resume':setPage('lexical-v16-run',{mode:'relation'});break;
   case 'lex16-answer':answer(b.dataset.choice);break;
   case 'lex16-next':relationRun();break;
  }return true
 }
 return {hub,run,action,wordPanel,applyReviewed,available,pairEligible,groups,pairs,bySense,mistakeCount,retryMistakes,displayExampleCount:D.displayExampleCount}
})();
window.LexicalV16=LexicalV16;
