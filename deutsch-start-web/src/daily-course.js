/* Sequential, resumable A1–C2 day plan. Lexical tests use eligible medium/easy words only. */
function dailyData(){
  if(!state.daily || typeof state.daily!=='object' || Array.isArray(state.daily))state.daily={level:'A1',history:[],session:null,weekly:null};
  const d=state.daily;if(!LEVELS.includes(d.level))d.level='A1';
  if(!Array.isArray(d.history))d.history=[];
  return d;
}
function dailyGoal(){return 10}
function dailyLearned(id){return isPracticeWord(id)}
function dailyDueIds(limit=10){
  const mistake={};for(const m of Object.values(state.mistakes||{})){const id=m?.q?.wordId;if(id)mistake[canonicalId(id)]=(mistake[canonicalId(id)]||0)+Number(m.count||1)}
  const due=[...new Set(E.bucketIds(state,'due').map(canonicalId))].filter(id=>levelFor(id)&&state.words[id]);
  const rank=id=>(typeof E.srsRank==='function'?E.srsRank(state.words[id]):E.bucket(state.words[id])==='hard'?100:0)+Math.min(8,(mistake[id]||0)*1.5);
  return due.sort((a,b)=>rank(b)-rank(a)||(state.words[a].due||0)-(state.words[b].due||0)).slice(0,limit);
}
function dailyTopic(level,kind,ordinal){
  let rows=(kind==='grammar'?(window.GRAMMAR_PLUS&&window.GRAMMAR_PLUS.length?window.GRAMMAR_PLUS:EXTRA_G):[]).filter(x=>x.level===level);
  if(level==='A1')rows=[...lessons,...rows];
  return rows.length?rows[(ordinal-1)%rows.length]:null
}
function dailyTopicById(id,kind){return (kind==='grammar'?(window.GRAMMAR_PLUS&&window.GRAMMAR_PLUS.length?window.GRAMMAR_PLUS:EXTRA_G):[]).find(x=>x.id===id)||lessons.find(x=>x.id===id)}
function dailyWeak(){
  let groups={};for(const [id,r] of Object.entries(state.words||{})){
    if(!BANK.ids[id]||E.bucket(r)==='easy')continue;
    let w=byWord[id],cat=w?.categories?.[0]||w?.pos||BANK.ids[id],key=typeof cat==='string'?cat:cat?.name||BANK.ids[id];groups[key]=(groups[key]||0)+(E.bucket(r)==='hard'?2:1)
  }
  return Object.entries(groups).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k)
}
function dailyQuestions(rows,ids,max=12){
  let learned=rows.filter(w=>dailyLearned(w.id)&&E.normalizeAnswer(w.de)&&E.normalizeAnswer(w.ka)),map=new Map(learned.map(w=>[w.id,w]));
  let targets=[...new Set(ids)].map(id=>map.get(id)).filter(Boolean).slice(0,max);
  return targets.flatMap((w,i)=>{
    const seen=new Set([E.normalizeAnswer(w.ka),...(w.alternatives||[]).map(E.normalizeAnswer)]);
    const alternatives=[];for(const x of E.seedShuffle(learned,i+71)){let k=E.normalizeAnswer(x.ka);if(x.id===w.id||E.normalizeAnswer(x.de)===E.normalizeAnswer(w.de)||seen.has(k))continue;seen.add(k);alternatives.push(x);if(alternatives.length===3)break}
    const homographs=learned.filter(x=>x.id!==w.id&&E.normalizeAnswer(x.de)===E.normalizeAnswer(w.de)&&E.normalizeAnswer(x.ka)!==E.normalizeAnswer(w.ka));
    if(!homographs.length&&i%2===0&&alternatives.length>=3){let choices=E.seedShuffle([w,...alternatives],i+89),opts=choices.map(x=>x.ka);return [{id:w.id+'-daily-translation',type:'mc',q:'„'+w.de+'“ ქართულად',options:opts,optionIds:choices.map(x=>x.id),answer:opts.indexOf(w.ka),explain:w.de+' — '+w.ka,wordId:w.id}]}
    // Avoid source-generated cloze sentences that can contain unknown or malformed words.
    // Ask for the exact standalone German entry or, for ambiguous Georgian prompts, its translation.
    let collision=learned.filter(x=>x.id!==w.id&&E.normalizeAnswer(x.ka)===E.normalizeAnswer(w.ka)&&E.normalizeAnswer(x.de)!==E.normalizeAnswer(w.de));
    if(collision.length&&!homographs.length)return [{id:w.id+'-daily-ka',type:'fill',q:'„'+w.de+'“ ქართულად',answerText:w.ka,alternatives:(w.alternatives||[]).filter(x=>typeof x==='string'),lang:'ka',explain:w.de+' — '+w.ka,wordId:w.id}];
    return [{id:w.id+'-daily-recall',type:'fill',q:'„'+w.ka+'“ გერმანულად',answerText:w.de,alternatives:collision.map(x=>x.de),acceptedIds:collision.map(x=>x.id),hint:'',lang:'de',explain:w.de+' — '+w.ka,wordId:w.id}];
  })
}
function dailyPrune(qz){
 if(!qz||!Array.isArray(qz.questions))return;
 let changed=false;
 // Prior answers remain valid. Remove only unattempted targets no longer eligible.
 for(let i=qz.questions.length-1;i>=qz.index;i--){
  const q=qz.questions[i];if(qz.answers[i]||!q.wordId)continue;
  if(!dailyLearned(q.wordId)){qz.questions.splice(i,1);changed=true;continue}
  if(Array.isArray(q.acceptedIds)&&!q.acceptedIds.every(dailyLearned)){let word=byWord[q.wordId];qz.questions[i]={...q,alternatives:(q.acceptedIds||[]).filter(dailyLearned).map(id=>byWord[id]?.de).filter(Boolean),acceptedIds:(q.acceptedIds||[]).filter(dailyLearned)};changed=true}
  if(Array.isArray(q.optionIds)&&!q.optionIds.every(dailyLearned)){
   const word=byWord[q.wordId];if(!word){qz.questions.splice(i,1);changed=true;continue}
   qz.questions[i]={id:q.id,type:'fill',q:'„'+word.de+'“ ქართულად',answerText:word.ka,alternatives:(word.alternatives||[]).filter(x=>typeof x==='string'),lang:'ka',wordId:word.id,explain:word.de+' — '+word.ka};changed=true
  }
 }
 if(changed)save()
}
function dailyLoad(levels,callback){
  const waiting=[...new Set(levels)].filter(x=>LEVELS.includes(x)&&!loaded[x]);
  if(!waiting.length){callback();return true}
  let stamp=view;
  shell(heading('დღიური კურსი','მასალა იტვირთება…')+'<div class="empty">'+png('mascot','loading-mascot')+'</div>','home',false);
  Promise.all(waiting.map(loadLevel)).then(()=>{if(view===stamp)callback()}).catch(()=>{if(view===stamp)shell(heading('დღიური კურსი','მასალის ჩატვირთვა ვერ მოხერხდა')+act('ხელახლა ცდა','daily-refresh','primary'),'home',false)});
  return false
}
function dailyStart(){
  const d=dailyData();if(d.session){dailyPage();return}
  if(!loaded[d.level])return dailyLoad([d.level],dailyStart)
  let newIds=loaded[d.level].filter(w=>!state.words[w.id]).slice(0,dailyGoal()).map(w=>w.id);
  if(!newIds.length){
    dailyPage();return
  }
  let ordinal=d.history.filter(h=>h.level===d.level).length+1,reviewIds=dailyDueIds();
  d.session={level:d.level,number:d.history.length+1,ordinal,date:typeof growthDay==='function'?growthDay():new Date().toLocaleDateString('en-CA'),stage:reviewIds.length?'review':'words',index:0,revealed:false,newIds,reviewIds,grammarId:dailyTopic(d.level,'grammar',ordinal)?.id||null,quiz:null};
  save();dailyPage()
}
function dailyStage(s,next){s.stage=next;s.index=0;s.revealed=false;save();dailyPage()}
function dailyPrepareQuiz(s){
  const ids=[...s.newIds,...s.reviewIds],rows=Object.values(loaded).flat();
  const topic=dailyTopicById(s.grammarId,'grammar');const rules=(topic?.quiz||[]).filter(q=>Array.isArray(q.options)&&Number.isInteger(q.answer)&&!q.wordId).slice(0,3).map((q,i)=>({...q,id:q.id||topic.id+'-daily-rule-'+i,type:'mc'}));
  s.quiz={questions:[...dailyQuestions(rows,ids),...rules],index:0,correct:0,answers:[],startedAt:Date.now()};
  dailyStage(s,'quiz')
}
function dailyFinish(s){
  const d=dailyData();if(d.session!==s)return;
  d.history.push({number:s.number,ordinal:s.ordinal,date:s.date,level:s.level,newIds:s.newIds,reviewIds:s.reviewIds,grammarId:s.grammarId,score:s.quiz?.questions?.length?Math.round(s.quiz.correct/s.quiz.questions.length*100):null});
  if(typeof AssessmentV16!=='undefined')AssessmentV16.data().dailyResult=AssessmentV16.dailySummary(s);
  d.session=null;if(typeof growthEvent==='function')growthEvent('daily',{id: s.level+'-day-'+s.number});save();
  if(typeof AssessmentV16!=='undefined')setPage('daily-assessment');else dailyPage()
}
function dailyWeeklyStart(){
  const d=dailyData(),end=Math.floor(d.history.length/7)*7;
  if(!end||d.weekly?.end===end&&d.weekly.done)return;
  if(d.weekly?.end===end&&!d.weekly.done)return dailyPage();
  const ids=d.history.slice(end-7,end).flatMap(h=>h.newIds);
  dailyLoad(ids.map(levelFor),()=>{
    let questions=dailyQuestions(Object.values(loaded).flat(),ids,28);
    if(!questions.length){d.weekly={end,done:true,score:null,questions:[],index:0,correct:0,answers:[]}}
    else d.weekly={end,done:false,questions,index:0,correct:0,answers:[],startedAt:Date.now()};
    save();dailyPage()
  })
}
function dailyFlashOwner(){const s=dailyData().session;return s&&['review','words'].includes(s.stage)?s:null}
function dailyFlashContext(){const s=dailyFlashOwner();if(!s)return null;const ids=s.stage==='review'?s.reviewIds:s.newIds;return {s,ids,w:byWord[ids[s.index]]}}
let dailyTransition=false;
function dailyRenderFlash(animate=false){
  const c=dailyFlashContext(),slot=document.querySelector('#daily-flash-slot');
  if(!c?.w||!slot){dailyPage();return}
  slot.innerHTML=wordCard(c.w,c.s.revealed);
  slot.querySelector('.card-face')?.setAttribute('data-act','daily-flip');
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)slot.querySelector('.burst-card')?.classList.add('rise-in');
  const label=document.querySelector('#daily-counter');if(label)label.textContent=(c.s.index+1)+' / '+c.ids.length;
  const b=document.querySelector('#daily-flash-progress .bar');if(b){const p=Math.round(c.s.index/c.ids.length*100);b.setAttribute('aria-valuenow',p);b.firstElementChild.style.width=p+'%'}
}
function dailyFlipOwner(){
  if(dailyTransition)return;const c=dailyFlashContext();if(!c)return;
  const card=document.querySelector('#daily-flash-slot .burst-card'),mark=view;
  const done=()=>{dailyTransition=false;if(view!==mark||dailyFlashOwner()!==c.s)return;c.s.revealed=!c.s.revealed;save();dailyRenderFlash(true)};
  if(!card||matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
  dailyTransition=true;card.classList.add('burst-out');const layer=document.createElement('div');layer.className='shard-layer';
  for(let i=0;i<12;i++){const p=document.createElement('i'),a=i*Math.PI/6,r=65+(i%3)*15;p.className='shard';p.style.setProperty('--dx',Math.round(Math.cos(a)*r)+'px');p.style.setProperty('--dy',Math.round(Math.sin(a)*r)+'px');p.style.setProperty('--rot',(i%2?1:-1)*80+'deg');p.style.setProperty('--piece-color',['#36ae9d','#a690dd','#f6bf65','#f7a696'][i%4]);p.style.setProperty('--left',(18+i*29%65)+'%');p.style.setProperty('--top',(20+i*37%57)+'%');layer.append(p)}card.append(layer);setTimeout(done,240)
}
function dailyGrade(g){
  const c=dailyFlashContext();if(!c?.w||dailyTransition||!['hard','medium','easy'].includes(g))return;
  markWord(c.w.id,g);c.s.index++;c.s.revealed=false;save();
  if(c.s.index>=c.ids.length)return dailyStage(c.s,c.s.stage==='review'?'words':'grammar');
  dailyRenderFlash(true)
}
function dailyQuizHtml(qz,weekly=false){
  const q=qz.questions[qz.index],a=qz.answers[qz.index];if(!q)return '';
  const typed=q.type==='fill'||!Array.isArray(q.options),w=q.wordId&&byWord[q.wordId],blankOnly=/^[\s_–—.]+$/u.test(q.q||'');
  const lang=q.lang==='ka'?'ka':'de', meaning=q.hint|| (typed&&blankOnly&&lang==='de'&&w?.ka?'ქართული მნიშვნელობა: '+w.ka:'');
  const prompt=blankOnly?'ჩაწერე გერმანული შესატყვისი':q.q;
  const header='<div class="daily-quiz-progress"><small>'+ (weekly?'კვირის ტესტი':'დღის სავარჯიშო')+'</small><b>კითხვა '+(qz.index+1)+' / '+qz.questions.length+'</b></div>'+bar(Math.round(qz.index/qz.questions.length*100));
  const buttons=!typed?'<div class="list daily-options">'+q.options.map((x,i)=>act(esc(x),'daily-answer','row-btn '+(a?(i===q.answer?'correct':i===a.chosen?'incorrect':''):'') , 'data-choice="'+i+'" '+(a?'disabled':''))).join('')+'</div>':a?'<div class="daily-answered"><small>შენი პასუხი</small><b>'+esc(a.chosen)+'</b></div>':'<form id="daily-text-form" class="daily-answer-form"><label for="daily-answer">პასუხი '+(lang==='ka'?'ქართულად':'გერმანულად')+'</label><input class="daily-answer-input" id="daily-answer" name="answer" lang="'+lang+'" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="ჩაწერე პასუხი…" required><button type="submit" class="primary daily-submit">შემოწმება</button></form>';
  return '<section class="lesson-card daily-quiz">'+header+'<p class="daily-quiz-kicker">'+(typed?'წერითი სავარჯიშო':'აირჩიე სწორი პასუხი')+'</p><h2 class="daily-quiz-prompt">'+esc(prompt)+'</h2>'+(typed&&meaning?'<p class="daily-quiz-hint">'+esc(meaning)+'</p>':'')+buttons+(a?'<div class="daily-quiz-feedback '+(a.right?'right':'wrong')+'" role="status">'+(a.right?'✓ სწორია':'სწორი პასუხი: '+esc(q.explain))+'</div>'+(typeof grammarAnswerFeedback==='function'?grammarAnswerFeedback(q,a.chosen):'')+act('შემდეგი →','daily-question-next','primary daily-submit'):'')+'</section>'
}
document.addEventListener('submit',e=>{
  if(e.target?.id!=='daily-text-form')return;
  e.preventDefault();
  const input=e.target.querySelector('#daily-answer'),answer=input?.value?.trim()||'';
  if(answer){input.blur();dailyAnswer(answer)}
});
function dailyAnswer(chosen){
  const d=dailyData(),qz=d.session?.stage==='quiz'?d.session.quiz:d.weekly;
  const q=qz?.questions[qz.index];if(!q||qz.answers[qz.index]||chosen===''||chosen===null)return;
  let normalizedChoice=q.type==='fill'&&(q.alternatives||[]).some(a=>E.textAnswerCorrect(chosen,a))?q.answerText:chosen;let right=typeof recordPracticeAnswer==='function'?recordPracticeAnswer(q,normalizedChoice,qz):E.recordAnswer(state,q,normalizedChoice);if(typeof growthEvent==='function')growthEvent('answer',{id:q.id,correct:right});if(!right&&q.wordId){let a=aliases[q.wordId]||reverseAlias[q.wordId];if(a)state.words[a]={...state.words[q.wordId]}}
  qz.answers[qz.index]={chosen,right};if(right)qz.correct++;save();dailyPage()
}
function dailyNextQuestion(){
  const d=dailyData(),s=d.session,qz=s?.stage==='quiz'?s.quiz:d.weekly;if(!qz||!qz.answers[qz.index])return;
  qz.index++;
  if(qz.index>=qz.questions.length){if(s)return dailyFinish(s);qz.done=true;qz.score=Math.round(qz.correct/qz.questions.length*100)}
  save();dailyPage()
}
function dailyPage(){
  const d=dailyData(),s=d.session,stage=s?.stage;
  if(!s&&typeof MasteryV19!=='undefined'&&MasteryV19.session())return shell(MasteryV19.render(),'home',false);
  if(!s&&d.weekly&&!d.weekly.done){dailyPrune(d.weekly);if(d.weekly.index>=d.weekly.questions.length){d.weekly.done=true;d.weekly.score=d.weekly.questions.length?E.percent(d.weekly.correct,d.weekly.questions.length):null;save();return dailyPage()}return shell(heading('კვირის შემაჯამებელი ტესტი','7 დასრულებული დღე')+dailyQuizHtml(d.weekly,true),'home',false)}
  if(s){
    if(!loaded[s.level])return dailyLoad([s.level],dailyPage);
    const stages=['review','words','grammar','quiz'],labels={review:'გამეორება',words:'ახალი სიტყვები',grammar:'გრამატიკა',quiz:'ტესტი'};
    const header=heading('დღე '+s.number,s.level+' · '+labels[stage])+'<div class="steps">'+stages.map((x,i)=>'<i class="step '+(i===stages.indexOf(stage)?'current':i<stages.indexOf(stage)?'done':'')+'"></i>').join('')+'</div>';
    if(stage==='review'||stage==='words'){
      const ids=stage==='review'?s.reviewIds:s.newIds;
      if(s.index>=ids.length)return dailyStage(s,stage==='review'?'words':'grammar');
      if(!byWord[ids[s.index]])return dailyLoad([levelFor(ids[s.index])],dailyPage);
      shell(header+'<div id="daily-counter" class="counter"></div><div id="daily-flash-progress">'+bar(0)+'</div><div id="daily-flash-slot" class="flash-slot"></div>'+gradeButtons('daily-grade'),'home',false);return dailyRenderFlash()
    }
    if(stage==='grammar'){
      const topic=dailyTopicById(s.grammarId,'grammar'),w=s.newIds.map(id=>byWord[id]).filter(Boolean);
      return shell(header+(topic?grammarCard(topic):'')+'<section class="lesson-card"><h2>დღევანდელი სიტყვების წესები</h2>'+w.map(x=>'<div class="example-row"><div><b>'+esc(x.de)+'</b><small>'+esc(x.tip||x.pos||'')+'</small></div></div>').join('')+'</section>'+act('სავარჯიშო →','daily-quiz','primary'),'home',false)
    }
    if(stage==='dialogue')return dailyStage(s,'grammar');
    if(stage==='quiz'){dailyPrune(s.quiz);if(s.quiz?.questions?.length&&s.quiz.index>=s.quiz.questions.length)return dailyFinish(s);return shell(header+(s.quiz?.questions?.length?dailyQuizHtml(s.quiz):'<div class="lesson-card"><h2>ჯერ ნასწავლი სიტყვები არ არის</h2><p>ტესტი მხოლოდ მარტივად და საშუალოდ შეფასებულ სიტყვებს იყენებს. რთულები გამეორებაშია.</p></div>'+act('დღის დასრულება','daily-finish','primary')),'home',false)}
  }
  if(!loaded[d.level])return dailyLoad([d.level],dailyPage);
  const unseen=loaded[d.level].filter(w=>!state.words[w.id]).length,final=d.level===LEVELS.at(-1)&&typeof MasteryV19!=='undefined'&&!!MasteryV19.data().passed[d.level],due=dailyDueIds(),weak=dailyWeak(),week=Math.floor(d.history.length/7)*7,last=d.history.at(-1);
  let weekly=week&&d.weekly?.end!==week?'<div class="lesson-card"><h2>კვირის შემაჯამებელი ტესტი მზადაა</h2><p>ბოლო შვიდი დღიდან მხოლოდ ნასწავლი და გასამეორებელი სიტყვების პრაქტიკა.</p>'+act('ტესტის დაწყება →','daily-weekly','primary')+'</div>':d.weekly?.done?'<p class="notice">ბოლო კვირის ტესტი: '+(d.weekly.score===null?'ნასწავლი სიტყვები არ იყო':d.weekly.score+'%')+'</p>':'';
  shell(heading('დღიური კურსი','პერსონალური გეგმა · A1–C2')+'<section class="hero cloud-hero"><span class="kicker">'+d.level+' · დღე '+(d.history.length+1)+'</span><h2>'+ (final?'სასწავლო კურსის ეტაპები დასრულებულია':unseen?'შენი შემდეგი გაკვეთილი':'ცოდნის საკონტროლო ეტაპი')+'</h2><p>'+Math.min(unseen,dailyGoal())+' ახალი სიტყვა · '+due.length+' გამეორება</p>'+bar(Math.round((BANK.counts[d.level]-unseen)/BANK.counts[d.level]*100))+'<p>'+formatNum(BANK.counts[d.level]-unseen)+' / '+formatNum(BANK.counts[d.level])+' სიტყვა გავლილია</p>'+(unseen?act('დაწყება →','daily-start','primary'):'')+'</section>'+(typeof MasteryV19!=='undefined'?MasteryV19.panel(d.level):'')+weekly+(typeof AssessmentV16!=='undefined'?AssessmentV16.dailyPanel(AssessmentV16.data().dailyResult):'')+'<section class="lesson-card"><h2>დღის გეგმა</h2><p>1. ინტერვალური გამეორება · სუსტი სიტყვები პირველი</p><p>2. ახალი სიტყვები · '+dailyGoal()+' სიტყვამდე</p><p>3. გრამატიკა და მაგალითები</p><p>4. ნასწავლი და გასამეორებელი სიტყვების სავარჯიშო</p></section><section class="lesson-card"><h2>პერსონალური რეკომენდაცია</h2><p>'+ (weak.length?esc(weak.join(' · '))+' — ამ მიმართულებებზე გაიმეორე.':'ჯერ არ არის საკმარისი ინფორმაცია სუსტი თემების გამოსავლენად.')+'</p><p>'+d.history.length+' დღე დასრულებულია'+(last&&last.score!==null?' · ბოლო ტესტი '+last.score+'%':'')+'</p></section>','home',false)
}
function dailyAction(b){
  let a=b?.dataset?.act;if(view.page==='daily'&&typeof MasteryV19!=='undefined'&&MasteryV19.action(b))return true;if(view.page!=='daily'&&!a?.startsWith('daily-'))return false;
  if(view.page==='daily'&&a==='flip'){dailyFlipOwner();return true}
  if(view.page==='daily'&&a==='grade'){dailyGrade(b.dataset.grade);return true}
  if(!a?.startsWith('daily-'))return false;
  const d=dailyData(),s=d.session;
  switch(a){case 'daily-start':dailyStart();break;case 'daily-refresh':dailyPage();break;case 'daily-flip':dailyFlipOwner();break;case 'daily-grade':dailyGrade(b.dataset.grade);break;case 'daily-quiz':if(s){state.grammarStudied=state.grammarStudied||{};if(s.grammarId)state.grammarStudied[s.grammarId]=true;save()}if(s)dailyLoad([...s.newIds,...s.reviewIds].map(levelFor),()=>dailyPrepareQuiz(s));break;case 'daily-answer':dailyAnswer(Number(b.dataset.choice));break;case 'daily-answer-text':dailyAnswer(document.querySelector('#daily-answer')?.value?.trim()||'');break;case 'daily-question-next':dailyNextQuestion();break;case 'daily-finish':if(s)dailyFinish(s);break;case 'daily-weekly':dailyWeeklyStart();break}
  return true
}
