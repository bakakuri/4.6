/* Independent practice: only learned and medium/review vocabulary. */
const PP = (() => {
  const title={dictation:'კარნახი',order:'წინადადების აწყობა',mistakes:'შეცდომებზე მუშაობა',assessment:'დონის შემაჯამებელი ტესტი'};
  const desc={dictation:'მოისმინე და დაწერე ნასწავლი გერმანული სიტყვა.',order:'ნასწავლი სიტყვებით ააწყვე გერმანული წინადადება.',mistakes:'შეცდომით დაწერილი სიტყვები სხვა ნასწავლ მაგალითებში.',assessment:'კითხვა, მოსმენა და წერა • სავარჯიშო, არა ოფიციალური გამოცდა'};
  let loading=new Set(), errors={}, notice='', replaceMode='';
  const normalize=v=>String(v??'').normalize('NFC').trim().replace(/\s+/g,' ');
  const lexical=v=>String(v??'').normalize('NFC').toLocaleLowerCase('de-DE').match(/[\p{L}\p{M}\p{N}]+/gu)||[];
  const known=(id)=>typeof isPracticeWord==='function'?isPracticeWord(id):['easy','medium'].includes(E.bucket(state.words[id]));
  const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const get=()=>{let p=state.practicePlus;if(!p||typeof p!=='object'||Array.isArray(p)) p=state.practicePlus={};p.level=LEVELS.includes(p.level)?p.level:state.bankLevel||LEVELS[0];if(!LEVELS.includes(p.level))p.level=LEVELS[0];p.mistakes=p.mistakes||{};p.history=Array.isArray(p.history)?p.history:[];return p;};
  const levelsFor=(level)=>[...new Set([level,...LEVELS.filter(l=>Object.keys(state.words).some(id=>BANK.ids[id]===l&&known(id)))])];
  const ready=level=>levelsFor(level).every(l=>loaded[l]);
  function ensure(level){
    if(loading.has(level)||ready(level))return;
    loading.add(level);delete errors[level];
    Promise.all(levelsFor(level).map(l=>loadLevel(l))).then(()=>{},()=>{errors[level]=true}).finally(()=>{loading.delete(level);if(view.page==='practice-plus'&&get().level===level)render()});
  }
  const pool=level=>(loaded[level]||[]).filter(w=>known(w.id)&&w.de&&w.ka);
  // Known phrases are matched as contiguous units, never as unrelated individual words.
  // Explicit lemma forms below are standard present-tense forms only. The learner
  // has learned the lemma; the inflected form is supplied as a tile, not a new spelling test.
  const verbForms={
    sein:'bin bist ist sind seid',haben:'habe hast hat haben habt',werden:'werde wirst wird werden werdet',
    können:'kann kannst können könnt',müssen:'muss musst müssen müsst',dürfen:'darf darfst dürfen dürft',
    sollen:'soll sollst sollen sollt',wollen:'will willst wollen wollt',mögen:'mag magst mögen mögt möchte möchtest möchten möchtet',
    kommen:'komme kommst kommt kommen',gehen:'gehe gehst geht gehen',wohnen:'wohne wohnst wohnt wohnen',
    lernen:'lerne lernst lernt lernen',sprechen:'spreche sprichst spricht sprechen sprecht',
    arbeiten:'arbeite arbeitest arbeitet arbeiten',machen:'mache machst macht machen',
    heißen:'heiße heißt heißen',wissen:'weiß weißt wissen wisst',kennen:'kenne kennst kennt kennen',
    finden:'finde findest findet finden',geben:'gebe gibst gibt geben gebt',nehmen:'nehme nimmst nimmt nehmen nehmt',
    fahren:'fahre fährst fährt fahren fahrt',essen:'esse isst essen esst',trinken:'trinke trinkst trinkt trinken',
    kaufen:'kaufe kaufst kauft kaufen',verkaufen:'verkaufe verkaufst verkauft verkaufen',
    brauchen:'brauche brauchst braucht brauchen',suchen:'suche suchst sucht suchen',
    sehen:'sehe siehst sieht sehen seht',lesen:'lese liest lesen lest',schreiben:'schreibe schreibst schreibt schreiben',
    hören:'höre hörst hört hören',fragen:'frage fragst fragt fragen',antworten:'antworte antwortest antwortet antworten',
    sagen:'sage sagst sagt sagen',bleiben:'bleibe bleibst bleibt bleiben',stehen:'stehe stehst steht stehen',
    sitzen:'sitze sitzt sitzen',liegen:'liege liegst liegt liegen',schlafen:'schlafe schläfst schläft schlafen schlaft',
    leben:'lebe lebst lebt leben',helfen:'helfe hilfst hilft helfen helft',verstehen:'verstehe verstehst versteht verstehen',
    glauben:'glaube glaubst glaubt glauben',denken:'denke denkst denkt denken',lieben:'liebe liebst liebt lieben',
    gefallen:'gefalle gefällst gefällt gefallen gefallt',kosten:'koste kostest kostet kosten',zahlen:'zahle zahlst zahlt zahlen',
    spielen:'spiele spielst spielt spielen',warten:'warte wartest wartet warten',öffnen:'öffne öffnest öffnet öffnen',
    schließen:'schließe schließt schließen',schicken:'schicke schickst schickt schicken',
    zeigen:'zeige zeigst zeigt zeigen',erklären:'erkläre erklärst erklärt erklären',erzählen:'erzähle erzählst erzählt erzählen',
    entscheiden:'entscheide entscheidest entscheidet entscheiden',erhalten:'erhalte erhältst erhält erhalten erhaltet',
    erwarten:'erwarte erwartest erwartet erwarten',benutzen:'benutze benutzt benutzen',passieren:'passiere passierst passiert passieren',
    versuchen:'versuche versuchst versucht versuchen',bestehen:'bestehe bestehst besteht bestehen',
    gehören:'gehöre gehörst gehört gehören',betreffen:'betreffe betriffst betrifft betreffen betrefft'
  };
  const finite=new Set(Object.entries(verbForms).flatMap(([k,v])=>v.split(' ')));
  function sentenceTokens(v){return String(v??'').normalize('NFC').match(/[\p{L}\p{M}\p{N}]+(?:[-’'][\p{L}\p{M}\p{N}]+)*/gu)||[]}
  const sentenceKey=v=>sentenceTokens(v).map(x=>x.toLocaleLowerCase('de-DE')).join(' ');
  function sentenceIndex(){
    const units=new Map(), formHints=new Map();
    const add=(words,w,hint='')=>{let k=sentenceKey(words);if(!k)return;let a=units.get(k)||[];if(!a.includes(w.id))a.push(w.id);units.set(k,a);if(hint)formHints.set(k,hint)};
    let longest=1;
    for(let l of LEVELS)for(let w of loaded[l]||[]){
      if(!known(w.id)||!w.de)continue;
      let k=sentenceKey(w.de);
      // A multi-word phrase only covers that complete phrase. A noun's bare
      // head and source-confirmed simple plural are also the learned lexeme.
      add(w.de,w);longest=Math.max(longest,k.split(' ').length);
      if(w.posCode==='noun'){
        const head=w.de.match(/^(der|die|das)\s+([^/;,(]+)/u);
        if(head&&sentenceTokens(head[2]).length===1)add(head[2],w);
        const pl=String(w.plural||'').trim();
        if(/^die\s+[\p{L}\p{M}’'-]+$/u.test(pl)){add(pl,w,'მრავლობითი: '+w.de+' → '+pl);add(pl.replace(/^die\s+/,''),w,'მრავლობითი: '+w.de+' → '+pl)}
      }
      if(w.posCode==='verb'&&verbForms[k]){
        for(let form of verbForms[k].split(' '))add(form,w,form===k?'':w.de+' → '+form);
      }
    }
    return {units,formHints,longest};
  }
  function sentenceCoverage(tokens,index){
    const lower=tokens.map(x=>x.toLocaleLowerCase('de-DE')), memo=new Map();
    function go(i){
      if(i===lower.length)return [];
      if(memo.has(i))return memo.get(i);
      for(let j=Math.min(lower.length,i+index.longest);j>i;j--){
        const key=lower.slice(i,j).join(' '),ids=index.units.get(key);
        if(!ids?.length)continue;
        const rest=go(j);
        if(rest){let found=[{ids,key},...rest];memo.set(i,found);return found}
      }memo.set(i,null);return null;
    }
    return go(0);
  }
  const semanticReject=/[„“”«»"]|(?:\b(?:das wort|der begriff|das verb|die präposition|das fragewort|die ordnungszahl|satzteile|einem nomen|auf georgisch)\b)|(?:^wie (?:benutzt|verwendet) man\b)|(?:^bitte sagen sie:)/iu;
  function sentenceCandidates(w,index=sentenceIndex()){
    const results=[],seen=new Set();
    if(!known(w.id))return results;
    for(let i=0;i<(w.examples||[]).length;i++){
      const ex=w.examples[i],de=normalize(ex.de),ka=normalize(ex.ka),tokens=sentenceTokens(de),key=sentenceKey(de);
      if(typeof LexicalQCV19!=='undefined'&&!LexicalQCV19.isPracticeExample(ex))continue;
      if(!de||!ka||tokens.length<3||tokens.length>12||!/[.!?]$/u.test(de)||semanticReject.test(de)||seen.has(key))continue;
      // A finite verb is required to exclude greetings and nominal fragments.
      // Source examples are not generated text; conservative lexical checks
      // deliberately reject a candidate if any of its words is unaccounted for.
      if(!tokens.some(t=>finite.has(t.toLocaleLowerCase('de-DE'))))continue;
      const coverage=sentenceCoverage(tokens,index);if(!coverage||!coverage.some(x=>x.ids.includes(w.id)))continue;
      seen.add(key);
      const hints=[...new Set(coverage.map(x=>index.formHints.get(x.key)).filter(Boolean))];
      results.push({...ex,i,de,ka,tokens,dependencies:coverage.map(x=>x.ids),hints});
    }
    return results;
  }
  const tokenOwners=()=>{let index=new Map();for(let l of LEVELS)for(let w of loaded[l]||[])if(known(w.id))for(let token of new Set(lexical(w.de))){let ids=index.get(token)||[];ids.push(w.id);index.set(token,ids)}return index};
  const knownTokens=()=>new Set(tokenOwners().keys());
  const deps=text=>{let index=tokenOwners();return [...new Set(lexical(text))].map(t=>index.get(t)||[])};
  function examples(w,tokens){
    return (w.examples||[]).map((ex,i)=>({...ex,i})).filter(ex=>(typeof LexicalQCV19==='undefined'||LexicalQCV19.isPracticeExample(ex))&&ex.de&&ex.ka&&lexical(ex.de).length>1&&lexical(ex.de).every(t=>tokens.has(t))&&String(ex.de).trim().split(/\s+/).length>1);
  }
  function sentenceExplanation(ex){
    if(ex.hints?.length)return 'სიტყვის ფორმები: '+ex.hints.join(' · ');
    return 'დააკვირდი ნიმუშის სიტყვათა რიგს. იგივე წინადადება ხმამაღლა გაიმეორე.';
  }
  const audioReady=()=>{
    if(window.DeutschNative) {try{return typeof DeutschNative.speak==='function'&&(typeof DeutschNative.isSpeechReady!=='function'||DeutschNative.isSpeechReady())}catch{return false}}
    return 'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
  };
  function say(text,mode='normal'){
    if(!audioReady()){notice='გერმანული ხმა ხელმისაწვდომი არ არის. შეამოწმე ტელეფონის ტექსტის ხმოვანი გამომთქმელის პარამეტრები.';render();return}
    if(!window.TTSV16?.play(text,mode)){notice='ხმის დაკვრა ვერ მოხერხდა. სცადე ხელახლა.';render()}
  }
  function orderTask(w,ex){
    const words=ex.tokens;
    let order=shuffle(words.map((_,i)=>i));
    if(order.map(i=>words[i]).join(' ')===words.join(' ')){
      const j=words.findIndex(x=>x!==words[0]);if(j>0)[order[0],order[j]]=[order[j],order[0]];
    }
    return{kind:'order',id:w.id,example:ex.i,prompt:ex.ka,expected:normalize(ex.de),words,order,dependencies:ex.dependencies,explain:sentenceExplanation(ex),sentenceVersion:15};
  }
  const spellingTask=(w,kind)=>({kind,id:w.id,expected:normalize(w.de),prompt:kind==='dictation'?'':w.ka,explain:w.ka});
  const readTask=(w,words,index)=>{
    let ex=sentenceCandidates(w,index)[0], prompt=ex?.de||w.de, target=ex?.ka||w.ka;
    let others=shuffle(words.filter(o=>o.id!==w.id)).map(o=>ex?(sentenceCandidates(o,index)[0]?.ka||o.ka):o.ka);
    let options=shuffle([target,...[...new Set(others.filter(x=>x!==target))].slice(0,3)]);
    return options.length>=2?{kind:'reading',id:w.id,example:ex?.i,prompt,expected:target,options,dependencies:ex?.dependencies||[[w.id]]}:null;
  };
  function mistakeItems(p,level){
    const own=Object.entries(p.mistakes).filter(([id])=>BANK.ids[id]===level&&known(id));
    // Legacy incorrect answers are considered only if the underlying word has since been mastered.
    for(const [,m] of Object.entries(state.mistakes||{})){const id=m?.q?.wordId;if(id&&BANK.ids[id]===level&&known(id)&&!own.some(([x])=>x===id))own.push([id,{lastExample:null,legacy:true}])}
    return own;
  }
  function build(mode,level){
    let words=shuffle(pool(level)),p=get();
    if(mode==='dictation')return words.slice(0,10).map(w=>spellingTask(w,'dictation'));
    if(mode==='order'){
      let index=sentenceIndex(),seen=new Set(),tasks=[];
      for(let w of words){for(let ex of shuffle(sentenceCandidates(w,index))){let key=sentenceKey(ex.de);if(seen.has(key))continue;seen.add(key);tasks.push(orderTask(w,ex));if(tasks.length>=10)return tasks}}
      return tasks;
    }
    if(mode==='mistakes'){const index=sentenceIndex();return mistakeItems(p,level).flatMap(([id,m])=>{
      let w=words.find(x=>x.id===id);if(!w)return[];
      // Retry with a genuinely different source example, not generated new words.
      let ex=shuffle(sentenceCandidates(w,index).filter(e=>e.i!==m.lastExample))[0];return ex?[orderTask(w,ex)]:[];
    }).slice(0,10);}
    if(mode==='assessment'){
      if(words.length<3||new Set(words.map(w=>w.ka)).size<2)return[];
      let tasks=[],index=sentenceIndex();
      for(let i=0;i<Math.min(3,words.length);i++){
        const reading=readTask(words[i],words,index);if(!reading)return[];
        tasks.push(reading,spellingTask(words[(i+1)%words.length],'dictation'),spellingTask(words[(i+2)%words.length],'writing'));
      }return tasks;
    }return[];
  }
  const sessionValid=s=>s&&Array.isArray(s.tasks)&&s.tasks.length>0&&s.tasks.every(t=>known(t.id)&&(!Array.isArray(t.dependencies)||t.dependencies.every(ids=>Array.isArray(ids)&&ids.some(known)))&&(t.kind!=='order'||t.sentenceVersion===15));
  const buttons=(p)=>Object.keys(title).map(k=>{
    let icon={dictation:'audio',order:'grammar',mistakes:'mistake',assessment:'test'}[k];
    return `<button class="pp-mode" data-act="pp-start" data-mode="${k}">${png(icon,'pp-icon')}<span><b>${title[k]}</b><small>${desc[k]}</small></span><i>›</i></button>`
  }).join('');
  function home(p){
    let pendingText=loading.has(p.level)?'<p class="notice">იტვირთება სიტყვები…</p>':errors[p.level]?`<p class="notice">მასალა ვერ ჩაიტვირთა. ${act('ხელახლა','pp-retry','ghost')}</p>`:'';
    if(!ready(p.level)&&!errors[p.level])ensure(p.level);
    let count=ready(p.level)?pool(p.level).length:'…';
    shell(heading('სავარჯიშოები','ნასწავლი და გასამეორებელი სიტყვები')+`<section class="card pp-status"><div class="pp-levels">${LEVELS.map(l=>act(l,'pp-level',l===p.level?'pp-level current':'pp-level',`data-level="${l}"`)).join('')}</div><strong>${count} ხელმისაწვდომი სიტყვა</strong><small>„მარტივად“ ან „საშუალოდ“ მონიშნული სიტყვები ავტომატურად იხსნება სავარჯიშოებში.</small>${pendingText}</section>${notice?`<p class="notice">${esc(notice)}</p>`:''}${replaceMode?act('ახალი სავარჯიშოს დაწყება','pp-replace','ghost',`data-mode="${replaceMode}"`):''}${sessionValid(p.session)&&!p.session.done?`<section class="card pp-status"><strong>დაწყებული სავარჯიშო</strong><small>${title[p.session.mode]} • ${p.session.level} • ${p.session.index+1}/${p.session.tasks.length}</small>${act('გაგრძელება','pp-resume','primary')}</section>`:''}<div class="pp-modes">${buttons(p)}</div>${p.history.length?`<section class="card pp-status"><strong>ბოლო შედეგი</strong><small>${esc(p.history[0].level)} · ${esc(title[p.history[0].mode])} · ${p.history[0].correct}/${p.history[0].total}</small></section>`:''}`,'home');
  }
  function run(p,s){
    if(s.done){result(s);return}
    if(!sessionValid(s)){p.session=null;p.open=false;save();notice='სიტყვების სტატუსი შეიცვალა. თავიდან დაიწყე სავარჯიშო.';home(p);return}
    let t=s.tasks[s.index];if(!t){finish(p,s);return}
    let answer=s.answer, answered=answer!==null&&answer!==undefined, isOrder=t.kind==='order',selected=s.selected||[],prompt=t.kind==='dictation'?'მოისმინე და დაწერე გერმანულად.':t.kind==='writing'?'დაწერე გერმანულად:':t.kind==='reading'?'აირჩიე სწორი ქართული მნიშვნელობა:':'ააწყვე გერმანული ნიმუში:';
    let body=heading(title[s.mode],s.level+' • '+(s.index+1)+' / '+s.tasks.length)+`<section class="card pp-status">${bar(Math.round(s.index/s.tasks.length*100))}<p class="sub">${prompt}</p>${t.prompt?`<h2 class="pp-prompt">${esc(t.prompt)}</h2>`:''}${t.kind==='dictation'?`<div class="pp-listen">${act('♪ მოსმენა','pp-listen','primary')}${act('ნელა · 0.65×','pp-listen-slow','secondary')}</div>`:''}${notice?`<div class="notice">${esc(notice)}</div>`:''}`;
    if(isOrder){
      body+=`<div class="pp-order-meta"><span>შერჩეული სიტყვები</span><strong>${selected.length}/${t.words.length}</strong></div><div class="pp-answer" aria-label="არჩეული სიტყვები">${selected.length?selected.map((i,pos)=>answered?`<span>${esc(t.words[i])}</span>`:act(esc(t.words[i]),'pp-remove','pp-picked',`data-i="${i}" aria-label="${esc(t.words[i])}: ამოღება"`)).join(''):'<small>დააჭირე სიტყვებს სწორი თანმიმდევრობით</small>'}</div><div class="pp-order-meta"><span>სიტყვების ბანკი</span><small>↕</small></div><div class="pp-tokens">${t.order.map(i=>act(esc(t.words[i]),'pp-token','pp-token',`data-i="${i}" ${answered||selected.includes(i)?'disabled':''}`)).join('')}</div>${!answered?act('გასუფთავება','pp-clear','ghost',selected.length?'':'disabled'):''}`;

    }else if(t.kind==='reading'){
      body+=`<div class="pp-options">${t.options.map((o,i)=>act(esc(o),'pp-choice','pp-option'+(answered&&o===t.expected?' right':answered&&o===answer?' wrong':''),`data-i="${i}" ${answered?'disabled':''}`)).join('')}</div>`;
    }else {
      body+=`<label class="pp-input-label" for="pp-input">გერმანული პასუხი</label><input id="pp-input" class="pp-input" autocapitalize="off" autocomplete="off" spellcheck="false" lang="de" value="${esc(answered?answer:s.draft||'')}" ${answered?'disabled':''}/>`;
    }
    if(answered){
      let correct=E.textAnswerCorrect(answer,t.expected);
      body+=`<div class="pp-feedback ${correct?'right':'wrong'}" role="status"><b>${correct?'სწორია!':isOrder?'ნიმუშისგან განსხვავებული რიგია':'ჯერ გავიმეოროთ'}</b>${isOrder?`<span>ნიმუში: <strong lang="de">${esc(t.expected)}</strong></span><span>${esc(t.prompt)}</span>${audioReady()?TTSV16.buttons(t.expected,{className:'speech',label:'ნიმუშის მოსმენა'}):''}`:`<span>${correct?'':('სწორი პასუხი: '+esc(t.expected))}</span>`}${t.explain?`<small>${esc(t.explain)}</small>`:''}${isOrder&&!correct?'<small>სხვა გრამატიკული წყობაც შეიძლება სწორი იყოს; აქ წყაროს კონკრეტულ ნიმუშს ვაწყობთ.</small>':''}</div>${act(s.index+1===s.tasks.length?'შედეგის ნახვა':'შემდეგი','pp-next','primary')}`;
    }else if(t.kind!=='reading'){body+=act('შემოწმება','pp-submit','primary',isOrder&&selected.length!==t.words.length?'disabled':'')}
    body+=`</section>${act('სავარჯიშოებში დაბრუნება','pp-home','ghost')}`;
    shell(body,'home');
    let input=document.getElementById('pp-input');if(input&&!answered){input.addEventListener('input',()=>{s.draft=input.value;save()});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit(p,s,input.value)}})}
  }
  function submit(p,s,value){
    if(s.answer!==null&&s.answer!==undefined)return;
    const t=s.tasks[s.index];if(!t||!known(t.id)||!String(value??'').trim())return;
    let answer=normalize(value),correct=E.textAnswerCorrect(answer,t.expected);s.answer=answer;s.draft='';s.correct+=correct?1:0;if(typeof observePractice==='function'&&['writing','dictation'].includes(t.kind))observePractice(t.id,correct,'production',s,'pp:'+s.index);state.practice=(state.practice||0)+1;if(typeof growthEvent==='function')growthEvent('answer',{id:'pp:'+s.mode+':'+t.id+':'+t.kind,correct});
    if(!correct){let m=p.mistakes[t.id]||{count:0};p.mistakes[t.id]={count:m.count+1,lastExample:t.example??null,at:Date.now()}}
    else if(s.mode==='mistakes'){delete p.mistakes[t.id];for(let [id,m] of Object.entries(state.mistakes||{}))if(m?.q?.wordId===t.id)delete state.mistakes[id]}
    save();render();
  }
  function finish(p,s){s.done=true;p.history.unshift({mode:s.mode,level:s.level,correct:s.correct,total:s.tasks.length,at:Date.now()});p.history=p.history.slice(0,50);save();render()}
  function result(s){shell(heading('შედეგი',title[s.mode]+' • '+s.level)+`<section class="card pp-status pp-result">${png('progress','pp-big-icon')}<h2>${s.correct} / ${s.tasks.length}</h2>${bar(Math.round(s.correct/s.tasks.length*100))}<p>${Math.round(s.correct/s.tasks.length*100)}% სწორი პასუხი</p>${s.mode==='assessment'?'<small>ეს სავარჯიშო არ განსაზღვრავს ოფიციალურ CEFR დონეს.</small>':''}${act('დაბრუნება','pp-home','primary')}${act('შეცდომებზე მუშაობა','pp-start','ghost','data-mode="mistakes"')}</section>`,'review')}
  function page(){let p=get(),s=p.session;if(p.open&&s)run(p,s);else home(p)}
  function action(b){
    let a=b.dataset.act;if(!a?.startsWith('pp-'))return false;
    let p=get(),s=p.session;notice='';replaceMode='';
    switch(a){
      case 'pp-level':if(LEVELS.includes(b.dataset.level)){p.level=b.dataset.level;p.open=false;save();render()}break;
      case 'pp-retry':delete errors[p.level];ensure(p.level);render();break;
      case 'pp-home':p.open=false;save();render();break;
      case 'pp-resume':if(sessionValid(s)){p.open=true;save();render()}break;
      case 'pp-start':case 'pp-replace':{
        let mode=b.dataset.mode;if(!title[mode])break;
        if(!ready(p.level)){ensure(p.level);notice='ჯერ სიტყვების ჩატვირთვას დაელოდე.';render();break}
        if((mode==='dictation'||mode==='assessment')&&!audioReady()){notice='გერმანული ხმა არ არის მზად. ჩართე გერმანული ტექსტის ხმოვანი გამომთქმელი და სცადე თავიდან.';render();break}
        const tasks=build(mode,p.level);
        if(!tasks.length){notice=mode==='mistakes'?'შეცდომებისთვის ჯერ არ არის ახალი მაგალითი ნასწავლი და გასამეორებელი სიტყვებით. ისწავლე მეტი სიტყვა.':mode==='order'?'ჯერ არ გაქვს საკმარისი ნასწავლი სიტყვა სრული წინადადებისთვის.':mode==='assessment'?'ტესტისთვის საჭიროა მინიმუმ 3 ნასწავლი სიტყვა განსხვავებული მნიშვნელობებით.':'ჯერ მონიშნე რამდენიმე სიტყვა „მარტივად“.';
          render();break}
        if(s&&!s.done&&p.open===false&&sessionValid(s)&&a!=='pp-replace'){replaceMode=mode;notice='დაწყებული სავარჯიშო ჯერ არ დასრულებულა. შეგიძლია გააგრძელო ან ახალი დაიწყო.';render();break}
        p.session={mode,level:p.level,tasks,index:0,correct:0,answer:null,selected:[],draft:'',done:false};p.open=true;save();render();break}
      case 'pp-listen':case 'pp-listen-slow':if(s&&s.tasks[s.index]?.kind==='dictation')say(s.tasks[s.index].expected,a==='pp-listen-slow'?'slow':'normal');break;
      case 'pp-token':if(s&&s.answer===null&&s.tasks[s.index]?.kind==='order'){let i=Number(b.dataset.i),t=s.tasks[s.index];if(Number.isInteger(i)&&i>=0&&i<t.words.length&&!s.selected.includes(i)){s.selected.push(i);save();render()}}break;
      case 'pp-undo':if(s&&s.answer===null){s.selected.pop();save();render()}break;
      case 'pp-remove':if(s&&s.answer===null){let i=Number(b.dataset.i);s.selected=s.selected.filter(j=>j!==i);save();render()}break;
      case 'pp-clear':if(s&&s.answer===null){s.selected=[];save();render()}break;
      case 'pp-listen-model':if(s&&s.answer!==null&&s.tasks[s.index]?.kind==='order')say(s.tasks[s.index].expected);break;
      case 'pp-choice':if(s&&s.tasks[s.index]?.kind==='reading'){let t=s.tasks[s.index],i=Number(b.dataset.i);if(Number.isInteger(i)&&t.options[i]!==undefined)submit(p,s,t.options[i])}break;
      case 'pp-submit':if(s){let t=s.tasks[s.index];if(!t)break;const value=t.kind==='order'?(s.selected.length===t.words.length?s.selected.map(i=>t.words[i]).join(' '):''):document.getElementById('pp-input')?.value;submit(p,s,value)}break;
      case 'pp-next':if(s&&s.answer!==null){s.index++;if(s.index>=s.tasks.length)finish(p,s);else{s.answer=null;s.selected=[];s.draft='';save();render()}}break;
    }return true
  }
  return{page,action,build,pool,examples,lexical,sessionValid,sentenceIndex,sentenceCandidates,sentenceExplanation};
})();
function practicePlusPage(){PP.page()}
function practicePlusAction(button){return PP.action(button)}
