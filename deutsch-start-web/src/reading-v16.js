/* Reading + full-sentence dictation. Only source IDs explicitly learned/easy or
 * medium may occur, including grammatical variants of those same lexemes.
 * The authored text is constant; user imports cannot inject questions/answers.
 */
const ReadingV16=(()=>{
 const title={reading:'მოკლე ტექსტების კითხვა',dictation:'წინადადებების კარნახი'};
 const passageById=new Map(ReadingV16Data.map(p=>[p.id,p]));
 const known=id=>typeof isPracticeWord==='function'?isPracticeWord(id):['medium','easy'].includes(E.bucket(state.words[id]));
 const allKnown=sentence=>Boolean(sentence?.deps?.length&&sentence.deps.every(id=>BANK.ids[id]&&known(id)));
 function get(){
  let p=state.readingV16;if(!p||typeof p!=='object'||Array.isArray(p))p=state.readingV16={};
  if(!LEVELS.includes(p.level))p.level=LEVELS.includes(state.bankLevel)?state.bankLevel:LEVELS[0];
  if(!Array.isArray(p.history))p.history=[];
  if(!p.mistakes||typeof p.mistakes!=='object'||Array.isArray(p.mistakes))p.mistakes={};
  return p;
 }
 let notice='',requestedMode='';
 const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function available(level,mode){
  return ReadingV16Data.filter(p=>p.level===level).flatMap(p=>mode==='reading'?
    (p.sentences.every(allKnown)?[{passage:p.id}]:[]):
    p.sentences.flatMap((s,i)=>allKnown(s)?[{passage:p.id,sentence:i}]:[]));
 }
 const object=task=>passageById.get(task?.passage);
 const taskKey=t=>t.passage+(Number.isInteger(t.sentence)?'-'+t.sentence:'');
 function taskAllowed(t,mode,level){
  const p=object(t);
  if(!p||p.level!==level)return false;
  return mode==='reading'?t.sentence===undefined&&p.sentences.every(allKnown):
   mode==='dictation'&&Number.isInteger(t.sentence)&&allKnown(p.sentences[t.sentence]);
 }
 function sessionShape(s){
  return s&&typeof s==='object'&&Object.hasOwn(title,s.mode)&&LEVELS.includes(s.level)
   &&Array.isArray(s.tasks)&&s.tasks.length>0&&s.tasks.length<=10
   &&Number.isInteger(s.index)&&s.index>=0&&s.index<=s.tasks.length
   &&Number.isInteger(s.correct)&&s.correct>=0&&s.correct<=s.tasks.length
   &&typeof s.done==='boolean'&&typeof s.draft==='string'
   &&(s.done?s.index===s.tasks.length:s.index<s.tasks.length)
   &&s.tasks.every(t=>t&&typeof t==='object'&&object(t)?.level===s.level
     &&(s.mode==='reading'?t.sentence===undefined:Number.isInteger(t.sentence)&&Boolean(object(t).sentences[t.sentence])));
 }
 function sessionValid(s){return sessionShape(s)&&s.tasks.every(t=>taskAllowed(t,s.mode,s.level))}
 function mistakeCount(level,mode){return Object.hasOwn(title,mode)?available(level,mode).filter(t=>Number(get().mistakes[mode+':'+taskKey(t)]?.count)>0).length:0}
 function build(level,mode,mistakesOnly=false){
  // Use questions from mistakes first, then a different random selection.
  const mistakes=get().mistakes;
  const pool=shuffle(available(level,mode).filter(t=>!mistakesOnly||Number(mistakes[mode+':'+taskKey(t)]?.count)>0));
  return pool.sort((a,b)=>(Number(mistakes[mode+':'+taskKey(b)]?.count)||0)-(Number(mistakes[mode+':'+taskKey(a)]?.count)||0)).slice(0,10);
 }
 function audioReady(){
  try{
   if(window.DeutschNative)return Boolean(typeof window.DeutschNative.speakAtRate==='function'||typeof window.DeutschNative.speak==='function')&&
   (typeof window.DeutschNative.isSpeechReady!=='function'||window.DeutschNative.isSpeechReady());
   return Boolean(window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function');
  }catch{return false}
 }
 function say(text,rate){
  const ok=audioReady()&&window.TTSV16?.play(text,rate);
  const el=document.getElementById('rv-audio-status');
  if(el)el.textContent=ok?'':'გერმანული ხმა მიუწვდომელია. შეამოწმე ტექსტის ხმოვანი გამომთქმელის პარამეტრები.';
  return ok;
 }
 function listenButtons(){
  return '<div class="rv-audio">'+act('♪ მოსმენა','rv-listen','secondary','data-rate="normal" aria-label="ჩვეულებრივი სიჩქარით მოსმენა"')+act('ნელა · 0.65×','rv-listen','secondary','data-rate="slow" aria-label="ნელი სიჩქარით მოსმენა"')+'</div><p class="rv-audio-status sub" id="rv-audio-status" role="status"></p>';
 }
 function home(p){
  const retry=view.feature==='mistakes';
  let rc=retry?mistakeCount(p.level,'reading'):available(p.level,'reading').length,dc=retry?mistakeCount(p.level,'dictation'):available(p.level,'dictation').length;
  let row=(mode,count,icon,desc)=>'<section class="card rv-mode"><div class="rv-mode-head">'+png(icon,'rv-icon')+'<div><h3>'+title[mode]+'</h3><p class="sub">'+desc+'</p></div><b class="pill">'+count+'</b></div>'+
   act('დაწყება','rv-start','primary','data-mode="'+mode+'" '+(count?'':'disabled'))+'</section>';
  shell(heading(retry?'კითხვისა და კარნახის შეცდომები':'კითხვა და კარნახი','ნასწავლი + გასამეორებელი სიტყვები')+
   '<section class="card rv-card"><div class="pp-levels">'+LEVELS.map(l=>act(l,'rv-level','pp-level'+(p.level===l?' current':''),'data-level="'+l+'"')).join('')+'</div><p class="sub">ტექსტები და კარნახის წინადადებები იხსნება მხოლოდ მაშინ, როცა მათში გამოყენებული ყველა სიტყვის შესაბამისი მნიშვნელობა უკვე მონიშნული გაქვს მარტივად ან საშუალოდ. ნასწავლი სიტყვების გრამატიკული ფორმებიც გამოიყენება.</p></section>'+
   (notice?'<p class="notice">'+esc(notice)+'</p>':'')+
   (requestedMode?'<section class="card rv-card"><p class="sub">ახალი სესიის დაწყებით წინა დაუსრულებელი შეიცვლება.</p>'+act('ახალი სესია','rv-replace','secondary','data-mode="'+requestedMode+'"')+'</section>':'')+
   (p.session&&!p.session.done&&sessionValid(p.session)?'<section class="card rv-card"><b>დაწყებული სავარჯიშო</b><p class="sub">'+title[p.session.mode]+' · '+p.session.level+' · '+(p.session.index+1)+'/'+p.session.tasks.length+'</p>'+act('გაგრძელება','rv-resume','secondary')+'</section>':'')+
   row('reading',rc,'book','წაიკითხე მოკლე გერმანული ტექსტი და უპასუხე შინაარსის კითხვას ქართულად.')+
   row('dictation',dc,'audio','მოისმინე მთლიანი წინადადება და ჩაწერე გერმანულად. ასოების რეგისტრი და სასვენი ნიშნები ქულაზე არ მოქმედებს.')+
   (!(rc||dc)?'<section class="card rv-card"><h3>'+ (retry?'შეცდომების სია ცარიელია':'ჯერ ისწავლე მეტი სიტყვა') +'</h3><p class="sub">'+ (retry?'ამ დონეზე ამჟამად ხელმისაწვდომი შეცდომები არ არის.':'ამ დონეზე სრული ტექსტისთვის ან წინადადებისთვის ჯერ საკმარისი მარტივი და საშუალო სიტყვები არ არის.') +'</p>'+act('სიტყვების სწავლა','nav','secondary','data-page="vocab"')+'</section>':'')+
   (p.history.length&&p.history[0]&&typeof p.history[0]==='object'&&Object.hasOwn(title,p.history[0].mode)?'<section class="card rv-card"><h3>ბოლო შედეგი</h3><p class="sub">'+esc(title[p.history[0].mode])+' · '+esc(p.history[0].level)+' · '+esc(p.history[0].correct)+'/'+esc(p.history[0].total)+'</p></section>':''),'home');
 }
 function result(s){
  shell(heading('შედეგი',title[s.mode]+' · '+s.level)+'<section class="card rv-card rv-result">'+png('progress','pp-big-icon')+'<h2>'+s.correct+' / '+s.tasks.length+'</h2>'+bar(Math.round(s.correct/s.tasks.length*100))+'<p class="sub">ეს არის ამ სავარჯიშოს შედეგი, არა დონის ოფიციალური შეფასება.</p>'+act('დაბრუნება','rv-home','primary')+'</section>','home');
 }
 function run(p,s){
  if(!sessionShape(s)){p.session=null;p.open=false;save();home(p);return;}
  if(s.done){result(s);return;}
  if(!sessionValid(s)){p.session=null;p.open=false;notice='სიტყვების სტატუსი შეიცვალა. თავიდან დაიწყე სავარჯიშო.';save();home(p);return;}
  const t=s.tasks[s.index],a=object(t),isRead=s.mode==='reading';
  const sentence=isRead?null:a.sentences[t.sentence];
  const answered=s.answer!==null&&s.answer!==undefined;
  const correct=answered&&(isRead?s.answer===a.answer:E.textAnswerCorrect(s.answer,sentence.de));
  const passage=a.sentences.map(x=>'<p lang="de">'+esc(x.de)+'</p>').join('');
  let body=heading(title[s.mode],s.level+' · '+(s.index+1)+' / '+s.tasks.length)+'<section class="card rv-card">'+bar(Math.round(s.index/s.tasks.length*100));
  if(isRead){
   // The answer options remain Georgian; the translation is only rendered after submission.
   body+='<div class="rv-passage" aria-label="გერმანული ტექსტი">'+passage+'</div>'+listenButtons()+'<h3>'+esc(a.question)+'</h3><div class="pp-options">'+a.options.map((o,i)=>act(esc(o),'rv-choice','pp-option'+(answered&&i===a.answer?' right':answered&&i===s.answer?' wrong':''),'data-index="'+i+'" '+(answered?'disabled':''))).join('')+'</div>';
  }else{
   body+='<h3>მოისმინე და ჩაწერე სრული წინადადება</h3>'+listenButtons()+'<label class="pp-input-label" for="rv-dictation">გერმანული პასუხი</label><textarea class="rv-input pp-input" id="rv-dictation" rows="3" lang="de" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="ჩაწერე მოსმენილი წინადადება" '+(answered?'disabled':'')+'>'+esc(answered?s.answer:s.draft)+'</textarea>'+
   (!answered?act('შემოწმება','rv-submit','primary'):'');
  }
  if(answered){
   body+='<div class="pp-feedback '+(correct?'right':'wrong')+'" role="status"><b>'+(correct?'სწორია!':'ჯერ გავიმეოროთ')+'</b>'+
    (isRead?'<span>სწორი პასუხი: '+esc(a.options[a.answer])+'</span><small>'+esc(a.sentences.map(x=>x.ka).join(' '))+'</small>':
      '<span>ნიმუში: <strong lang="de">'+esc(sentence.de)+'</strong></span><small>'+esc(sentence.ka)+'</small>')+
    '</div>'+act(s.index+1===s.tasks.length?'შედეგის ნახვა':'შემდეგი','rv-next','primary');
  }
  body+='</section>'+act('სავარჯიშოებში დაბრუნება','rv-home','ghost');
  shell(body,'home');
  if(!answered&&!isRead){
   const el=document.getElementById('rv-dictation');
   if(el){
    const submit=document.querySelector('[data-act="rv-submit"]');
    if(submit)submit.disabled=!E.normalizeAnswer(el.value);
    el.addEventListener('input',()=>{s.draft=el.value.slice(0,1000);if(submit)submit.disabled=!E.normalizeAnswer(el.value);save()});
    // Enter submits; the on-screen check action is always present.
    el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();answer(p,s,el.value)}});
   }
  }
 }
 function page(){const p=get(),s=p.session;if(view.mode==='run'&&s)run(p,s);else home(p)}
 function answer(p,s,value){
  if(!sessionValid(s)||s.done||s.answer!==null&&s.answer!==undefined)return;
  const t=s.tasks[s.index],a=object(t),isRead=s.mode==='reading';
  if(isRead){if(!Number.isInteger(value)||value<0||value>=a.options.length)return;}
  else if(typeof value!=='string'||value.length>1000||!E.normalizeAnswer(value))return;
  const correct=isRead?value===a.answer:E.textAnswerCorrect(value,a.sentences[t.sentence].de);
  s.answer=value;s.draft='';s.correct+=correct?1:0;state.practice=(state.practice||0)+1;
  let key=s.mode+':'+taskKey(t);
  if(correct)delete p.mistakes[key];
  else p.mistakes[key]={count:Math.min(999,(Number(p.mistakes[key]?.count)||0)+1),at:Date.now(),level:s.level,deps:isRead?[...new Set(a.sentences.flatMap(x=>x.deps))]:a.sentences[t.sentence].deps.slice()};
  if(typeof growthEvent==='function')growthEvent('answer',{id:'rv16:'+key,correct});
  save();render();
 }
 function start(p,mode,tasks,retry){requestedMode='';p.session={mode,level:p.level,tasks,index:0,correct:0,answer:null,draft:'',done:false,retry:Boolean(retry)};save();setPage('reading-v16',{mode:'run',...(retry?{feature:'mistakes'}:{})})}
 function retryMistakes(level,mode){
  if(!LEVELS.includes(level)||!mistakeCount(level,mode))return false;
  const p=get(),s=p.session;p.level=level;notice='';requestedMode='';
  if(mode==='dictation'&&!audioReady()){notice='გერმანული ხმა ჯერ მზად არ არის. ჩართე გერმანული ტექსტის ხმოვანი გამომთქმელი.';save();setPage('reading-v16',{feature:'mistakes'});return true}
  if(sessionValid(s)&&!s.done){requestedMode=mode;notice='დაწყებული სავარჯიშო ჯერ არ დასრულებულა.';save();setPage('reading-v16',{feature:'mistakes'});return true}
  start(p,mode,build(level,mode,true),true);return true;
 }
 function action(b){
  const a=b?.dataset?.act;
  if(!a?.startsWith('rv-'))return false;
  const p=get(),s=p.session,m=b.dataset.mode;notice='';
  if(a!=='rv-replace')requestedMode='';
  switch(a){
   case 'rv-level':if(LEVELS.includes(b.dataset.level)){p.level=b.dataset.level;p.open=false;save();render()}break;
   case 'rv-home':if(view.mode==='run')window.appBack();else render();break;
   case 'rv-resume':if(sessionValid(s)&&!s.done){setPage('reading-v16',{mode:'run'})}break;
   case 'rv-start':case 'rv-replace':{
    if(!Object.hasOwn(title,m))break;
    if(m==='dictation'&&!audioReady()){notice='გერმანული ხმა ჯერ მზად არ არის. ჩართე გერმანული ტექსტის ხმოვანი გამომთქმელი და სცადე ხელახლა.';render();break;}
    const retry=view.feature==='mistakes',tasks=build(p.level,m,retry);
    if(!tasks.length){notice='ჯერ საკმარისი ნასწავლი და გასამეორებელი სიტყვები არ არის.';render();break;}
    if(a==='rv-start'&&sessionValid(s)&&!s.done){requestedMode=m;notice='დაწყებული სავარჯიშო ჯერ არ დასრულებულა.';render();break;}
    start(p,m,tasks,retry);break;
   }
   case 'rv-listen':if(sessionValid(s)&&!s.done){
    const t=s.tasks[s.index],passage=object(t);say(s.mode==='reading'?passage.sentences.map(x=>x.de).join(' '):passage.sentences[t.sentence].de,b.dataset.rate==='slow'?'slow':'normal');
   }break;
   case 'rv-choice':if(s?.mode==='reading')answer(p,s,Number(b.dataset.index));break;
   case 'rv-submit':if(s?.mode==='dictation')answer(p,s,document.getElementById('rv-dictation')?.value);break;
   case 'rv-next':if(sessionValid(s)&&!s.done&&s.answer!==null&&s.answer!==undefined){
    s.index++;s.answer=null;s.draft='';
    if(s.index>=s.tasks.length){s.done=true;p.history.unshift({mode:s.mode,level:s.level,correct:s.correct,total:s.tasks.length,at:Date.now()});p.history=p.history.slice(0,50);}
    save();render();
   }break;
  }return true
 }
 return {page,action,available,build,sessionValid,audioReady,mistakeCount,retryMistakes};
})();
