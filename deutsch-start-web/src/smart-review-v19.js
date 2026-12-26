/* Due retrieval before showing the translation. Uses only eligible bank words. */
const SmartReviewV19=(()=>{
 const clean=Etext=>Engine.normalizeAnswer(Etext);
 const d=()=>{let p=state.practicePlus;if(!p||typeof p!=='object')p=state.practicePlus={};if(!p.smartReviewV19||typeof p.smartReviewV19!=='object')p.smartReviewV19={history:[]};let v=p.smartReviewV19;if(!Array.isArray(v.history))v.history=[];return v};
 const ready=id=>Boolean(levelFor(id)&&isPracticeWord(id));
 const pool=(due=true)=>uniqueBucketIds(due?'due':'all').filter(ready).sort((a,b)=>E.srsRank(state.words[b])-E.srsRank(state.words[a]));
 function make(ids,rows){const byDe=new Map(),byKa=new Map();for(const w of rows){let de=clean(w.de),ka=clean(w.ka);if(!de||!ka)continue;let kaSet=byDe.get(de)||new Set();kaSet.add(ka);byDe.set(de,kaSet);let deSet=byKa.get(ka)||new Set();deSet.add(de);byKa.set(ka,deSet)}
  const byId=new Map(rows.map(w=>[w.id,w])),tasks=[];for(const id of ids){const w=byId.get(id);if(!w||!ready(id)||!clean(w.de)||!clean(w.ka))continue;
   const e=E.srsEvidence(state.words[id]),canDe=byKa.get(clean(w.ka))?.size===1,canKa=byDe.get(clean(w.de))?.size===1;
   let mode=e.production.retained<=e.recognition.retained?'production':'recognition';
   if(mode==='production'&&!canDe)mode='recognition';if(mode==='recognition'&&!canKa)mode='production';
   if(mode==='production'&&!canDe||mode==='recognition'&&!canKa)continue;
   tasks.push({id,mode,prompt:mode==='production'?w.ka:w.de,expected:mode==='production'?w.de:w.ka,alternatives:mode==='recognition'?(w.alternatives||[]).filter(a=>typeof a==='string'&&clean(a)):[],de:w.de,ka:w.ka});if(tasks.length===10)break
  }return tasks;
 }
 function session(){let s=d().session;return s&&Array.isArray(s.tasks)&&s.tasks.length>0&&s.tasks.length<=10&&Number.isInteger(s.index)&&s.index>=0&&s.index<=s.tasks.length&&Array.isArray(s.answers)&&s.answers.length===s.index||s&&s.done===true&&Array.isArray(s.tasks)?s:null}
 let notice='',loading=false;
 function hub(){let s=session(),eligible=pool(true).length,hard=uniqueBucketIds('hard').length,history=d().history?.[0];shell(heading('ჭკვიანი გამეორება','გაიხსენე პასუხი მის ნახვამდე')+colorIconIntro('review','დამახსოვრების შემოწმება','რთული სიტყვები ჯერ ქარდებით ისწავლე; მარტივი და საშუალო სიტყვები პასუხით შეამოწმე.','cs-mint')+
  '<section class="lesson-card"><div class="heading"><h2>დაგეგმილი სიტყვები</h2><span class="pill">'+formatNum(eligible)+'</span></div><p class="sub">სისტემა პირველ რიგში ამოწმებს დავიწყების მაღალი რისკის სიტყვებს. სწორი პასუხი 24 საათის შემდეგ დამახსოვრების მტკიცებულებაა.</p>'+
  (s&&!s.done?act('დაწყებული შემოწმების გაგრძელება','sr19-resume','primary'):'')+
  '<div class="spaced">'+act('გასამეორებელი სიტყვების ტესტი','sr19-start','primary','data-due="true" '+(eligible&&!loading?'':'disabled'))+'</div>'+
  '<div class="spaced">'+act('ყველა ნასწავლის შემოწმება','sr19-start','secondary','data-due="false" '+(pool(false).length&&!loading?'':'disabled'))+'</div>'+
  (hard?'<div class="spaced">'+act('საზეპირო ქარდები · '+hard,'bucket-open','secondary','data-bucket="hard"')+'</div>':'')+(notice?'<p class="notice">'+esc(notice)+'</p>':'')+(loading?'<p class="sub">იტვირთება…</p>':'')+'</section>'+
  (history?'<section class="card"><h2>ბოლო შემოწმება</h2><p>'+formatNum(history.correct)+' / '+formatNum(history.total)+' სწორი · '+formatNum(history.retained||0)+' დაგვიანებული გახსენება</p></section>':''),'review',false)}
 async function start(due){if(loading)return;const s=session();if(s&&!s.done&&!confirm('დაწყებული შემოწმება ახალი სესიით შეიცვალოს?'))return;
  const ids=pool(due);if(!ids.length)return;const mark=view;loading=true;notice='';hub();
  try{const levels=[...new Set(ids.map(levelFor).filter(Boolean))];await Promise.all(levels.map(loadLevel));if(view!==mark)return;
   const rows=levels.flatMap(l=>loaded[l]||[]),tasks=make(ids,rows);if(!tasks.length){notice='ერთმნიშვნელოვანი კითხვები ჯერ არ არის. გამოიყენე ქარდები ან სხვა სავარჯიშო.';return}
   d().session={tasks,index:0,answers:[],draft:'',done:false,startedAt:Date.now(),srsSessionId:'sr19:'+Date.now()+':'+Math.random().toString(36).slice(2,10)};save();setPage('smart-review-run')
  }catch{notice='მასალა ვერ ჩაიტვირთა. სცადე ხელახლა.'}finally{loading=false;if(view===mark)hub()}
 }
 function finish(s){if(!s.done){s.done=true;const e=s.answers.filter(x=>!x.skipped),summary={at:Date.now(),correct:e.filter(x=>x.correct).length,total:e.length,retained:e.filter(x=>x.retained).length};d().history.unshift(summary);d().history=d().history.slice(0,40);save()}result(s)}
 function result(s){let e=s.answers.filter(x=>!x.skipped),c=e.filter(x=>x.correct).length,ret=e.filter(x=>x.retained).length;shell(heading('შემოწმების შედეგი','ცოდნის რეალური მტკიცებულება')+'<section class="result">'+png('progress','result-png')+'<h2>'+c+' / '+e.length+' სწორი</h2><div class="score">'+(e.length?Math.round(c/e.length*100):0)+'%</div><p>'+ret+' სიტყვა გაიხსენე მინიმუმ 24 საათის შემდეგ.</p><p class="sub">მცდარი პასუხები გამეორებაში დაბრუნდა.</p></section>'+act('გამეორებაზე დაბრუნება','nav','primary','data-page="smart-review"'),'review',false)}
 function run(){let s=session();if(!s)return setPage('smart-review');if(s.done)return result(s);
  // Current answer feedback is kept even if it changed this word's rating.
  while(s.index<s.tasks.length&&!s.pending&&!ready(s.tasks[s.index].id)){s.answers.push({skipped:true});s.index++;save()}
  if(s.index>=s.tasks.length)return finish(s);
  const t=s.tasks[s.index],answered=!!s.pending;
  let body=heading('სიტყვების შემოწმება',(s.index+1)+' / '+s.tasks.length)+bar(s.index/s.tasks.length*100)+'<section class="lesson-card"><span class="kicker">'+(t.mode==='production'?'ქართულიდან გერმანულად':'გერმანულიდან ქართულად')+'</span><h2 class="spaced">'+esc(t.prompt)+'</h2>'+
   (answered?'<div class="daily-answered"><small>შენი პასუხი</small><b>'+esc(s.pending.value)+'</b></div><div class="feedback '+(s.pending.correct?'':'bad')+'"><b>'+(s.pending.correct?'სწორია! ✓':'კიდევ გაიმეორე')+'</b><p>'+esc(t.de)+' — '+esc(t.ka)+'</p>'+speak(t.de,'speech','მოსმენა')+'</div>'+act('შემდეგი →','sr19-next','primary'):
   '<form id="sr19-form"><label for="sr19-input">ჩაწერე პასუხი</label><input id="sr19-input" type="text" class="search spaced" lang="'+(t.mode==='production'?'de':'ka')+'" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(s.draft||'')+'" placeholder="პასუხი…" required><button class="primary" type="submit">შემოწმება</button></form>')+'</section>';
  shell(body,'review',false);const f=document.querySelector('#sr19-form'),inp=document.querySelector('#sr19-input');if(f&&inp){inp.addEventListener('input',()=>{s.draft=inp.value.slice(0,500);save()});f.addEventListener('submit',e=>{e.preventDefault();answer(inp.value)})}
 }
 function answer(value){const s=session(),t=s?.tasks[s.index];if(!s||s.done||s.pending||!t||!ready(t.id)||!clean(value))return;const correct=[t.expected,...(t.alternatives||[])].some(a=>E.textAnswerCorrect(value,a));
  const before=E.srsEvidence(state.words[t.id])[t.mode].retained;
  const record=E.srsObserve(state,t.id,correct,t.mode,{sessionId:s.srsSessionId,questionId:'smart:'+s.index,downgrade:'hard'});syncWordAliases(t.id,record);
  const after=E.srsEvidence(record)[t.mode].retained;const retained=after>before;
  state.practice=(Number(state.practice)||0)+1;growthEvent('answer',{id:'smart-review:'+t.id+':'+t.mode,correct});growthEvent('review',{id:t.id,scored:true});
  // Record explicit error with a real answer, without making up a grammar error.
  const key='smart-review:'+t.id+':'+t.mode;if(correct)delete state.mistakes[key];else{const old=state.mistakes[key];state.mistakes[key]={q:{id:key,wordId:t.id,type:'fill',lang:t.mode==='production'?'de':'ka',q:t.prompt,answerText:t.expected,alternatives:t.alternatives,explain:t.de+' — '+t.ka},chosen:String(value).slice(0,500),count:(Number(old?.count)||0)+1,last:Date.now()}}
  s.pending={value:String(value).slice(0,500),correct,retained};s.draft='';save();run();
 }
 function action(b){let a=b.dataset.act;if(!a?.startsWith('sr19-'))return false;if(a==='sr19-start')start(b.dataset.due==='true');else if(a==='sr19-resume')setPage('smart-review-run');else if(a==='sr19-next'){let s=session();if(s?.pending){s.answers.push(s.pending);s.pending=null;s.index++;save();run()}}return true}
 return {hub,run,action,pool,make,answer,data:d};
})();
