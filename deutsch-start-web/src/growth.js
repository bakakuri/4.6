'use strict';
// Local calendar dates: do not use UTC ISO slicing for streaks or goals.
function growthDay(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function growthOffset(day,n){let [y,m,d]=day.split('-').map(Number);return growthDay(new Date(y,m-1,d+n,12))}
function growthInit(){
 let s=state.settings;if(!s||typeof s!=='object'||Array.isArray(s))s=state.settings={};
 s.goal=10;
 s.theme='light';s.accent='sky';
 if(!state.growth||typeof state.growth!=='object'||Array.isArray(state.growth))state.growth={days:{}};
 if(!state.growth.days||typeof state.growth.days!=='object'||Array.isArray(state.growth.days))state.growth.days={};
 document.documentElement.dataset.theme=s.theme;document.documentElement.dataset.accent=s.accent;
 document.documentElement.style.colorScheme=s.theme;
}
function growthRecord(day){let d=state.growth.days[day];if(!d||typeof d!=='object'||Array.isArray(d))d=state.growth.days[day]={};for(let k of ['grade','answer','daily','new','review','reviewEvidence'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};return d}
// Canonical IDs, never written German text, identify vocabulary entries.
function growthCanon(id){return String(typeof canonicalId==='function'?canonicalId(id):id)}
function growthWordKeys(id){
 const canon=growthCanon(id),ids=new Set([String(id),canon]);
 if(typeof aliases!=='undefined')for(const [a,b] of Object.entries(aliases))if(b===canon)ids.add(a);
 return [...ids];
}
// Must be called BEFORE gradeWord mutates state. Old grade logs indicate prior exposure,
// but contain no reliable first-introduction date: never infer a new-word event from them.
function growthWasIntroduced(id){
 const keys=growthWordKeys(id);
 if(keys.some(k=>Object.prototype.hasOwnProperty.call(state.words||{},k)))return true;
 return Object.values(state.growth?.days||{}).some(d=>keys.some(k=>Object.prototype.hasOwnProperty.call(d?.grade||{},'id:'+k)||d?.new?.['id:'+k]===true));
}
function growthEvent(kind,details={}){
 if(!['grade','answer','daily','new','review'].includes(kind))return false;
 if(details.id===undefined||details.id===null||String(details.id).trim()==='')return false;
 growthInit();const day=growthDay(),d=growthRecord(day),id='id:'+(['grade','new','review'].includes(kind)?growthCanon(details.id):String(details.id)),present=Object.prototype.hasOwnProperty.call(d[kind],id);
 // Classification does not reward XP or add duplicate activity timing. A word introduced
 // today remains a new word today even if then repeated; known older words are reviews.
 if(kind==='new'||kind==='review'){
  const scored=kind==='review'&&details.scored===true&&growthWordKeys(details.id).some(k=>Object.prototype.hasOwnProperty.call(state.words||{},k));if(present||(!Object.prototype.hasOwnProperty.call(d.grade,id)&&!scored)||d.new[id]===true)return false;if(scored)d.reviewEvidence[id]=true;
  if(kind==='new'){
   if(Object.entries(state.growth.days).some(([date,log])=>date!==day&&growthWordKeys(details.id).some(k=>log?.new?.['id:'+k]===true||Object.prototype.hasOwnProperty.call(log?.grade||{},'id:'+k))))return false;
   delete d.review[id];
  }
  d[kind][id]=true;return true;
 }
 // One reward for one real word, question or lesson on a local date; repeated attempts
 // update latest grade but cannot inflate XP. First answer contributes to accuracy.
 if(present){if(kind==='grade')d.grade[id]=String(details.bucket||'seen');return false}
 if(kind==='grade')d.grade[id]=String(details.bucket||'seen');
 if(kind==='answer')d.answer[id]=details.correct===true;
 if(kind==='daily')d.daily[id]=true;
 const t=Date.now(),gap=t-Number(d.last||0);
 if(gap>0&&gap<=300000)d.activeMs=Math.max(0,Number(d.activeMs)||0)+gap;
 d.last=t;return true;
}
function growthCounts(d={}){
 if(!d||typeof d!=='object'||Array.isArray(d))d={};
 const entries=k=>Object.values(d[k]&&typeof d[k]==='object'?d[k]:{});
 const grades=entries('grade').length,answered=entries('answer').filter(x=>typeof x==='boolean'),correct=answered.filter(x=>x===true).length,lessons=entries('daily').filter(x=>x===true).length;
 const classified=k=>new Set(Object.entries(d[k]&&typeof d[k]==='object'?d[k]:{}).filter(([id,v])=>v===true&&(Object.prototype.hasOwnProperty.call(d.grade||{},id)||k==='review'&&d.reviewEvidence?.[id]===true)).map(([id])=>growthCanon(id.replace(/^id:/,''))));
 const newIds=classified('new'),reviewIds=classified('review');
 for(const id of newIds)reviewIds.delete(id);
 return {grades,newWords:newIds.size,reviewWords:reviewIds.size,unclassifiedWords:Math.max(0,grades-newIds.size-[...reviewIds].filter(id=>Object.prototype.hasOwnProperty.call(d.grade||{},'id:'+id)).length),answers:answered.length,correct,lessons,xp:grades*5+correct*10+lessons*25,ms:Math.max(0,Number(d.activeMs)||0)}
}
function growthStats(){
 growthInit();const today=growthDay(),days=state.growth.days,dates=Object.keys(days).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&k<=today&&growthCounts(days[k]).grades+growthCounts(days[k]).answers+growthCounts(days[k]).lessons>0).sort();
 const valid=new Set(dates);let streak=0,tail=valid.has(today)?today:growthOffset(today,-1);
 while(valid.has(tail)){streak++;tail=growthOffset(tail,-1)}
 let longest=0,run=0,previous='';
 for(const day of dates){run=(previous&&growthOffset(previous,1)===day)?run+1:1;longest=Math.max(longest,run);previous=day}
 const sum=arr=>arr.reduce((s,d)=>{for(const k in s)s[k]+=d[k]||0;return s},{grades:0,newWords:0,reviewWords:0,unclassifiedWords:0,answers:0,correct:0,lessons:0,xp:0,ms:0});
 const week=Array.from({length:7},(_,i)=>{const date=growthOffset(today,i-6);return{date,...growthCounts(days[date])}});
 return {today:growthCounts(days[today]),week,weekly:sum(week),total:sum(dates.map(date=>growthCounts(days[date]))),streak,longest};
}
function growthSummary(){
 const g=growthStats(),goal=state.settings.goal,done=g.today.newWords,p=Math.round(done/goal*100);
 return `<section class="section growth-summary"><div class="card"><div class="growth-head"><div class="growth-symbol">${png('progress','growth-icon')}</div><div><h2>დღიური მიზანი</h2><p class="sub">${Math.min(done,goal)} / ${goal} ახალი სიტყვა</p></div><strong class="growth-xp">${g.today.xp} XP</strong></div>${bar(Math.min(100,p))}<div class="growth-bottom"><span>სერია · ${g.streak} დღე</span>${act('მიზანი და სტატისტიკა ›','nav','growth-link','data-page="growth"')}</div></div></section>`
}
function growthPanels(){
 const g=growthStats();
 const medals=[
 ['პირველი ნაბიჯი','შეაფასე პირველი სიტყვა',g.total.grades>=1],
 ['სამი დღე','ისწავლე ზედიზედ 3 დღე',g.longest>=3],
 ['კვირის ჩემპიონი','ისწავლე ზედიზედ 7 დღე',g.longest>=7],
 ['სიტყვების ოსტატი','შეაგროვე 500 XP',g.total.xp>=500],
 ['ზუსტი პასუხი','25 სწორი პასუხი',g.total.correct>=25],
 ['გაკვეთილის ოსტატი','დაასრულე 10 დღიური გაკვეთილი',g.total.lessons>=10]];
 return `<section class="section card growth-panel profile-daily"><div class="growth-head"><div class="growth-symbol">${png('star','growth-icon')}</div><div><h2>დღიური მიზანი</h2><p class="sub">ყოველდღე 10 ახალი სიტყვა</p></div><strong class="growth-xp">${Math.min(g.today.newWords,10)} / 10</strong></div>${bar(Math.min(100,Math.round(g.today.newWords/10*100)))}<p class="sub">${g.today.newWords} ახალი · ${g.today.reviewWords} გამეორებული სიტყვა დღეს</p>${g.today.unclassifiedWords?'<p class="sub">ძველი ჩანაწერები: '+g.today.unclassifiedWords+' შეფასება (ახალ სიტყვებად არ ითვლება).</p>':''}</section>
 <div class="growth-metrics spaced"><div class="card"><small>სწავლა ზედიზედ</small><strong>${g.streak} დღე</strong></div><div class="card"><small>საუკეთესო სერია</small><strong>${g.longest} დღე</strong></div><div class="card"><small>საერთო ქულები</small><strong>${g.total.xp} XP</strong></div></div>
 ${growthWeeklyReport()}
 <section class="section card growth-panel"><h2>მიღწევები · ${medals.filter(m=>m[2]).length}/${medals.length}</h2><div class="growth-medals">${medals.map(([title,desc,won])=>`<div class="growth-medal ${won?'won':''}">${png(won?'progress':'star','growth-icon')}<div><b>${title}</b><small>${desc}</small></div><span>${won?'✓':'○'}</span></div>`).join('')}</div></section>
`
}
function growthPage(){setPage('profile')}
function growthAction(button){const a=button?.dataset?.act;
 if(a==='gr-week-prev'||a==='gr-week-next'||a==='gr-week-current'){
  const max=growthWeekLimit(state.growth?.days||{},growthDay());
  growthWeekOffset=Math.min(max,Math.max(0,a==='gr-week-current'?0:growthWeekOffset+(a==='gr-week-prev'?1:-1)));
  const panel=document.getElementById('weeklyReport');
  if(panel){panel.outerHTML=growthWeeklyReport();const next=document.querySelector('#weeklyReport [data-act="'+a+'"]');if(next&&!next.disabled)next.focus({preventScroll:true});}
  return true;
 }
 if(!['gr-goal','gr-theme','gr-accent'].includes(a))return false;growthInit();save();render();return true}

// Weekly reports use only recorded, locally dated events. A calendar week starts on Monday.
let growthWeekOffset=0;
const growthModeLabels={
 translation:'თარგმანი',writing:'წერითი თარგმანი',fill:'ცარიელი ადგილის შევსება',
 match:'სიტყვების დაკავშირება',memory:'მეხსიერება',order:'წინადადების აწყობა',
 dictation:'კარნახი',listen:'მოსმენა',truth:'სწორია / მცდარია',letters:'ასოების აწყობა',
 article:'არტიკლები',plural:'მრავლობითი',reading:'წაკითხულის გაგება',mixed:'შერეული ტესტი',
 mistakes:'შეცდომების გამეორება',grammar:'გრამატიკა',other:'სხვა სავარჯიშოები',
 exam:'შემაჯამებელი ტესტი'
};
function growthWeekStart(day){
 const [y,m,d]=day.split('-').map(Number),date=new Date(y,m-1,d,12);
 return growthOffset(day,-((date.getDay()+6)%7));
}
function growthDateValid(value){
 return /^\d{4}-\d{2}-\d{2}$/.test(value)&&growthOffset(value,0)===value;
}
function growthWeekLimit(days,today){
 const valid=Object.keys(days||{}).filter(d=>growthDateValid(d)&&d<=today).sort();
 if(!valid.length)return 1;
 const start=growthWeekStart(today),old=growthWeekStart(valid[0]),serial=d=>Date.parse(d+'T12:00:00Z');
 return Math.max(1,Math.round((serial(start)-serial(old))/(7*86400000)));
}
function growthMode(id){
 id=String(id).replace(/^id:/,'');
 if(id.startsWith('tc:')||id.startsWith('pp:')){
  const [,mode]=id.split(':');
  const map={'mixed':'mixed','choose-ka':'translation','choose-de':'translation','write-de':'writing','write-ka':'writing','fill':'fill','match':'match','memory':'memory','order':'order','dictation':'dictation','listen':'listen','true-false':'truth','letters':'letters','article':'article','plural':'plural','reading':'reading','mistakes':'mistakes','assessment':'exam','sentence':'order','sentences':'order'};
  return map[mode]||'other';
 }
 if(/^gp-article-/.test(id))return 'article';
 if(/^gp-verb-|^gp-|[-]daily-rule-\d+$/.test(id))return 'grammar';
 if(/-daily-recall$/.test(id))return 'writing';
 if(/-translation$/.test(id)||/-q$/.test(id))return 'translation';
 if(/-fill$/.test(id))return 'fill';
 if(/exam|placement/.test(id))return 'exam';
 if(/sentence/.test(id))return 'order';
 return 'other';
}
function growthWeeklyStats(days,today,offset=0){
 const start=growthOffset(growthWeekStart(today),-7*offset),
       end=growthOffset(start,6),
       rows=Array.from({length:7},(_,i)=>{
        const date=growthOffset(start,i),d=date<=today&&days?.[date]&&typeof days[date]==='object'?days[date]:{};
        return {date,d,...growthCounts(d)};
       });
 const weekly={grades:0,newWords:0,reviewWords:0,unclassifiedWords:0,answers:0,correct:0,lessons:0,xp:0,ms:0,active:0,uniqueWords:0,hard:0,medium:0,easy:0},words=new Map(),modeCounts={};
 for(const row of rows){
  for(const key of ['grades','newWords','reviewWords','unclassifiedWords','answers','correct','lessons','xp','ms'])weekly[key]+=row[key];
  if(row.grades||row.answers||row.lessons)weekly.active++;
  if(row.d.grade&&typeof row.d.grade==='object')for(const [id,bucket] of Object.entries(row.d.grade))words.set(growthCanon(id.replace(/^id:/,'')),bucket);
  if(row.d.answer&&typeof row.d.answer==='object')for(const [id,right] of Object.entries(row.d.answer)){
   if(typeof right!=='boolean')continue;
   const mode=growthMode(id),m=modeCounts[mode]||={mode,total:0,correct:0,errors:0};
   m.total++;if(right)m.correct++;else m.errors++;
  }
 }
 weekly.uniqueWords=words.size;for(const value of words.values())if(['hard','medium','easy'].includes(value))weekly[value]++;
 weekly.accuracy=weekly.answers?Math.round(100*weekly.correct/weekly.answers):null;
 const weaknesses=Object.values(modeCounts).filter(m=>m.errors>0).sort((a,b)=>b.errors-a.errors||a.correct/a.total-b.correct/b.total||a.mode.localeCompare(b.mode)).slice(0,3);
 return {start,end,rows,weekly,weaknesses};
}
function growthWeekDate(day){const [y,m,d]=day.split('-');return d+'.'+m+'.'+y}
function growthWeeklyReport(){
 const today=growthDay(),days=state.growth?.days||{},limit=growthWeekLimit(days,today);
 growthWeekOffset=Math.max(0,Math.min(limit,growthWeekOffset));
 const r=growthWeeklyStats(days,today,growthWeekOffset),p=growthWeeklyStats(days,today,growthWeekOffset+1),w=r.weekly,b=p.weekly,max=Math.max(10,...r.rows.map(d=>d.grades));
 const accuracy=w.accuracy===null?'—':w.accuracy+'%',priorAccuracy=b.accuracy===null?'—':b.accuracy+'%';
 const formatDelta=n=>(n>0?'+':'')+n;
 const recommendations=[];
 if(!w.active)recommendations.push('დღეს დაიწყე 10 ახალი სიტყვით. ანგარიშს პირველი აქტივობის შემდეგ ნახავ.');
 else{
  if(w.hard||w.medium)recommendations.push('გაიმეორე ამ კვირაში რთულად ან საშუალოდ მონიშნული '+(w.hard+w.medium)+' სიტყვა.');
  if(r.weaknesses.length)recommendations.push('მეტი ყურადღება დაუთმე: '+growthModeLabels[r.weaknesses[0].mode]+'.');
  if(!w.answers)recommendations.push('გაიარე ტესტი უკვე ნასწავლ და გასამეორებელ სიტყვებზე.');
  if(w.active<Math.min(7,growthWeekOffset?7:r.rows.filter(d=>d.date<=today).length))recommendations.push('შეინარჩუნე რეგულარული ტემპი: დღეში 10 ახალი სიტყვა.');
  if(!recommendations.length)recommendations.push('კარგი ტემპია! განაგრძე ახალი სიტყვები და ტესტებით გაიმეორე უკვე ნასწავლი მასალა.');
 }
 const daysKa=['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'];
 return `<section class="section card growth-panel weekly-v15" id="weeklyReport" aria-label="პირადი კვირის ანგარიში"><div class="weekly-title"><div>${png('progress','weekly-icon')}<div><h2>კვირის ანგარიში</h2><p class="sub">${growthWeekOffset===0?'მიმდინარე კვირა':growthWeekOffset===1?'წინა კვირა':growthWeekOffset+' კვირის წინ'}</p></div></div><span class="pill">${w.active}/7 დღე</span></div>
 <div class="weekly-pager">${act('‹','gr-week-prev','weekly-arrow','aria-label="წინა კვირა" '+(growthWeekOffset>=limit?'disabled':''))}<span><b>${growthWeekDate(r.start)}</b><span> — </span><b>${growthWeekDate(r.end)}</b></span>${act('›','gr-week-next','weekly-arrow','aria-label="შემდეგი კვირა" '+(!growthWeekOffset?'disabled':''))}</div>
 ${growthWeekOffset?act('მიმდინარე კვირაზე დაბრუნება','gr-week-current','weekly-return'):''}
 <div class="weekly-kpis"><div><small>გავლილი სიტყვები</small><strong>${w.uniqueWords}</strong></div><div><small>ტესტის სიზუსტე</small><strong>${accuracy}</strong></div></div>
 <div class="growth-chart weekly-chart">${r.rows.map((d,i)=>`<div class="growth-column ${d.date>today?'future':''}" aria-label="${growthWeekDate(d.date)}: ${d.grades} შეფასება"><strong>${d.date>today?'—':d.grades}</strong><div><i style="height:${d.grades?Math.max(5,Math.round(d.grades/max*100)):0}%"></i></div><span>${daysKa[i]}</span><small>${d.date.slice(8)}</small></div>`).join('')}</div>
 <div class="growth-details"><div>ახალი სიტყვები <b>${w.newWords}</b></div><div>გამეორებული სიტყვები (დღის მიხედვით) <b>${w.reviewWords}</b></div>${w.unclassifiedWords?'<div>ძველი, დაუხარისხებელი შეფასებები <b>'+w.unclassifiedWords+'</b></div>':''}<div>სიტყვის შეფასება <b>${w.grades}</b></div><div>სწორი პასუხები <b>${w.correct}/${w.answers}</b></div><div>გაკვეთილები <b>${w.lessons}</b></div><div>ქულები <b>${w.xp} XP</b></div><div>აქტიური დრო (დაახლ.) <b>${Math.floor(w.ms/60000)} წთ</b></div></div>
 <div class="weekly-breakdown"><h3>სიტყვების სირთულე</h3><div><span class="weekly-hard"><b>${w.hard}</b> რთული</span><span class="weekly-medium"><b>${w.medium}</b> საშუალო</span><span class="weekly-easy"><b>${w.easy}</b> მარტივი</span></div><p class="sub">ამ კვირაში თითოეული სიტყვის ბოლო შეფასება.</p></div>
 <div class="weekly-comparison"><h3>შედარება წინა კვირასთან</h3><p class="sub">${growthWeekDate(p.start)} — ${growthWeekDate(p.end)} · სრული კვირა</p>${b.active?`<div><span>გავლილი სიტყვები</span><b>${b.uniqueWords} → ${w.uniqueWords} <small>(${formatDelta(w.uniqueWords-b.uniqueWords)})</small></b></div><div><span>სიზუსტე</span><b>${priorAccuracy} → ${accuracy}</b></div>`:'<p class="sub">წინა კვირაში აქტივობა არ არის დაფიქსირებული.</p>'}${r.end>today?'<p class="sub">მიმდინარე კვირა ჯერ არ დასრულებულა.</p>':''}</div>
 <div class="weekly-weakness"><h3>გასაუმჯობესებელი უნარები</h3>${r.weaknesses.length?r.weaknesses.map(m=>`<div><span>${growthModeLabels[m.mode]}</span><b>${m.errors}/${m.total} შეცდომა</b></div>`).join(''):'<p class="sub">'+(w.answers?'ამ პერიოდში შეცდომა არ არის დაფიქსირებული.':'ჯერ არ არის ტესტების შედეგები.')+'</p>'}</div>
 <div class="weekly-advice"><h3>პირადი რეკომენდაცია</h3><ul>${recommendations.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>
 <p class="sub weekly-note">გამოყენებულია მხოლოდ ამ მოწყობილობაზე ჩაწერილი აქტივობა. ერთსა და იმავე დღეს თითოეული კითხვა და სიტყვა ერთხელ ითვლება. ახალი სიტყვა ითვლება მხოლოდ პირველი შეფასებისას; ძველი ჩანაწერები ახალ სიტყვებად არ ითვლება.</p></section>`
}
