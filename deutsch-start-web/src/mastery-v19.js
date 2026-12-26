/* Learning pathway checkpoint. Local learning evidence, not CEFR certification. */
const MasteryV19=(()=>{
 const REQUIRED=20,COVERAGE=.8,PASS=8;
 function data(){
   const d=dailyData();
   if(!d.masteryV19||typeof d.masteryV19!=='object'||Array.isArray(d.masteryV19))d.masteryV19={};
   const m=d.masteryV19;if(!m.passed||typeof m.passed!=='object')m.passed={};
   if(!m.results||typeof m.results!=='object')m.results={};
   return m;
 }
 const vocabKey=s=>E.normalizeAnswer(s);
 function report(level,rows=loaded[level]||[]){
   const ids=rows.map(w=>w.id),total=BANK.counts[level]||ids.length,
     seen=ids.filter(id=>state.words[id]).length,eligible=ids.filter(isPracticeWord).length,
     retained=ids.filter(id=>{const x=typeof E.srsEvidence==='function'?E.srsEvidence(state.words[id]):null;return x?.recognition?.retained>0||x?.production?.retained>0}).length;
   const exams=Array.isArray(state.exams?.history)?state.exams.history:[];
   const exam=exams.find(x=>{
     if(x?.level!==level||x.mode!=='final'||x.total!==10||!(x.correct>=8)||!Array.isArray(x.skills))return false;
     const gs=x.skills.filter(a=>['grammar','form'].includes(a.skill));
     const n=gs.reduce((a,b)=>a+(Number(b.total)||0),0),c=gs.reduce((a,b)=>a+(Number(b.correct)||0),0);
     return n>=4&&c>=Math.ceil(n*.7)
   });
   const result=data().results[level];
   const retrieval=Boolean(result&&result.total===REQUIRED&&result.de>=PASS&&result.ka>=PASS);
   const covered=total>0&&seen===total&&eligible>=Math.ceil(total*COVERAGE),retentionTarget=Math.min(20,Math.ceil(total*.02)),retentionReady=retentionTarget>0&&retained>=retentionTarget;
   return {level,total,seen,eligible,retained,retentionTarget,retentionReady,covered,retrieval,exam,result,ready:covered&&retrieval&&retentionReady&&!!exam};
 }
 function questions(rows,seed){
   // Ambiguous prompts cannot be graded fairly without context. Use the complete
   // level bank (including unknown words) to detect competing translations.
   const byDe=new Map(),byKa=new Map();
   for(const w of rows){
      const de=vocabKey(w.de),ka=vocabKey(w.ka);
      if(!de||!ka)continue;
      if(!byDe.has(de))byDe.set(de,new Set());byDe.get(de).add(ka);
      if(!byKa.has(ka))byKa.set(ka,new Set());byKa.get(ka).add(de);
   }
   const pool=E.seedShuffle(rows.filter(w=>isPracticeWord(w.id)&&vocabKey(w.de)&&vocabKey(w.ka)&&byDe.get(vocabKey(w.de))?.size===1&&byKa.get(vocabKey(w.ka))?.size===1),seed);
   const selected=[],usedDe=new Set(),usedKa=new Set();
   // Rotate through categories before taking another from the same category.
   const groups=new Map();
   for(const w of pool){const c=w.categories?.[0]||w.pos||'other',k=typeof c==='string'?c:c?.name||'other';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w)}
   while(groups.size&&selected.length<REQUIRED){
      for(const [k,list] of groups){
         const w=list.shift();if(!list.length)groups.delete(k);
         if(!w||usedDe.has(vocabKey(w.de))||usedKa.has(vocabKey(w.ka)))continue;
         selected.push(w);usedDe.add(vocabKey(w.de));usedKa.add(vocabKey(w.ka));if(selected.length===REQUIRED)break
      }
   }
   if(selected.length!==REQUIRED)return [];
   return selected.map((w,i)=>{
      const lang=i%2===0?'de':'ka',answerText=w[lang];
      return {id:w.id+'-mastery-'+lang,wordId:w.id,type:'fill',lang,q:'„'+w[lang==='de'?'ka':'de']+'“ '+(lang==='de'?'გერმანულად':'ქართულად'),answerText,alternatives:lang==='ka'?(w.alternatives||[]).filter(x=>typeof x==='string'):[],explain:w.de+' — '+w.ka}
   })
 }
 function session(){
   const s=data().session;return s&&s.level===dailyData().level&&Array.isArray(s.questions)&&s.questions.length===REQUIRED&&Array.isArray(s.answers)&&Number.isInteger(s.index)&&s.index===s.answers.length&&s.index>=0&&s.index<REQUIRED?s:null
 }
 function start(){
   const level=dailyData().level,r=report(level);
   if(!r.covered||session()||dailyData().session)return dailyPage();
   const q=questions(loaded[level]||[],Math.floor(Math.random()*2147483647));if(q.length!==REQUIRED){data().unavailable=level;save();return dailyPage()}
   data().unavailable=null;data().session={level,questions:q,answers:[],index:0,startedAt:Date.now()};save();dailyPage()
 }
 function answer(value){
   const s=session(),q=s?.questions[s.index];if(!q||!E.normalizeAnswer(value))return;
   // Checkpoint is genuine unaided retrieval. New words do not enter the test.
   // If a target is downgraded elsewhere, restart rather than silently testing it.
   if(!isPracticeWord(q.wordId)){data().session=null;save();return dailyPage()}
   const accepted=(q.alternatives||[]).some(a=>E.textAnswerCorrect(value,a))?q.answerText:value;
   const right=typeof recordPracticeAnswer==='function'?recordPracticeAnswer(q,accepted,s):E.recordAnswer(state,q,accepted);
   if(typeof growthEvent==='function')growthEvent('answer',{id:q.id,correct:right});
   const alias=aliases[q.wordId]||reverseAlias[q.wordId];if(alias&&state.words[q.wordId])state.words[alias]={...state.words[q.wordId]};
   s.answers.push({right,chosen:value});s.index++;
   if(s.index===REQUIRED){
      const result={at:Date.now(),total:REQUIRED,de:0,ka:0,errors:[]};
      s.questions.forEach((question,i)=>{const a=s.answers[i];if(a?.right)result[question.lang]++;else result.errors.push({wordId:question.wordId,expected:question.answerText,chosen:a?.chosen||''})});
      data().results[s.level]=result;data().session=null
   }
   save();dailyPage()
 }
 function advance(){
   const d=dailyData(),r=report(d.level);if(!r.ready||d.session||session())return dailyPage();
   data().passed[d.level]={at:Date.now(),retrieval:{de:r.result.de,ka:r.result.ka},exam:{correct:r.exam.correct,at:r.exam.at}};
   const next=LEVELS[LEVELS.indexOf(d.level)+1];if(next)d.level=next;
   save();dailyPage()
 }
 function panel(level){
   const r=report(level),m=data(),done=Boolean(m.passed[level]),last=LEVELS.at(-1)===level;
   const row=(ok,title,detail)=>'<div class="mastery-row"><b class="mastery-mark '+(ok?'ok':'')+'">'+(ok?'✓':'○')+'</b><span><b>'+title+'</b><small>'+detail+'</small></span></div>';
   return '<section class="lesson-card mastery-panel"><h2>'+esc(level)+' · ცოდნის საკონტროლო ეტაპი</h2><p>დონე მხოლოდ ნანახი სიტყვებით არ სრულდება. შემდეგი ეტაპი ეფუძნება რეალურად გაცემულ პასუხებს.</p>'+
    row(r.covered,'ლექსიკის დაფარვა',formatNum(r.seen)+' / '+formatNum(r.total)+' ნანახი · '+formatNum(r.eligible)+' ნასწავლი ან გასამეორებელი (საჭიროა მინ. 80%)')+
    row(r.retrieval,'დამოუკიდებელი წერითი გახსენება',r.result?'DE '+r.result.de+'/10 · KA '+r.result.ka+'/10 (ორივე მინ. 8/10)':'20 სიტყვა, ორივე მიმართულებით · თითო 8/10')+
    row(r.retentionReady,'ხანგრძლივი ცოდნის დადასტურება',formatNum(r.retained)+' / '+formatNum(r.retentionTarget)+' სიტყვა · სწორი გახსენება მინ. 24 საათის შემდეგ')+
    row(!!r.exam,'დონის შემაჯამებელი შეფასება','მინ. 8/10 და გრამატიკული ნაწილის მინ. 70%')+
    '<p class="sub">შეფასება რეალურ გახსენებას მოითხოვს; მხოლოდ ქარდის ნახვა არ ითვლება. ეს სასწავლო ეტაპია და არა ოფიციალური CEFR სერტიფიკატი.</p>'+
    (done?'<p class="mastery-status">✓ კურსის ეტაპი შესრულებულია</p>':r.ready?act(last?'კურსის დასრულება ✓':'შემდეგ დონეზე გადასვლა →','mastery-advance','primary'):r.covered?act(r.result?'გახსენების ხელახლა შეფასება':'გახსენების შეფასება →','mastery-start','primary'):'')+
    (!done&&(!r.retentionReady||!r.covered&&r.seen===r.total)?act('ინტერვალური გამეორება','nav','secondary', !r.covered&&r.seen===r.total?'data-page="review"':'data-page="smart-review"'):'')+
    (!done&&!r.exam?act('დონის შეფასებები','mastery-exams','secondary'):'')+
    (m.unavailable===level?'<p class="notice">საკმარისი ცალსახა სიტყვა არ მოიძებნა. გაიმეორე ლექსიკა და სცადე თავიდან.</p>':'')+
    (r.result?.errors?.length?'<details><summary>ბოლო შეფასების შეცდომები · '+r.result.errors.length+'</summary>'+r.result.errors.map(x=>'<p>'+esc(x.chosen)+' → <b>'+esc(x.expected)+'</b></p>').join('')+'</details>':'')+
    '</section>'
 }
 function render(){
   const s=session(),q=s?.questions[s.index];if(!q)return '';
   return heading(s.level+' · ცოდნის შეფასება','წერითი გახსენება · '+(s.index+1)+' / '+REQUIRED)+bar(E.percent(s.index,REQUIRED))+'<section class="lesson-card mastery-panel"><p>უპასუხე დახმარების გარეშე. შედეგი შეფასების ბოლოს გამოჩნდება.</p><h2>'+esc(q.q)+'</h2><form id="mastery-answer"><label for="mastery-input">შენი პასუხი</label><input id="mastery-input" type="text" lang="'+q.lang+'" autocomplete="off" autocapitalize="off" spellcheck="false" required placeholder="ჩაწერე პასუხი…"><button class="primary" type="submit">შემდეგი →</button></form></section>'+act('შეფასების შეწყვეტა','mastery-cancel','secondary')
 }
 function action(b){switch(b?.dataset?.act){
   case 'mastery-start':start();return true;
   case 'mastery-advance':advance();return true;
   case 'mastery-cancel':if(confirm('შეწყვიტო მიმდინარე შეფასება? წინა ცოდნის შედეგები დარჩება.')){data().session=null;save();dailyPage()}return true;
   case 'mastery-exams':state.exams=state.exams||{};state.exams.level=dailyData().level;save();setPage('exams');return true;
 }return false}
 if(typeof document!=='undefined')document.addEventListener('submit',e=>{if(e.target?.id!=='mastery-answer')return;e.preventDefault();const i=e.target.querySelector('#mastery-input');if(i?.value?.trim()){i.blur();answer(i.value.trim())}});
 return {data,report,questions,start,session,answer,advance,panel,render,action}
})();
