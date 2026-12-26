/* One test center: practice-ready = medium or easy; no new/hard word in any vocabulary task. */
const TC=(()=>{
 const modes=[
 ['mixed','შერეული ტესტი','სხვადასხვა ტიპის კითხვები','test'],
 ['choose-ka','თარგმნის არჩევა','გერმანული → ქართული','book'],
 ['choose-de','სიტყვის არჩევა','ქართული → გერმანული','book'],
 ['write-de','წერითი თარგმანი','ქართული → გერმანული','grammar'],
 ['write-ka','წერითი თარგმანი','გერმანული → ქართული','grammar'],
 ['fill','ცარიელი ადგილის შევსება','გამოტოვებული სიტყვის ჩაწერა','grammar'],
 ['match','სიტყვების დაკავშირება · Map','დააკავშირე გერმანული და ქართული წყვილები','review'],
 ['memory','მეხსიერების თამაში','გადააბრუნე ბარათები და იპოვე წყვილი','review'],
 ['order','წინადადების აწყობა','დაალაგე მხოლოდ ნაცნობი სიტყვები','grammar'],
 ['dictation','კარნახი','მოისმინე და დაწერე გერმანულად','audio'],
 ['listen','მოსმენა და არჩევა','მოისმინე და აირჩიე თარგმანი','audio'],
 ['true-false','სწორია თუ მცდარი','შეამოწმე სიტყვის თარგმანი','test'],
 ['letters','ასოების აწყობა','ააწყვე გერმანული სიტყვა','grammar'],
 ['article','არტიკლების პრაქტიკა','der · die · das','grammar'],
 ['plural','მრავლობითი რიცხვი','ჩაწერე არსებითი სახელის მრავლობითი','grammar'],
 ['reading','წაკითხულის გაგება','ნაცნობი სიტყვებით შედგენილი მაგალითი','book'],
 ['mistakes','შეცდომებზე მუშაობა','წინა შეცდომების გამეორება','mistake']
 ];
 const clean=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' '), lex=s=>(clean(s).toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]);
 const shuffle=a=>E.seedShuffle(a,(Math.random()*2147483647)|0);
 const unique=(arr,fn)=>{let seen=new Set();return arr.filter(x=>{let k=fn(x);if(seen.has(k))return false;seen.add(k);return true})};
 const ready=id=>isPracticeWord(id);
 const data=()=>{let t=state.testCenter;if(!t||typeof t!=='object'||Array.isArray(t))t=state.testCenter={};t.history=Array.isArray(t.history)?t.history:[];t.errors=t.errors&&typeof t.errors==='object'&&!Array.isArray(t.errors)?t.errors:{};return t};
 const catName=cat=>typeof canonicalCategoryName==='function'?canonicalCategoryName(cat):cat||'';
 const pool=(level,cat)=> (loaded[level]||[]).filter(w=>ready(w.id)&&w.de&&w.ka&&(!catName(cat)||w.categories?.includes(catName(cat))));
 const title=m=>modes.find(x=>x[0]===m)?.[1]||'ტესტი';
 const vocabMap=()=>{let map=new Map();for(let l of LEVELS)for(let w of loaded[l]||[])if(ready(w.id))for(let token of lex(w.de)){let ids=map.get(token)||[];if(!ids.includes(w.id))ids.push(w.id);map.set(token,ids)}return map};
 const dependencies=(text,map)=>[...new Set(lex(text))].map(k=>map.get(k)||[]);
 const valid=q=>q&&Array.isArray(q.ids)&&q.ids.length>0&&q.ids.every(ready)&&(!q.deps||Array.isArray(q.deps)&&q.deps.every(x=>Array.isArray(x)&&x.some(ready)));
 function make(mode,rows,limit=10,knownMap=null){
  rows=shuffle(rows);let map=knownMap||vocabMap(), sentenceIndex=(mode==='order'||mode==='mixed')?PP.sentenceIndex():null, tasks=[], others=rows;
  function choices(w,key,prompt,kind='choice',audio=''){
   let value=w[key];let alt=unique(shuffle(others.filter(x=>x.id!==w.id&&x[key]!==value&&x.de!==w.de&&x.ka!==w.ka)),x=>x[key]).slice(0,3);
   if(!alt.length)return null;return {kind,ids:[w.id,...alt.map(x=>x.id)],prompt,expected:value,options:shuffle([value,...alt.map(x=>x[key])]),audio,explain:w.de+' — '+w.ka};
  }
  function written(w,prompt,expected,kind='write',lang='de',extra={}){return{kind,ids:[w.id],prompt,expected,lang,explain:w.de+' — '+w.ka,...extra}}
  function task(m,w){
   switch(m){
    case 'choose-ka':return choices(w,'ka',w.de);
    case 'choose-de':return choices(w,'de',w.ka);
    case 'write-de':return written(w,w.ka,w.de);
    case 'write-ka':return written(w,w.de,w.ka,'write','ka',{alternatives:w.alternatives||[]});
    case 'fill': {let f=w.fill; if(!f?.answer||!f?.prompt)return null;let deps=dependencies(f.prompt.replace(/_+/g,''),map);if(deps.some(x=>!x.length))return null;return written(w,f.prompt,f.answer,'write','de',{hint:w.ka,deps});}
    case 'dictation':return written(w,'მოისმინე გერმანული სიტყვა',w.de,'write','de',{audio:w.de});
    case 'listen':return choices(w,'ka','მოისმინე და აირჩიე თარგმანი','choice',w.de);
    case 'true-false':{let alt=others.find(x=>x.de!==w.de&&x.ka!==w.ka);if(!alt)return null;let right=Math.random()<.5;return {kind:'choice',ids:right?[w.id]:[w.id,alt.id],prompt:w.de+' → '+(right?w.ka:alt.ka),expected:right?'სწორია':'მცდარია',options:['სწორია','მცდარია'],explain:w.de+' — '+w.ka}}
    case 'letters':{let chars=Array.from(w.de);if(chars.length<2||chars.length>35)return null;return written(w,w.ka,w.de,'tokens','de',{tokens:chars,join:''});}
    case 'article':{let m=w.de.match(/^(der|die|das)\s+([^/;,(]+)$/);if(w.posCode!=='noun'||!m)return null;return{kind:'choice',ids:[w.id],prompt:'___ '+m[2],expected:m[1],options:['der','die','das'],explain:w.de+' — '+w.ka}}
    case 'plural':if(w.posCode!=='noun'||!w.plural||w.plural==='-'||String(w.plural).length>80)return null;return written(w,w.de,w.plural);
    case 'order':{const ex=PP.sentenceCandidates(w,sentenceIndex)[0];if(!ex)return null;return written(w,ex.ka,ex.de,'tokens','de',{tokens:ex.tokens,join:' ',deps:ex.dependencies,explain:PP.sentenceExplanation(ex),sentenceVersion:15});}
    case 'reading':{
     let ex=(w.examples||[]).find(x=>(typeof LexicalQCV19==='undefined'||LexicalQCV19.isPracticeExample(x))&&x.de&&x.ka&&x.de.trim().split(/\s+/).length>1&&dependencies(x.de,map).every(a=>a.length));if(!ex)return null;
     return m==='order'?written(w,ex.ka,ex.de,'tokens','de',{tokens:ex.de.trim().split(/\s+/),join:' ',deps:dependencies(ex.de,map)}):written(w,ex.de,ex.ka,'write','ka',{deps:dependencies(ex.de,map)});
    }
    default:return written(w,w.ka,w.de)
   }
  }
  if(mode==='match'||mode==='memory'){
   let pairs=unique(unique(rows,x=>x.de),x=>x.ka);
   for(let i=0;i<pairs.length&&tasks.length<Math.ceil(limit/4);i+=4){let p=pairs.slice(i,i+4);if(p.length<2)continue;tasks.push({kind:mode,ids:p.map(x=>x.id),pairs:p.map(x=>({de:x.de,ka:x.ka})),order:shuffle(p.map((_,i)=>i)),cards:shuffle(p.flatMap((_,i)=>[i*2,i*2+1]))})}return tasks
  }
  if(mode==='mistakes'){let e=data().errors,old=Object.values(state.mistakes||{}).map(x=>canonicalId(x.q?.wordId));rows=rows.filter(w=>e[w.id]||old.includes(w.id)||state.practicePlus?.mistakes?.[w.id])}
  let mix=['choose-ka','write-de','choose-de','write-ka','fill','true-false','letters','article','plural','order','reading'];
  for(let w of rows){let q;if(mode==='mixed'){for(let m of shuffle(mix)){q=task(m,w);if(q){q.grammarMode=m;break}}}else q=task(mode,w);if(q&&valid(q)){if(q.tokens)q.order=shuffle(q.tokens.map((_,i)=>i));tasks.push(q)}if(tasks.length>=limit)break}return tasks
 }
 function level(){return LEVELS.includes(view.level)?view.level:state.bankLevel}
 function cats(l){return categoriesMeta().filter(c=>c.levels[l])}
 function load(l){let stamp=view,needed=[...new Set([l,...LEVELS.filter(k=>Object.keys(state.words).some(id=>BANK.ids[id]===k&&ready(id)))])];if(needed.every(k=>loaded[k]))return false; shell(heading('სავარჯიშოები და ტესტები',l)+'<div class="empty">იტვირთება…</div>','home',false);Promise.all(needed.map(loadLevel)).then(()=>{if(view===stamp)render()}).catch(()=>{if(view===stamp)shell(heading('ტესტები','მასალა ვერ ჩაიტვირთა')+act('ხელახლა','tc-reload','primary'),'home',false)});return true}
 function hub(){
  let l=level();if(load(l))return;let cat=catName(view.cat),rows=pool(l,cat),t=data(),s=t.session,n=rows.length;
  let knownMap=vocabMap();let modeRows=modes.map(([m,name,desc,icon])=>{let count=make(m,rows,10,knownMap).length;let badge=count?m==='match'||m==='memory'?count+' რაუნდი':count+' კითხვა':'ჯერ არ არის საკმარისი მასალა';return '<button class="row-btn tc-row" data-act="tc-start" data-mode="'+m+'" '+(count?'':'disabled')+'><span class="icon study-list-icon">'+png(icon,'compact-png')+'</span><span><b>'+name+'</b><small>'+desc+' · '+badge+'</small></span><span class="arrow">›</span></button>'}).join('');
  let options=[{name:'',label:'ყველა კატეგორია',total:BANK.counts[l]},...cats(l).map(c=>({name:c.name,label:c.name,total:c.levels[l]}))].map(c=>{let available=pool(l,c.name).length;return '<button class="tc-category-row '+(cat===c.name?'selected':'')+'" data-act="tc-category" data-category="'+esc(c.name)+'" aria-pressed="'+(cat===c.name)+'"><span class="tc-cat-icon">'+png('book','compact-png')+'</span><span class="tc-cat-name"><b>'+esc(c.label)+'</b><small>'+formatNum(available)+' / '+formatNum(c.total)+' ხელმისაწვდომი</small></span><i>'+(cat===c.name?'✓':'›')+'</i></button>'}).join('');
  shell(heading('ტესტები და სავარჯიშოები',l+' · ცოდნის პრაქტიკა')+colorIconIntro('test','შეამოწმე ცოდნა','ყოველი პასუხი გაძლიერებს.','cs-peach')+studyTabs(l)+ '<section class="study-intro tc-intro"><div class="tc-ready"><div><span class="kicker">ნასწავლი + გასამეორებელი</span><h2>'+formatNum(n)+' <small>ხელმისაწვდომი სიტყვა</small></h2></div>'+png('test','tc-ready-icon')+'</div><p class="sub">მხოლოდ მარტივი და საშუალო სიტყვები.</p><button class="tc-cat-toggle" id="tc-cat" data-act="tc-cat-toggle" aria-expanded="'+Boolean(view.catOpen)+'"><span><small>კატეგორია</small><b>'+esc(cat||'ყველა კატეგორია')+'</b></span><i>'+(view.catOpen?'⌃':'⌄')+'</i></button>'+(view.catOpen?'<div class="tc-cat-panel"><input class="search tc-cat-search" id="tcCatSearch" type="search" placeholder="კატეგორიის ძებნა" aria-label="კატეგორიის ძებნა"><div class="tc-cat-rows" role="region" aria-label="კატეგორიების ჩამონათვალი">'+options+'</div></div>':'')+'</section>'+(s&&!s.done?'<section class="card tc-resume"><h3>დაწყებული ტესტი</h3><p class="sub">'+esc(title(s.mode))+' · '+s.level+' · '+(s.index+1)+'/'+s.tasks.length+'</p>'+act('გაგრძელება','tc-resume','primary')+'</section>':'')+(state.sourceQuiz?'<div class="spaced">'+act('წინა ტესტის გაგრძელება','source-resume','secondary')+'</div>':'')+'<section class="section"><div class="heading"><h2>ტესტის ტიპები</h2><span class="pill">'+modes.length+'</span></div>'+modeRows+'</section><section class="section tc-more"><h2>დამატებითი პრაქტიკა</h2>'+v16TestLinks()+act('გრამატიკის წესები და სავარჯიშოები','nav','secondary','data-page="grammar-plus"')+'<div class="spaced">'+act('დონის შეფასება და გამოცდები','nav','secondary','data-page="exams"')+'</div><div class="spaced">'+act('გრამატიკული და დამატებითი პრაქტიკა','nav','secondary','data-page="practice-plus"')+'</div><div class="spaced">'+act('სიტყვების ინდივიდუალური სავარჯიშოები','study-entries','secondary','data-kind="exercise" data-level="'+l+'"')+'</div></section>'+(t.history.length?'<section class="card"><h3>ბოლო შედეგი</h3><p>'+esc(title(t.history[0].mode))+' · '+t.history[0].correct+'/'+t.history[0].total+'</p></section>':''),'home',false);
  let search=document.getElementById('tcCatSearch');if(search)search.addEventListener('input',()=>{let q=search.value.toLowerCase().trim();document.querySelectorAll('.tc-category-row').forEach(b=>b.hidden=!b.querySelector('b').textContent.toLowerCase().includes(q))});
 }
 function start(mode){let l=level(),cat=catName(view.cat),t=data(),tasks=make(mode,pool(l,cat));if(!tasks.length)return;if(t.session&&!t.session.done&&!confirm('დაწყებული ტესტი შეიცვალოს ახალი ტესტით?'))return;t.session={mode,level:l,cat,tasks,index:0,correct:0,answer:null,selected:[],pairs:[],first:null,tries:0,draft:'',done:false};save();setPage('test-run')}
 function session(){let s=data().session;return s&&Array.isArray(s.tasks)&&Array.isArray(s.pairs)&&Array.isArray(s.selected)&&Number.isInteger(s.index)?s:null}
 function score(s,q,correct){s.answer=correct;s.correct+=correct?1:0;state.practice=(state.practice||0)+1;let d=data(),mode=q.grammarMode||s.mode;const ids=q.kind==='match'?q.ids:q.kind==='memory'?[]:[q.ids[0]];for(let id of ids){const right=q.kind==='match'?!((s.wrongPairIds||[]).includes(id)):correct;if(!right){d.errors[id]=(Number(d.errors[id])||0)+1}else if(d.errors[id])delete d.errors[id];if(typeof observePractice==='function'){const direct=['choose-ka','choose-de','write-ka','write-de','dictation','listen','true-false','letters','match','mistakes'].includes(mode)||mode==='fill'&&byWord[id]&&E.textAnswerCorrect(q.expected,byWord[id].de);if(direct)observePractice(id,right,['write-de','dictation','mistakes','fill'].includes(mode)?'production':'recognition',s,'tc:'+s.index+':'+id)}else if(!right&&isLearned(id))markWord(id,'medium')}if(typeof GrammarV16!=='undefined')GrammarV16.recordTask(q.grammarMode||s.mode,q,s.lastAnswer,correct);if(typeof growthEvent==='function')growthEvent('answer',{id:'tc:'+s.mode+':'+q.ids[0]+':'+q.kind,correct});save();render()}
 const normalizeAnswer=x=>E.normalizeAnswer(x);
 function submit(s,q,value){if(s.answer!==null||!valid(q)||!clean(value))return;s.lastAnswer=value;score(s,q,E.textAnswerCorrect(value,q.expected)||(q.alternatives||[]).some(a=>E.textAnswerCorrect(value,a)))}
 function run(){
  let s=session();if(!s)return setPage('tests');if(s.done)return result(s);
  while(s.index<s.tasks.length&&s.answer===null&&!valid(s.tasks[s.index]))s.tasks.splice(s.index,1);
  let q=s.tasks[s.index];if(!q){return finish(s)}let done=s.answer!==null;
  let body=heading(title(s.mode),s.level+' · '+(s.index+1)+' / '+s.tasks.length)+bar(s.index/s.tasks.length*100)+'<section class="lesson-card tc-question">';
  if(q.kind==='match'||q.kind==='memory'){
   body+='<h2>'+(q.kind==='match'?'დააკავშირე წყვილები':'იპოვე ორი შესაბამისი ბარათი')+'</h2><p class="sub">'+s.pairs.length+' / '+q.pairs.length+' წყვილი</p>';
   if(q.kind==='match'){body+='<div class="tc-pair-grid"><div>'+q.pairs.map((p,i)=>act(esc(p.de),'tc-left','tc-pair '+(s.first===i?'selected':''), 'data-i="'+i+'" '+(s.pairs.includes(i)||done?'disabled':''))).join('')+'</div><div>'+q.order.map(i=>act(esc(q.pairs[i].ka),'tc-right','tc-pair','data-i="'+i+'" '+(s.pairs.includes(i)||done?'disabled':''))).join('')+'</div></div>'}
   else{body+='<div class="tc-memory">'+q.cards.map(i=>{let pair=Math.floor(i/2),open=s.pairs.includes(pair)||s.first===i||s.peek===i;return act(open?esc(q.pairs[pair][i%2?'ka':'de']):'?', 'tc-memory','tc-pair '+(open?'selected':''),'data-i="'+i+'" '+(s.pairs.includes(pair)||done||s.peek!=null?'disabled':''))}).join('')+'</div>'}
   if(s.feedback&&!done)body+='<p class="notice">'+esc(s.feedback)+'</p>';
  }else{
   body+='<h2>'+esc(q.prompt.replace(/^_+$/,'ჩაწერე შესაბამისი სიტყვა'))+'</h2>'+(q.hint?'<p class="tc-hint">'+esc(q.hint)+'</p>':'')+(q.audio?speak(q.audio,'primary','მოსმენა ♪'):'');
   if(q.kind==='choice')body+=q.options.map((x,i)=>act(esc(x),'tc-choice','option '+(done&&x===q.expected?'correct':''),'data-i="'+i+'" '+(done?'disabled':''))).join('');
   else if(q.kind==='tokens'){body+='<div class="tc-answer">'+esc(s.selected.map(i=>q.tokens[i]).join(q.join)||'…')+'</div><div class="tc-tokens">'+q.order.map(i=>act(esc(q.tokens[i]),'tc-token','tc-pair','data-i="'+i+'" '+(done||s.selected.includes(i)?'disabled':''))).join('')+'</div>'+(!done?act('გაუქმება','tc-undo','secondary',s.selected.length?'':'disabled')+act('შემოწმება','tc-submit','primary',s.selected.length===q.tokens.length?'':'disabled'):'')}
   else body+='<form id="tc-form"><label for="tc-input" class="tc-input-label">'+(q.lang==='ka'?'ქართული პასუხი':'გერმანული პასუხი')+'</label><input id="tc-input" class="search spaced" lang="'+(q.lang==='ka'?'ka':'de')+'" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="ჩაწერე სიტყვა" value="'+esc(s.draft||'')+'" '+(done?'disabled':'required')+'>'+(done?'':'<button class="primary spaced" type="submit">შემოწმება ✓</button>')+'</form>';
  }
  if(done)body+='<div class="feedback '+(s.answer?'':'bad')+'"><b>'+(s.answer?'სწორია! ✓':'კიდევ გაიმეორე')+'</b><p>'+esc(q.expected||'ყველა წყვილი დაკავშირებულია')+'</p>'+(q.sentenceVersion===15?'<p>'+esc(q.explain)+'</p>':'')+'</div>'+(typeof grammarAnswerFeedback==='function'&&s.lastAnswer!==undefined?grammarAnswerFeedback(q,s.lastAnswer):'')+act('შემდეგი →','tc-next','primary');
  body+='</section>'+act('ტესტებში დაბრუნება','tc-home','secondary');shell(body,'home',false);let f=document.getElementById('tc-form');if(f&&!done){let input=document.getElementById('tc-input');input.addEventListener('input',()=>{s.draft=input.value;save()});f.addEventListener('submit',e=>{e.preventDefault();submit(s,q,input.value)})}
 }
 function finish(s){s.done=true;let t=data();t.history.unshift({mode:s.mode,level:s.level,correct:s.correct,total:s.tasks.length,at:Date.now()});t.history=t.history.slice(0,50);save();result(s)}
 function result(s){shell(heading('შედეგი',title(s.mode))+'<section class="card tc-result">'+png('progress','result-png')+'<h2>'+s.correct+' / '+s.tasks.length+'</h2>'+bar(E.percent(s.correct,s.tasks.length))+'<p>'+E.percent(s.correct,s.tasks.length)+'% სწორი რაუნდი ან კითხვა</p>'+act('ტესტებში დაბრუნება','tc-home','primary')+'</section>','home',false)}
 function action(b){let a=b.dataset.act;if(!a?.startsWith('tc-'))return false;let s=session(),q=s?.tasks[s.index],i=Number(b.dataset.i);if(a==='tc-cat-toggle'){view.catOpen=!view.catOpen;render();return true}if(a==='tc-category'){view.cat=catName(b.dataset.category);view.catOpen=false;render();return true}if(a==='tc-start'){start(b.dataset.mode);return true}if(a==='tc-reload'){render();return true}if(a==='tc-resume'){if(s){s.peek=null;save();setPage('test-run')}return true}if(a==='tc-home'){setPage('tests',{level:s?.level||level(),cat:catName(s?.cat)});return true}if(!q)return true;if(a==='tc-next'&&s.answer!==null){s.index++;s.answer=null;s.selected=[];s.pairs=[];s.first=null;s.peek=null;s.tries=0;s.wrongPairIds=[];s.draft='';delete s.lastAnswer;s.feedback='';save();render();return true}if(s.answer!==null||!valid(q))return true;
  if(a==='tc-choice'&&q.options[i]!==undefined)submit(s,q,q.options[i]);
  if(a==='tc-token'&&q.tokens[i]!==undefined&&!s.selected.includes(i)){s.selected.push(i);save();render()}
  if(a==='tc-undo'){s.selected.pop();save();render()}
  if(a==='tc-submit'&&s.selected.length===q.tokens.length)submit(s,q,s.selected.map(k=>q.tokens[k]).join(q.join));
  if(a==='tc-left'&&!s.pairs.includes(i)){s.first=i;s.feedback='';save();render()}
  if(a==='tc-right'&&s.first!==null&&!s.pairs.includes(i)){if(s.first===i){s.pairs.push(i);s.feedback='სწორია!';s.first=null;if(s.pairs.length===q.pairs.length)score(s,q,s.tries===0);else{save();render()}}else{s.tries++;s.wrongPairIds=[...new Set([...(s.wrongPairIds||[]),q.ids[s.first]].filter(Boolean))];s.feedback='სცადე კიდევ';save();render()}}
  if(a==='tc-memory'&&s.peek==null&&!s.pairs.includes(Math.floor(i/2))){if(s.first===null){s.first=i;save();render()}else if(s.first!==i){if(Math.floor(s.first/2)===Math.floor(i/2)){s.pairs.push(Math.floor(i/2));s.first=null;if(s.pairs.length===q.pairs.length)score(s,q,s.tries===0);else{save();render()}}else{s.tries++;s.peek=i;render();setTimeout(()=>{s.peek=null;s.first=null;save();if(view.page==='test-run'&&session()===s)render()},650)}}}
  return true
 }
 return {hub,run,action,make,pool,modes,valid};
})();
