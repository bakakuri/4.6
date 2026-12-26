/* Local timed practice, personal error practice and daily result. No new or hard vocabulary. */
const AssessmentV16=(()=>{
 const levels=['A1','A2','B1','B2','C1','C2'], durations=[2,5,10], modes=['timed','adaptive'];
 const title=m=>m==='timed'?'გამოცდა დროით':'პერსონალური სავარჯიშო';
 const labels={vocab:'ლექსიკა',grammar:'გრამატიკა',de:'გერმანულად წერა',ka:'ქართულად წერა',choice:'თარგმანის არჩევა'};
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const data=()=>{
  const d=state.assessmentV16=object(state.assessmentV16);
  if(!levels.includes(d.level))d.level=levels.includes(state.bankLevel)?state.bankLevel:'A1';
  if(!durations.includes(d.minutes))d.minutes=5;
  if(!Array.isArray(d.history))d.history=[];
  d.errors=object(d.errors);d.retries=object(d.retries);return d
 };
 const clean=x=>E.normalizeAnswer(x), validId=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(BANK.ids,id);
 const ready=id=>validId(id)&&isPracticeWord(id);
 const positive=x=>Math.max(1,Math.min(999,Number(x)||1));
 const shuffled=a=>E.seedShuffle(a,Math.floor(Math.random()*2147483647));
 function knownIds(level){
  return [...new Set(Object.keys(state.words||{}).map(canonicalId))].filter(id=>ready(id)&&(!level||BANK.ids[id]===level));
 }
 // Combine concrete prior error records; do not infer mistakes from a self-rated word.
 function mistakeTargets(level){
  const found=new Map(),add=(raw,count,at,source)=>{
   if(typeof raw!=='string')return; const id=canonicalId(raw);
   if(!validId(id)||level&&BANK.ids[id]!==level)return;
   let m=found.get(id)||{id,count:0,at:0,sources:new Set()};
   m.count+=positive(count);m.at=Math.max(m.at,Number(at)||0);m.sources.add(source);found.set(id,m)
  };
  for(const m of Object.values(object(state.mistakes)))add(m?.q?.wordId,m?.count,m?.last,'წინა ტესტი');
  for(const [id,count] of Object.entries(object(state.testCenter?.errors)))if(Number(count)>0)add(id,count,0,'სავარჯიშოები');
  for(const [id,m] of Object.entries(object(state.practicePlus?.mistakes)))add(id,m?.count,m?.at,'დამატებითი პრაქტიკა');
  for(const [id,m] of Object.entries(data().errors))add(id,m?.count,m?.at,'ინდივიდუალური პრაქტიკა');
  return [...found.values()].map(m=>({...m,sources:[...m.sources],eligible:ready(m.id)})).sort((a,b)=>{
    const aRetry=Number(data().retries[a.id]?.at)||0,bRetry=Number(data().retries[b.id]?.at)||0;
    // Prioritize frequent, recent, not-yet-revisited errors; retain source records.
    const rank=(x,r)=>Math.min(100,x.count*5)+(r>=x.at&&r>0?0:30);
    return rank(b,bRetry)-rank(a,aRetry)||b.at-a.at||a.id.localeCompare(b.id)
  })
 }
 function tasksFor(mode,level,rows,mistakes=mistakeTargets(level)){
  const pool=rows.filter(w=>ready(w.id)&&BANK.ids[w.id]===level&&clean(w.de)&&clean(w.ka));
  const map=new Map(pool.map(w=>[w.id,w]));
  const targets=mode==='adaptive'?mistakes.filter(m=>m.eligible&&map.has(m.id)).map(m=>map.get(m.id)):shuffled(pool);
  const targetMap=new Map(mistakes.map(x=>[x.id,x]));
  return targets.slice(0,10).map((w,i)=>{
   const previous=Number(data().retries[w.id]?.times)||0;
   let variant=(i+previous)%3;
   // For identical primary Georgian glosses, avoid claiming a single German translation is the only correct one.
   const colliding=pool.filter(x=>x.id!==w.id&&clean(x.ka)===clean(w.ka)&&clean(x.de)!==clean(w.de));
   const homographs=pool.filter(x=>x.id!==w.id&&clean(x.de)===clean(w.de)&&clean(x.ka)!==clean(w.ka));
   const previousKind=data().errors[w.id]?.kind;
   if(mode==='adaptive'&&['de','choice','ka'].includes(previousKind))variant=['de','choice','ka'].indexOf(previousKind);
   if(homographs.length)variant=0;else if(variant===0&&colliding.length)variant=2;
   let base={wordId:w.id,de:w.de,ka:w.ka,why:w.de+' — '+w.ka,source:targetMap.get(w.id)?.sources||[],optionIds:[]};
   if(variant===0)return {...base,kind:'de',prompt:w.ka,answer:w.de,alternatives:[...new Set(colliding.map(x=>x.de))],acceptedIds:colliding.map(x=>x.id),lang:'de'};
   // Deduplicate distractors by normalized Georgian gloss and avoid source homographs.
   if(variant===1){
    const choices=shuffled(pool.filter(x=>x.id!==w.id&&clean(x.de)!==clean(w.de)&&clean(x.ka)!==clean(w.ka)));
    const synonyms=new Set([clean(w.ka),...(Array.isArray(w.alternatives)?w.alternatives.map(clean):[])]);
    const used=new Set(synonyms);
    const wrong=[];for(const x of choices){const k=clean(x.ka);if(used.has(k))continue;used.add(k);wrong.push(x);if(wrong.length===3)break}
    if(wrong.length>=2){const opts=shuffled([w,...wrong]);return {...base,kind:'choice',prompt:w.de,answer:w.ka,options:opts.map(x=>x.ka),optionIds:opts.map(x=>x.id)}}
   }
   return {...base,kind:'ka',prompt:w.de,answer:w.ka,alternatives:Array.isArray(w.alternatives)?w.alternatives.filter(x=>typeof x==='string'):[],lang:'ka'}
  })
 }
 function isRight(q,value){return typeof value==='string'&&Boolean(clean(value))&&(q.kind==='choice'?q.answer===value:[q.answer,...(q.alternatives||[])].some(a=>E.textAnswerCorrect(value,a)))}
 function questionReady(q){return Boolean(q)&&ready(q.wordId)&&(!q.optionIds||Array.isArray(q.optionIds)&&q.optionIds.every(ready))&&(!q.acceptedIds||Array.isArray(q.acceptedIds)&&q.acceptedIds.every(ready))}
 function session(){
  const s=data().session;
  return s&&modes.includes(s.mode)&&levels.includes(s.level)&&Array.isArray(s.tasks)&&s.tasks.length>0&&s.tasks.length<=10&&s.tasks.every(q=>q&&validId(q.wordId)&&['de','ka','choice'].includes(q.kind)&&typeof q.prompt==='string'&&typeof q.answer==='string'&&(q.kind!=='choice'||Array.isArray(q.options)&&q.options.includes(q.answer)&&q.options.every(x=>typeof x==='string')&&Array.isArray(q.optionIds)&&q.options.length===q.optionIds.length))&&Array.isArray(s.answers)&&Number.isInteger(s.index)&&s.index>=0&&s.index<=s.tasks.length&&s.index===s.answers.length&&(s.mode!=='timed'||Number.isFinite(s.deadline)&&Number.isFinite(s.startedAt)&&s.deadline>s.startedAt)?s:null
 }
 function remaining(s,now=Date.now()){return Math.max(0,Math.ceil((s.deadline-now)/1000))}
 function clockText(sec){return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
 function totals(s){
  const all=s.tasks.map((q,i)=>({q,a:s.answers[i]}));
  const included=all.filter(x=>!x.a?.skipped);
  return {total:included.length,answered:included.filter(x=>x.a&&!x.a.unanswered).length,correct:included.filter(x=>x.a?.right===true).length,skipped:all.length-included.length};
 }
 let ticker=null;function stopTicker(){if(ticker){clearInterval(ticker);ticker=null}}
 function skipInvalid(s){while(s.index<s.tasks.length&&!questionReady(s.tasks[s.index])){s.answers.push({skipped:true});s.index++;s.draft=''} }
 // Persist the absolute deadline; elapsed while the app is closed is not returned on resume.
 function finalize(s,reason,doRender=true){
  if(s.done)return;
  stopTicker();
  while(s.index<s.tasks.length){
   s.answers.push(questionReady(s.tasks[s.index])?{unanswered:true}:{skipped:true});s.index++;
  }
  const score=totals(s);
  s.done=true;s.reason=reason;s.at=Date.now();s.draft='';
  const d=data();d.history.unshift({mode:s.mode,level:s.level,at:s.at,reason,...score,percent:score.total?E.percent(score.correct,score.total):null});
  d.history=d.history.slice(0,30);save();if(doRender)render();
 }
 function expireIfDue(s,doRender=true){
  if(s&&!s.done&&s.mode==='timed'&&remaining(s)===0){finalize(s,'expired',doRender);return true}
  return false
 }
 // Context-specific errors stay attached to their real sentence, pair or grammar
 // question; the vocabulary dependencies are not automatically called mistakes.
 function contextualMistakes(level){
  const sections=[];
  if(typeof GrammarV16!=='undefined'&&typeof GrammarV16.mistakeCount==='function')sections.push({mode:'grammar',title:'გრამატიკული წესების შეცდომები',count:GrammarV16.mistakeCount(level)});
  if(typeof ReadingV16!=='undefined'&&typeof ReadingV16.mistakeCount==='function'){
   sections.push({mode:'reading',title:'წაკითხულის გაგების შეცდომები',count:ReadingV16.mistakeCount(level,'reading')});
   sections.push({mode:'dictation',title:'წინადადებების კარნახის შეცდომები',count:ReadingV16.mistakeCount(level,'dictation')});
  }
  if(typeof LexicalV16!=='undefined'&&typeof LexicalV16.mistakeCount==='function')sections.push({mode:'lexical',title:'სინონიმები და ანტონიმები',count:LexicalV16.mistakeCount(level)});
  return sections.filter(x=>Number(x.count)>0)
 }
 function contextualPanel(level){
  const rows=contextualMistakes(level);
  if(!rows.length)return '';
  return '<section class="exam-card card"><h2>კონკრეტული შეცდომების გამეორება</h2><p>ისევ იგივე წინადადებები, კავშირები ან გრამატიკული წესები, რომლებშიც შეცდომა დაფიქსირდა.</p>'+rows.map(r=>'<button class="row-btn av16-context-row" data-act="av16-context" data-mode="'+r.mode+'"><span><b>'+esc(r.title)+'</b><small>'+r.count+' შეცდომიანი დავალება</small></span><i>›</i></button>').join('')+'</section>'
 }
 function detailsRow(a,k){return '<div class="av16-detail"><span>'+esc(k)+'</span><b>'+esc(a)+'</b></div>'}
 function hub(){
  stopTicker();
  let d=data(),s=session();expireIfDue(s,false);
  if(typeof loaded!=='undefined'){
   const needed=[...new Set(knownIds().map(id=>BANK.ids[id]))].filter(l=>!loaded[l]);
   if(needed.length&&!view.av16LoadFailed){
    const stamp=view;shell(heading('გამოცდა და ინდივიდუალური პრაქტიკა','მასალა იტვირთება…')+'<div class="empty">იტვირთება…</div>','home',false);
    Promise.all(needed.map(loadLevel)).then(()=>{if(view===stamp)render()}).catch(()=>{if(view===stamp){view.av16LoadFailed=true;render()}});return
   }
  }
  let usable=knownIds(d.level).length,targets=mistakeTargets(d.level),eligible=targets.filter(x=>x.eligible).length,hard=targets.length-eligible;
  let grid=levels.map(l=>'<button class="exam-level '+(l===d.level?'active':'')+'" data-act="av16-level" data-level="'+l+'" aria-pressed="'+(l===d.level)+'"><b>'+l+'</b><small>'+knownIds(l).length+' სიტყვა</small></button>').join('');
  let history=d.history.filter(x=>x&&modes.includes(x.mode)&&levels.includes(x.level)&&Number.isFinite(x.at)).slice(0,8);
  shell(heading('გამოცდა და ინდივიდუალური პრაქტიკა','შენი ნასწავლი და საშუალო სიტყვები')+(view.av16LoadFailed?'<p class="notice">ზოგი მასალის ჩატვირთვა ვერ მოხერხდა.</p>'+act('ხელახლა ცდა','av16-load','secondary'):'')+
    (s&&!s.done?'<section class="exam-resume card"><h3>'+esc(title(s.mode))+'</h3><p class="sub">'+s.level+' · '+s.index+' / '+s.tasks.length+' · '+(s.mode==='timed'?'დარჩა '+clockText(remaining(s)):'შენახული სესია')+'</p>'+act('გაგრძელება','av16-resume','primary')+'</section>':s?.done?'<section class="exam-resume card"><h3>ბოლო დასრულებული სესია</h3>'+act('შედეგის ნახვა','av16-resume','secondary')+'</section>':'')+
    '<div class="exam-level-grid">'+grid+'</div><section class="exam-card card"><div class="exam-card-title">'+png('test','exam-emblem')+'<div><h2>გამოცდა დროით</h2><p class="sub">'+d.level+' · '+Math.min(10,usable)+' ხელმისაწვდომი კითხვა</p></div></div><p>აირჩიე დრო და უპასუხე კითხვებს. დრო სხვაგან გადასვლის ან აპის დახურვის შემდეგაც გრძელდება. პასუხების ახსნა ჩანს მხოლოდ დასრულებისას.</p><div class="av16-duration">'+durations.map(n=>'<button class="'+(n===d.minutes?'chosen':'')+'" data-act="av16-duration" data-min="'+n+'" aria-pressed="'+(n===d.minutes)+'">'+n+' წთ</button>').join('')+'</div>'+act('გამოცდის დაწყება','av16-start','primary','data-mode="timed" '+(usable?'':'disabled'))+'<p class="sub">საკუთარი პრაქტიკის შეფასებაა, არა ოფიციალური CEFR გამოცდა.</p></section>'+
    '<section class="exam-card card"><div class="exam-card-title">'+png('mistake','exam-emblem')+'<div><h2>პერსონალური პრაქტიკა</h2><p class="sub">'+eligible+' სიტყვა წინა შეცდომებიდან</p></div></div><p>რეალურ, შენს მიერ დაფიქსირებულ შეცდომებს ვანიჭებთ უპირატესობას. ახალი/რთული სიტყვები არ ჩნდება.</p>'+(hard?'<p class="notice">'+hard+' შეცდომიანი სიტყვა ჯერ არ არის ხელმისაწვდომი: გადაიტანე საზეპიროდან საშუალო ან მარტივ კატეგორიაში.</p>':'')+(eligible?'':'<p class="notice">ჯერ არ გაქვს შესაფერისი შეცდომები. გაიარე სავარჯიშოები ან გაიმეორე საზეპირო სიტყვები.</p>')+act('პერსონალური პრაქტიკის დაწყება','av16-start','primary','data-mode="adaptive" '+(eligible?'':'disabled'))+(hard?act('გამეორება','nav','secondary spaced','data-page="review"'):'')+'</section>'+
    contextualPanel(d.level)+(history.length?'<section class="section"><h2>ბოლო შედეგები</h2><div class="exam-history card">'+history.map(x=>'<div class="exam-history-row"><div><b>'+esc(title(x.mode))+'</b><small>'+esc(x.level)+' · '+new Date(x.at).toLocaleDateString('ka-GE')+' · '+(x.reason==='expired'?'დრო ამოიწურა':'დასრულებულია')+'</small></div><strong>'+(Number.isFinite(x.percent)?x.percent+'%':'—')+'</strong></div>').join('')+'</div></section>':''),'home',false)
 }
 async function start(mode){
  if(!modes.includes(mode))return;
  let d=data(),s=session();expireIfDue(s,false);
  if(s&&!s.done&&!confirm('დაწყებული სესია ჩანაცვლდეს ახალი სესიით?'))return;
  let stamp=view,l=d.level;
  try{
   const rows=await loadLevel(l);
   if(view!==stamp)return;
   const tasks=tasksFor(mode,l,rows);if(!tasks.length){hub();return}
   const now=Date.now();
   d.session={mode,level:l,tasks,index:0,answers:[],draft:'',startedAt:now,deadline:mode==='timed'?now+d.minutes*60000:null,done:false};
   save();setPage('assessment-v16-run')
  }catch{if(view===stamp)alert('მასალის ჩატვირთვა ვერ მოხერხდა. სცადე თავიდან.')}
 }
 function answer(value){
  const s=session();if(!s||s.done||expireIfDue(s))return;
  const q=s.tasks[s.index];
  if(!q||!questionReady(q)){render();return}
  if(typeof value!=='string'||!clean(value)||q.kind==='choice'&&!q.options.includes(value))return;
  const right=isRight(q,value),d=data();if(typeof observePractice==='function'&&(!right||q.kind!=='de'||E.textAnswerCorrect(value,q.answer)))observePractice(q.wordId,right,q.kind==='de'?'production':'recognition',s,'assessment:'+s.index);
  s.answers.push({chosen:value,right});s.index++;s.draft='';
  state.practice=(Number(state.practice)||0)+1;
  if(!right){const old=d.errors[q.wordId]||{};d.errors[q.wordId]={count:(Number(old.count)||0)+1,at:Date.now(),kind:q.kind}}
  else if(s.mode==='adaptive'&&d.errors[q.wordId]?.kind===q.kind)delete d.errors[q.wordId];
  if(s.mode==='adaptive'){const r=d.retries[q.wordId]||{};d.retries[q.wordId]={at:Date.now(),times:(Number(r.times)||0)+1,right}}
  if(typeof growthEvent==='function')growthEvent('answer',{id:(s.mode==='timed'?'exam-timed:':'tc:mistakes:')+q.wordId+':'+q.kind,correct:right});
  if(s.index>=s.tasks.length)finalize(s,'completed');else{save();render()}
 }
 function run(){
  stopTicker();
  let s=session();if(!s)return setPage('assessment-v16');
  if(expireIfDue(s,false)||s.done)return result(s);
  let i=s.index;skipInvalid(s);if(s.index!==i)save();
  if(s.index>=s.tasks.length){finalize(s,'completed',false);return result(s)}
  const q=s.tasks[s.index],t=s.mode==='timed';
  const timer=t?'<div class="av16-time" id="av16-timer" role="timer" aria-live="off"><small>დარჩენილი დრო</small><strong>'+clockText(remaining(s))+'</strong></div>':'';
  let body=heading(title(s.mode),s.level+' · კითხვა '+(s.index+1)+' / '+s.tasks.length)+timer+bar(E.percent(s.index,s.tasks.length))+
   '<section class="exam-question card"><span class="exam-badge">'+esc(labels[q.kind])+'</span><h2>'+esc(q.prompt)+'</h2>'+
   (q.kind==='choice'?q.options.map((x,j)=>act(esc(x),'av16-answer','exam-option','data-i="'+j+'"')).join(''):'<form id="av16-form"><label for="av16-input">'+(q.kind==='de'?'პასუხი გერმანულად':'პასუხი ქართულად')+'</label><input id="av16-input" class="search" lang="'+q.lang+'" value="'+esc(s.draft||'')+'" type="text" required autocapitalize="off" spellcheck="false" maxlength="240" autocomplete="off" placeholder="ჩაწერე პასუხი…"><button class="primary spaced" type="submit">შემდეგი →</button></form>')+'</section>'+
   '<p class="notice">პასუხები და ახსნა გამოჩნდება დასრულებისას. '+(t?'დრო არ ჩერდება გვერდის დატოვებით.':'პროგრესი ავტომატურად ინახება.')+'</p>'+
   act('სესიის დასრულება','av16-stop','secondary')+'<div class="spaced">'+act('დაბრუნება პრაქტიკაში','nav','secondary','data-page="assessment-v16"')+'</div>';
  shell(body,'home',false);
  let f=document.querySelector('#av16-form');if(f){const inp=f.querySelector('input');inp.addEventListener('input',()=>{s.draft=inp.value;save()});f.addEventListener('submit',e=>{e.preventDefault();answer(inp.value)})}
  if(t){
   ticker=setInterval(()=>{
    if(view.page!=='assessment-v16-run'||session()!==s||s.done){stopTicker();return}
    if(expireIfDue(s))return;
    const timer=document.getElementById('av16-timer');if(timer){timer.querySelector('strong').textContent=clockText(remaining(s));timer.classList.toggle('urgent',remaining(s)<=30)}
   },250);
  }
 }
 function result(s){
  const n=totals(s),p=n.total?E.percent(n.correct,n.total):null;
  shell(heading('სესიის შედეგი',title(s.mode)+' · '+s.level)+
   '<section class="result exam-result">'+png('progress','result-png')+'<h2>'+(s.reason==='expired'?'დრო ამოიწურა':'სესია დასრულდა')+'</h2><div class="exam-score">'+(p===null?'—':p+'%')+'</div><p>'+n.correct+' / '+n.total+' სწორი პასუხი</p></section>'+
   '<section class="card av16-results">'+detailsRow(n.answered,'პასუხგაცემული')+detailsRow(n.total-n.answered,'უპასუხო')+(n.skipped?detailsRow(n.skipped,'გამოტოვებული (სიტყვა აღარ არის ხელმისაწვდომი)'):'')+'</section><section class="section"><h2>პასუხები და ახსნა</h2>'+
   s.tasks.map((q,i)=>{const a=s.answers[i];if(a?.skipped)return '';return '<div class="exam-review card"><span class="exam-mark '+(a?.right?'good':'wrong')+'">'+(a?.right?'✓':'!')+'</span><div><b>'+esc(q.prompt)+'</b><p class="sub">შენი პასუხი: '+esc(a?.unanswered?'უპასუხო':a?.chosen||'')+'</p><p><strong>სწორი: '+esc(q.answer)+'</strong></p><p class="sub">'+esc(q.why)+'</p></div></div>'}).join('')+
   '</section>'+act('პრაქტიკაში დაბრუნება','nav','primary','data-page="assessment-v16"'),'home',false)
 }
 // Daily summary uses submitted answers only. Empty/unfinished quizzes never receive a fabricated score.
 function dailySummary(s){
  const qs=s?.quiz?.questions||[],answers=s?.quiz?.answers||[];
  const items=qs.map((q,i)=>{
   const a=answers[i],submitted=typeof a?.right==='boolean';
   const expected=q.type==='fill'?q.answerText:q.options?.[q.answer];
   const chosen=submitted?(q.type==='fill'?a.chosen:q.options?.[a.chosen]):null;
   return {id:q.id,kind:q.wordId?'vocab':'grammar',prompt:q.q,expected,chosen,right:submitted?a.right:null,explanation:q.explain||'',hint:q.hint||''}
  }).filter(x=>x.right!==null);
  const breakdown=['vocab','grammar'].map(kind=>{
   const a=items.filter(x=>x.kind===kind);return {kind,total:a.length,correct:a.filter(x=>x.right).length}
  });
  const correct=items.filter(x=>x.right).length;
  return {number:s.number,level:s.level,date:s.date,total:items.length,correct,percent:items.length?E.percent(correct,items.length):null,planned:qs.length,items,breakdown}
 }
 function dailyPanel(r){
  if(!r)return '';
  return '<section class="lesson-card av16-results"><h2>ბოლო დღის ცოდნის შეფასება</h2><p>'+esc(r.level)+' · დღე '+esc(r.number)+' · '+(Number.isFinite(r.percent)?r.percent+'% სწორი':'შეფასება არ ჩატარებულა')+'</p>'+act('დეტალური შედეგი','nav','secondary','data-page="daily-assessment"')+'</section>'
 }
 function daily(){
  const r=data().dailyResult;
  if(!r)return setPage('daily');
  shell(heading('დღის ცოდნის შეფასება',esc(r.level)+' · დღე '+esc(r.number))+
   '<section class="result exam-result">'+png('progress','result-png')+'<div class="exam-score">'+(Number.isFinite(r.percent)?r.percent+'%':'—')+'</div><h2>'+(r.total?r.correct+' / '+r.total+' სწორი პასუხი':'შეფასება არ ჩატარებულა')+'</h2><p>გაკვეთილი დასრულებულია. '+(r.total?'შედეგი ეფუძნება რეალურად გაცემულ პასუხებს.':'ჯერ არ ყოფილა შესაფერისი კითხვები.')+'</p></section>'+
   '<section class="card av16-results"><h3>ცოდნის მიმართულებები</h3>'+(r.breakdown||[]).map(b=>detailsRow(b.total?b.correct+' / '+b.total+' ('+E.percent(b.correct,b.total)+'%)':'არ შეფასებულა',labels[b.kind]||b.kind)).join('')+'</section>'+
   '<section class="section"><h2>რა გავიმეორო?</h2>'+(r.items||[]).filter(a=>!a.right).map(a=>'<div class="exam-review card"><span class="exam-mark wrong">!</span><div><b>'+esc(a.prompt)+'</b>'+(a.hint?'<p class="sub">'+esc(a.hint)+'</p>':'')+'<p>შენი პასუხი: '+esc(a.chosen||'')+'</p><p><strong>სწორი: '+esc(a.expected||a.explanation)+'</strong></p><p class="sub">'+esc(a.explanation)+'</p></div></div>').join('')+
   (r.total&&r.correct===r.total?'<p class="notice">ყველა პასუხი სწორია. გაიმეორე საჭირო სიტყვები ინტერვალური გეგმით.</p>':'')+'</section>'+
   act('დღიურ კურსზე დაბრუნება','back','primary')+act('პერსონალური პრაქტიკა','nav','secondary spaced','data-page="assessment-v16"'),'home',false)
 }
 function action(b){
  const a=b?.dataset?.act;if(!a?.startsWith('av16-'))return false;
  const d=data(),s=session();
  if(a==='av16-load'){view.av16LoadFailed=false;render()}
  else if(a==='av16-level'&&levels.includes(b.dataset.level)){d.level=b.dataset.level;save();render()}
  else if(a==='av16-duration'&&durations.includes(Number(b.dataset.min))){d.minutes=Number(b.dataset.min);save();render()}
  else if(a==='av16-start')start(b.dataset.mode);
  else if(a==='av16-context'){
   const mode=b.dataset.mode;
   if(mode==='grammar'&&typeof GrammarV16!=='undefined'){if(typeof GrammarV16.openRetryMistakes==='function')GrammarV16.openRetryMistakes(d.level);else GrammarV16.action({dataset:{act:'gp-v16-open',feature:'mistakes',level:d.level}})}
   else if(['reading','dictation'].includes(mode)&&typeof ReadingV16!=='undefined')ReadingV16.retryMistakes?.(d.level,mode);
   else if(mode==='lexical'&&typeof LexicalV16!=='undefined')LexicalV16.retryMistakes?.(d.level)
  }
  else if(a==='av16-resume'&&s)setPage('assessment-v16-run');
  else if(a==='av16-answer'&&s){const q=s.tasks[s.index];if(q?.kind==='choice')answer(q.options[Number(b.dataset.i)])}
  else if(a==='av16-stop'&&s&&!s.done&&!expireIfDue(s)&&confirm('სესია დასრულდეს? დარჩენილი კითხვები ჩაითვლება უპასუხოდ.'))finalize(s,'stopped');
  return true
 }
 return {hub,run,daily,action,session,data,dailySummary,dailyPanel,tasksFor,mistakeTargets,isRight,remaining,totals,finalize,expireIfDue,questionReady,answer,contextualMistakes}
})();
