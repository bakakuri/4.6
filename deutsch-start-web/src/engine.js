(function(root){
  const E={};
  E.blank=()=>({version:4,completed:{},words:{},lesson:null,quiz:null,mistakes:{},practice:0,bankDays:{},bankSession:null,bankLevel:'A1',profile:{name:'',avatar:''},exerciseCursor:{},exerciseRuns:{},sourceQuiz:null,daily:{level:'A1',history:[],session:null,weekly:null},settings:{goal:10,theme:'light',accent:'sky'},growth:{days:{}},grammarPlus:{},practicePlus:{},testCenter:{},exams:{},lexicalV16:{},readingV16:{},assessmentV16:{},sentencePractice:{},audioTravel:{},grammarStudied:{},reminderStatus:null});
  E.normalize=function(input){let state=E.blank();if(!input||typeof input!=='object')return state;for(const k of ['completed','words','mistakes'])if(input[k]&&typeof input[k]==='object'&&!Array.isArray(input[k]))state[k]=input[k];state.lesson=input.lesson&&typeof input.lesson==='object'?input.lesson:null;state.quiz=input.quiz&&typeof input.quiz==='object'?input.quiz:null;state.practice=Math.max(0,Number(input.practice)||0);state.bankDays=input.bankDays&&typeof input.bankDays==='object'?input.bankDays:{};state.bankSession=input.bankSession&&typeof input.bankSession==='object'?input.bankSession:null;state.profile=input.profile&&typeof input.profile==='object'?{name:typeof input.profile.name==='string'?input.profile.name.slice(0,40):'',avatar:typeof input.profile.avatar==='string'&&input.profile.avatar.startsWith('data:image/jpeg;base64,')?input.profile.avatar:''}:state.profile;state.exerciseCursor=input.exerciseCursor&&typeof input.exerciseCursor==='object'?input.exerciseCursor:{};state.exerciseRuns=input.exerciseRuns&&typeof input.exerciseRuns==='object'?input.exerciseRuns:{};state.sourceQuiz=input.sourceQuiz&&typeof input.sourceQuiz==='object'?input.sourceQuiz:null;for(const k of ['daily','settings','growth','grammarPlus','practicePlus','testCenter','exams','lexicalV16','readingV16','assessmentV16','sentencePractice','audioTravel','grammarStudied'])if(input[k]&&typeof input[k]==='object'&&!Array.isArray(input[k]))state[k]=input[k];state.bankLevel=['A1','A2','B1','B2','C1','C2'].includes(input.bankLevel)?input.bankLevel:'A1';for(const w of Object.values(state.words))if(w&&typeof w==='object'&&!['hard','medium','easy'].includes(w.bucket))w.bucket=w.level>0?'easy':'medium';return state;};
  E.nextLesson=(lessons,state)=>lessons.find(l=>!state.completed[l.id])||null;
  E.allWords=lessons=>lessons.flatMap(l=>l.words.map(w=>({...w,lesson:l.id,day:l.day})));
  // Adaptive scheduling. Self-assessment controls the visible bucket; only scored
  // retrieval is evidence of mastery. Legacy due dates remain valid until revised.
  const DAY=86400000, RETENTION_DELAY=DAY, DUPLICATE_WINDOW=600000;
  const nonnegative=n=>Math.max(0,Number.isFinite(Number(n))?Number(n):0);
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const emptyMode=()=>({attempts:0,correct:0,retained:0,lapses:0,lastAttempt:0,lastCorrect:0,lastRetained:0,lastSession:'',recentSessions:[]});
  function modeEvidence(v){
    const o=emptyMode();if(!v||typeof v!=='object')return o;
    for(const k of ['attempts','correct','retained','lapses','lastAttempt','lastCorrect','lastRetained'])o[k]=nonnegative(v[k]);
    o.correct=Math.min(o.correct,o.attempts);o.retained=Math.min(o.retained,o.correct);o.lapses=Math.min(o.lapses,o.attempts);
    o.lastSession=typeof v.lastSession==='string'?v.lastSession:'';
    o.recentSessions=Array.isArray(v.recentSessions)?v.recentSessions.filter(x=>typeof x==='string').slice(-16):[];
    return o;
  }
  E.srsEvidence=function(record){
    const raw=record?.srs||{};
    return {version:1,recognition:modeEvidence(raw.recognition),production:modeEvidence(raw.production),
      stability:clamp(nonnegative(raw.stability)||1,0.125,120),lapses:nonnegative(raw.lapses),
      firstObserved:nonnegative(raw.firstObserved),lastObserved:nonnegative(raw.lastObserved),
      lastExposure:nonnegative(raw.lastExposure),selfGrades:nonnegative(raw.selfGrades),
      lastSelfGrade:nonnegative(raw.lastSelfGrade),due:nonnegative(record?.due)};
  };
  E.bucket=(word)=>word?.bucket||(word?(word.level>0?'easy':'medium'):'new');
  E.srsDue=(record,now=Date.now())=>!!record&&(E.bucket(record)==='hard'||!Number.isFinite(Number(record.due))||Number(record.due)<=now);
  E.srsRank=function(record,now=Date.now()){
    if(!record)return -Infinity;
    const ev=E.srsEvidence(record), bucket=E.bucket(record), elapsed=Math.max(0,now-(ev.lastExposure||record.last||now))/DAY;
    const overdue=Math.max(0,(now-ev.due)/DAY), forgetRisk=1-Math.exp(-elapsed/ev.stability);
    return (bucket==='hard'?3:bucket==='medium'?1:0)+forgetRisk*4+Math.log1p(overdue)*2+Math.min(ev.lapses,10)*0.15;
  };
  function interval(bucket,ev){
    if(bucket==='hard')return 0;
    if(bucket==='medium')return clamp(ev.stability*0.45,0.25,2);
    // A card marked easy starts conservatively. Large intervals are earned
    // through delayed, correctly scored retrieval, not repeated taps.
    const retained=ev.recognition.retained+ev.production.retained;
    return clamp(ev.stability*(retained?1:0.9),0.75,60);
  }
  function scheduled(old,ev,bucket,now,{seen=false}={}){
    const days=interval(bucket,ev);const due=now+Math.round(days*DAY);
    ev.due=due;
    return {...old,seen:nonnegative(old.seen)+(seen?1:0),level:bucket==='easy'?clamp(Math.ceil(Math.log2(days+1)),1,5):0,bucket,due,last:Math.max(nonnegative(old.last),now),srs:ev};
  }
  E.gradeWord=function(state,wordId,grade,now=Date.now()){
    const bucket=grade===true?'easy':grade===false?'hard':grade;
    if(!['hard','medium','easy'].includes(bucket)||!wordId)return null;
    const old=state.words[wordId]||{seen:0,level:0};
    const ev=E.srsEvidence(old);now=nonnegative(now);
    // Self grades adjust urgency, but cannot create correct/retained test evidence.
    if(bucket==='hard')ev.stability=Math.max(0.125,ev.stability*0.35);
    else if(bucket==='medium')ev.stability=Math.max(0.5,ev.stability*0.75);
    else if(!ev.selfGrades&&!ev.lastObserved)ev.stability=Math.max(1,ev.stability);
    else if(!ev.recognition.retained&&!ev.production.retained&&ev.lastExposure&&now-ev.lastExposure>=RETENTION_DELAY)ev.stability=Math.min(3,Math.max(1,ev.stability));
    ev.selfGrades++;ev.lastSelfGrade=Math.max(ev.lastSelfGrade,now);ev.lastExposure=Math.max(ev.lastExposure,now);
    return state.words[wordId]=scheduled(old,ev,bucket,now,{seen:true});
  };
  E.srsObserve=function(state,id,correct,mode='recognition',context={}){
    const old=state?.words?.[id];
    if(!old||typeof correct!=='boolean'||!['recognition','production'].includes(mode))return old||null;
    const now=nonnegative(context?.now??Date.now()),ev=E.srsEvidence(old),m=ev[mode];
    const sessionId=context?.sessionId==null?'':String(context.sessionId).slice(0,160);
    // At most one scored attempt per mode and word per session, including redos.
    if(sessionId?(m.lastSession===sessionId||m.recentSessions.includes(sessionId)):(m.attempts&&now-m.lastAttempt<DUPLICATE_WINDOW))return old;
    if((ev.lastExposure&&now<ev.lastExposure)||now<m.lastAttempt)return old;
    const elapsed=ev.lastExposure?Math.max(0,(now-ev.lastExposure)/DAY):0;
    const retained=correct&&!!ev.lastExposure&&now-ev.lastExposure>=RETENTION_DELAY;
    m.attempts++;m.lastAttempt=now;
    if(sessionId){m.lastSession=sessionId;m.recentSessions=[...m.recentSessions.filter(x=>x!==sessionId),sessionId].slice(-16);}
    if(correct){
      m.correct++;m.lastCorrect=now;
      if(retained){
        m.retained++;m.lastRetained=now;
        const difficulty=mode==='production'?1.2:1;
        const difficultyFactor=1/(1+Math.min(ev.lapses,12)*0.07);
        const gain=(1+Math.min(2.4,elapsed/Math.max(0.5,ev.stability))*.45*difficulty)*difficultyFactor;
        ev.stability=clamp(Math.max(1,ev.stability* Math.max(1.05,gain)),0.125,120);
      }else if(!ev.lastObserved){ev.stability=Math.max(0.5,ev.stability);}
    }else{
      // First failure is evidence, but a lapse is specifically failure after prior
      // success (including a previous recognition or production success).
      if(m.correct||ev.recognition.correct||ev.production.correct){
        m.lapses++;ev.lapses++;
      }
      ev.stability=clamp(ev.stability*0.40,0.125,120);
    }
    ev.firstObserved=ev.firstObserved||now;ev.lastObserved=now;ev.lastExposure=now;
    let bucket=E.bucket(old);
    if(!correct){
      const downgrade=context?.downgrade;
      if(downgrade==='hard')bucket='hard';
      else if(downgrade!=='none'&&bucket==='easy')bucket='medium';
    }
    return state.words[id]=scheduled(old,ev,bucket,now);
  };
  E.nextBankWords=(rows,state,limit=10)=>rows.filter(w=>!state.words[w.id]).slice(0,limit);
  E.bucketIds=(state,bucket,now=Date.now())=>Object.keys(state.words).filter(id=>bucket==='due'?E.srsDue(state.words[id],now):bucket==='all'||E.bucket(state.words[id])===bucket).sort((a,b)=>E.srsRank(state.words[b],now)-E.srsRank(state.words[a],now)||(state.words[a].due||0)-(state.words[b].due||0)||a.localeCompare(b));
  E.reviewWords=function(lessons,state,day=null,limit=10,now=Date.now()){let pool=E.allWords(lessons).filter(w=>state.words[w.id]&&(day===null?E.srsDue(state.words[w.id],now):w.day<day));return pool.sort((a,b)=>E.srsRank(state.words[b.id],now)-E.srsRank(state.words[a.id],now)||a.id.localeCompare(b.id)).slice(0,limit);};
  E.seedShuffle=function(arr,seed){let x=seed|0;let a=arr.slice();for(let i=a.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)|0;let j=(x>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a;};
  E.questions=function(lesson,all,weekly=false){let pool=weekly?E.allWords(all):lesson.words;let sampled=weekly?E.seedShuffle(pool,7001).slice(0,21):E.seedShuffle(lesson.words,lesson.day*701).slice(0,7);let qs=sampled.map((w,i)=>{let opts=E.seedShuffle([w.de,...E.seedShuffle(pool.filter(x=>x.de!==w.de),i+197).slice(0,3).map(x=>x.de)],i+41);return {id:`${w.id}-q`,q:`„${w.ka}“ გერმანულად`,options:opts,answer:opts.indexOf(w.de),explain:`${w.de} — ${w.ka}`,wordId:w.id};});let grammar=weekly?all.flatMap(l=>l.quiz.slice(0,1).map((q,i)=>({...q,id:`${l.id}-g${i}`}))):lesson.quiz.map((q,i)=>({...q,id:`${lesson.id}-g${i}`}));return [...qs,...grammar];};
  E.percent=(correct,total)=>total?Math.round(correct*100/total):0;
  // The lexical spelling must match; uppercase and punctuation are not scored.
  E.normalizeAnswer=value=>String(value??'').normalize('NFC').toLowerCase().replace(/\p{P}/gu,'').replace(/\s+/g,' ').trim();
  E.textAnswerCorrect=(value,expected)=>{const a=E.normalizeAnswer(value),b=E.normalizeAnswer(expected);return a.length>0&&a===b;};
  E.answerIsCorrect=(q,chosen)=>q.type==='fill'?E.textAnswerCorrect(chosen,q.answerText):chosen===q.answer;
  E.recordAnswer=function(state,q,chosen,now=Date.now(),context={}){let right=E.answerIsCorrect(q,chosen);state.practice++;
    if(!right){let old=state.mistakes[q.id]||{count:0};state.mistakes[q.id]={q,chosen,count:old.count+1,last:now};}
    else if(state.mistakes[q.id])delete state.mistakes[q.id];
    const id=Object.prototype.hasOwnProperty.call(context,'wordId')?context.wordId:q.wordId;
    if(id&&state.words[id]&&context.mode!=='none')E.srsObserve(state,id,right,context.mode||(q.type==='fill'?'production':'recognition'),{...context,now,downgrade:context.downgrade||'hard'});
    return right;};
  E.complete=function(state,id,correct,total,now=Date.now()){let score=E.percent(correct,total);if(score<70)return false;state.completed[id]={score,at:now};state.lesson=null;state.quiz=null;return true;};
  if(typeof module!=='undefined'&&module.exports)module.exports=E;else root.Engine=E;
})(typeof window!== 'undefined'?window:globalThis);
