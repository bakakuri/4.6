'use strict';
// Travel references are not quizzes and never mark new vocabulary as learned.
const AT_TRAVEL = [
 {id:'hello',title:'მისალმება',items:[
 ['Guten Tag!','გამარჯობა!'],['Entschuldigung.','უკაცრავად.'],['Sprechen Sie bitte langsam.','გთხოვთ, ნელა ილაპარაკეთ.'],['Ich spreche nur ein bisschen Deutsch.','ცოტათი ვლაპარაკობ გერმანულად.']]},
 {id:'transport',title:'ტრანსპორტი',items:[
 ['Wo ist der Bahnhof?','სად არის რკინიგზის სადგური?'],['Wann fährt der nächste Zug?','როდის მიდის შემდეგი მატარებელი?'],['Ich möchte eine Fahrkarte nach Berlin.','ბერლინამდე ერთი ბილეთი მინდა.'],['Von welchem Gleis fährt der Zug?','რომელი ბაქნიდან გადის მატარებელი?']]},
 {id:'directions',title:'მიმართულება',items:[
 ['Wo ist die nächste Bushaltestelle?','სად არის უახლოესი ავტობუსის გაჩერება?'],['Wie komme ich dorthin?','როგორ მივიდე იქ?'],['Ist das weit von hier?','აქედან შორს არის?'],['Können Sie mir das auf der Karte zeigen?','შეგიძლიათ რუკაზე მაჩვენოთ?']]},
 {id:'hotel',title:'სასტუმრო',items:[
 ['Ich habe ein Zimmer reserviert.','ოთახი დაჯავშნილი მაქვს.'],['Wann ist das Frühstück?','როდის არის საუზმე?'],['Wo ist mein Zimmer?','სად არის ჩემი ოთახი?'],['Wie lautet das WLAN-Passwort?','რა არის Wi-Fi-ის პაროლი?']]},
 {id:'shopping',title:'მაღაზია და კვება',items:[
 ['Wie viel kostet das?','რა ღირს ეს?'],['Kann ich mit Karte bezahlen?','შემიძლია ბარათით გადავიხადო?'],['Ich hätte gern ein Glas Wasser.','ერთი ჭიქა წყალი მინდა.'],['Die Rechnung, bitte.','ანგარიში, გთხოვთ.']]},
 {id:'help',title:'დახმარება',items:[
 ['Ich brauche Hilfe.','დახმარება მჭირდება.'],['Wo ist die nächste Apotheke?','სად არის უახლოესი აფთიაქი?'],['Rufen Sie bitte einen Krankenwagen.','გთხოვთ, სასწრაფო დახმარება გამოიძახეთ.'],['Ich habe meinen Pass verloren.','პასპორტი დავკარგე.']]}
];
const AT_PHRASES=AT_TRAVEL.flatMap(g=>g.items.map(([de,ka],i)=>({id:'travel-'+g.id+'-'+(i+1),de,ka,group:g.id})));
let atTab='pron',atLevel='A1',atGroup='all',atSample=null,atLoading=false,atNotice='',atRenderToken=0;
function atBridge(){return window.StudyAudio||null}
function atPack(){try{return JSON.parse(atBridge()?.getPackState()||'{}')}catch(e){return {status:'error',message:'აუდიოს სტატუსი მიუწვდომელია.'}}}
function atRecording(){try{return atBridge()?.getRecordingState()||'idle'}catch(e){return 'idle'}}
function atHas(id){try{return Boolean(atBridge()?.hasAudio(id))}catch(e){return false}}
function atKnownIds(level){return Object.keys(BANK.ids).filter(id=>BANK.ids[id]===level&&E.bucket(state.words[id])==='easy')}
function atWords(level){return atKnownIds(level).map(id=>byWord[id]).filter(w=>w&&w.de)}
function atLevelButtons(){return '<div class="level-tabs study-tabs">'+LEVELS.map(l=>act(l,'at-level',l===atLevel?'chosen':'',`data-level="${l}"`)).join('')+'</div>'}
function atPlayButton(w){return TTSV16.buttons(w.de,{className:'secondary',label:'მოსმენა',cachedId:w.id})}
function atAvailable(w){if(window.WebStore)return '<small class="sub">ბრაუზერის გერმანული ხმა</small>';return `<small data-at-cache="${esc(w.id)}" class="sub">${atHas(w.id)?'✓ ოფლაინ მზადაა':'აუდიო ჯერ არ არის შენახული'}</small>`}
function atRecordHtml(){
 const s=atRecording(),avail=!!atBridge();
 if(!avail)return '<p class="sub">მიკროფონის ჩაწერა ამ ბრაუზერში მიუწვდომელია. გამოიყენე Android აპი.</p>';
 if(s==='recording')return '<p class="kicker">● მიმდინარეობს ჩაწერა</p>'+act('ჩაწერის დასრულება','at-rec-stop');
 if(s==='playing')return '<p class="kicker">მიმდინარეობს მოსმენა</p>'+act('შეჩერება','at-stop','secondary');
 return act(s==='recorded'?'ხელახლა ჩაწერა':'ხმის ჩაწერა','at-rec-start')+
   (s==='recorded'?'<div class="spaced">'+act('ჩემი ხმის მოსმენა','at-rec-play','secondary')+' '+act('ჩანაწერის წაშლა','at-rec-delete','secondary')+'</div>':'');
}
function atPackStatusHtml(){
 let p=atPack();
 if(!atBridge())return '<p class="sub">ოფლაინ პაკეტების შექმნა მხოლოდ Android აპლიკაციაშია ხელმისაწვდომი.</p>';
 let n=Number(p.done)||0,t=Number(p.total)||0;
 return (t?'<p class="kicker">'+formatNum(n)+' / '+formatNum(t)+' აუდიოფაილი</p>'+bar(Math.min(100,n/t*100)):'')+
   (p.message?'<p class="sub">'+esc(p.message)+'</p>':'')+
   (p.status==='running'?'<div class="spaced">'+act('შექმნის შეწყვეტა','at-cancel','secondary')+'</div>':'');
}
function atUpdate(){
 if(typeof view==='undefined'||view.page!=='audio-travel')return;
 const rec=document.getElementById('at-record'),pack=document.getElementById('at-status');
 if(rec)rec.innerHTML=atRecordHtml();
 if(pack)pack.innerHTML=atPackStatusHtml();
 document.querySelectorAll('[data-at-cache]').forEach(x=>{x.textContent=atHas(x.dataset.atCache)?'✓ ოფლაინ მზადაა':'აუდიო ჯერ არ არის შენახული'});
 let busy=atPack().status==='running';
 if(document.getElementById('at-offline-list')&&!busy)atRefreshOffline();
 document.querySelectorAll('button[data-act="at-pack"]').forEach(x=>{x.disabled=!atBridge()||busy||atLoading||x.dataset.empty==='true'});
}
window.onStudyAudioChanged=atUpdate;
function atEnsureLevel(){
 if(loaded[atLevel]||atLoading)return;
 const lev=atLevel,token=++atRenderToken;atLoading=true;
 loadLevel(lev).then(()=>{if(token===atRenderToken){atLoading=false;if(view.page==='audio-travel')audioTravelPage()}})
 .catch(()=>{if(token===atRenderToken){atLoading=false;atNotice='მასალა ვერ ჩაიტვირთა. აირჩიე დონე ხელახლა.';if(view.page==='audio-travel')audioTravelPage(true)}});
}
function atPronPage(){
 let words=atWords(atLevel),w=words.find(x=>x.id===atSample)||words[0];if(w)atSample=w.id;
 return '<div class="lesson-card"><h2>გამოთქმის ვარჯიში</h2><p class="sub">მოუსმინე გერმანულ ნიმუშს ჩვეულებრივი ან ნელი სიჩქარით, ჩაიწერე საკუთარი ხმა და შეადარე. ავტომატური შეფასება არ ხდება.</p>'+
 atLevelButtons()+
 (atLoading?'<p class="sub">იტვირთება…</p>':w?
 `<div class="spaced"><p class="kicker">ნასწავლი სიტყვები · ${words.length}</p><select id="at-sample" class="search" aria-label="ნასწავლი სიტყვა">${words.map(x=>`<option value="${esc(x.id)}" ${x.id===w.id?'selected':''}>${esc(x.de)}</option>`).join('')}</select><h2 class="spaced">${esc(w.de)}</h2><p>${esc(w.ka)}</p><p class="sub">${esc(w.ipa||'')} · ${esc(w.phon||'')}</p>${atPlayButton(w)} <p>${atAvailable(w)}</p><div id="at-record" class="spaced">${atRecordHtml()}</div><p class="sub">მიკროფონის ნებართვა მხოლოდ ჩაწერის ღილაკზე დაჭერისას მოითხოვება. ნებართვის შემდეგ კვლავ დააჭირე ჩაწერას. ჩანაწერი (მაქს. 60 წმ) მხოლოდ მოწყობილობაში ინახება და ახალი წარმატებული ჩანაწერი წინას ცვლის.</p></div>`:
 '<p class="sub">ამ დონეზე ჯერ ნასწავლი სიტყვები არ არის. სიტყვების ქარდზე აირჩიე „მარტივი“, შემდეგ აქ დაბრუნდი.</p>'+act('სიტყვების სწავლა','nav','secondary','data-page="vocab"'))+
 '</div>';
}
function atTravelPage(){
 let group=AT_TRAVEL.find(g=>g.id===atGroup);
 let phrases=AT_PHRASES.filter(p=>!group||p.group===group.id);
 return '<div class="lesson-card"><h2>მოგზაურობის ფრაზები</h2><p class="sub">პრაქტიკული ცნობარი მოგზაურობისთვის. ეს ფრაზები ტესტი არ არის და შენი სასწავლო პროგრესი არ იცვლება.</p><div class="spaced"><select class="search" id="at-group" aria-label="სიტუაცია"><option value="all">ყველა სიტუაცია</option>'+
 AT_TRAVEL.map(g=>`<option value="${g.id}" ${g.id===atGroup?'selected':''}>${esc(g.title)}</option>`).join('')+'</select></div><div class="spaced">'+(window.WebStore?'':act('ამ ფრაზების ოფლაინ შენახვა','at-pack','primary','data-kind="travel"'))+'</div></div>'+
 phrases.map(w=>`<article class="lesson-card"><p class="kicker">${esc(AT_TRAVEL.find(g=>g.id===w.group).title)}</p><h3>${esc(w.de)}</h3><p>${esc(w.ka)}</p>${atPlayButton(w)}<p>${atAvailable(w)}</p></article>`).join('');
}
function atSelectedSegment(){let i=Math.max(0,Number(document.getElementById('at-offset')?.value||0));return atWords(atLevel).slice(i*100,(i+1)*100)}
function atRefreshOffline(){let el=document.getElementById('at-offline-list');if(el)el.innerHTML=atSelectedSegment().filter(w=>atHas(w.id)).map(w=>`<p>${esc(w.de)} · ${esc(w.ka)} ${atPlayButton(w)}</p>`).join('')||'<p class="sub">ამ მონაკვეთში აუდიო ჯერ არ არის შენახული.</p>'}
function atOfflinePage(){if(window.WebStore)return '<div class="lesson-card"><h2>ოფლაინ აუდიო</h2><p class="sub">ვებსაიტის სასწავლო მასალა ინახება ოფლაინ რეჟიმისთვის. გერმანული ხმის ფაილების ცალკე პაკეტი და ფონური შეტყობინებები Android აპშია ხელმისაწვდომი. ბრაუზერის ხმას შეიძლება დასჭირდეს მოწყობილობის გერმანული TTS ხმა.</p></div>';
 let words=atWords(atLevel),subset=words.slice(0,100);
 return '<div class="lesson-card"><h2>ოფლაინ აუდიო</h2><p class="sub">შეინახე გერმანული ხმა ინტერნეტის გარეშე გამოსაყენებლად. საჭიროა ტელეფონში წინასწარ დაყენებული გერმანული ოფლაინ TTS ხმა. შენახვა ხდება მხოლოდ შენი მოთხოვნით.</p>'+
 '<h3>მოგზაურობა</h3><p class="sub">'+AT_PHRASES.length+' ფრაზა · '+AT_PHRASES.filter(w=>atHas(w.id)).length+' შენახული</p>'+act('ყველა მოგზაურობის ფრაზის შენახვა','at-pack','primary','data-kind="all-travel"')+
 '<h3 class="spaced">ნასწავლი სიტყვები</h3>'+atLevelButtons()+
 '<p class="sub">'+atLevel+' · '+words.length+' ნასწავლი. ერთ პაკეტში მაქსიმუმ 100 სიტყვა.</p>'+
 (words.length>100?'<label for="at-offset">სიტყვების მონაკვეთი</label><select class="search" id="at-offset">'+Array.from({length:Math.ceil(words.length/100)},(_,i)=>`<option value="${i}">${i*100+1}–${Math.min(words.length,(i+1)*100)}</option>`).join('')+'</select>':'')+
 '<div class="spaced">'+act('ამ მონაკვეთის შენახვა','at-pack','primary',`data-kind="words" data-empty="${!subset.length}"`)+'</div>'+
 '<div class="spaced">'+act('ყველა ოფლაინ აუდიოს წაშლა','at-clear','secondary')+'</div></div>'+
 '<div class="lesson-card"><h3>შენახული აუდიო · '+atLevel+'</h3><p class="sub">აქ ჩანს ნასწავლი სიტყვების უკვე შენახული აუდიო.</p><div id="at-offline-list">'+(words.filter(w=>atHas(w.id)).slice(0,100).map(w=>`<p>${esc(w.de)} · ${esc(w.ka)} ${atPlayButton(w)}</p>`).join('')||'<p class="sub">ამ დონეზე აუდიო ჯერ არ არის შენახული.</p>')+'</div></div>';
}
function audioTravelPage(skipLoad=false){
 if(['pron','travel','offline'].includes(view.mode))atTab=view.mode;
 if(!skipLoad&&atTab!=='travel'&&!loaded[atLevel])atEnsureLevel();
 shell(heading('ხმა და მოგზაურობა','გერმანული · პრაქტიკა ნებისმიერ ადგილას')+
 '<div class="level-tabs study-tabs">'+[['pron','გამოთქმა'],['travel','მოგზაურობა'],['offline','ოფლაინ']].map(([id,t])=>act(t,'at-tab',atTab===id?'chosen':'',`data-tab="${id}"`)).join('')+'</div>'+
 (atNotice?'<p class="sub">'+esc(atNotice)+'</p>':'')+
 (!atBridge()?'<div class="lesson-card"><p class="sub">ამ ბრაუზერში მიკროფონი ან აუდიოს პაკეტები მიუწვდომელია. გერმანული გამოთქმა მოწყობილობის ხმაზეა დამოკიდებული.</p></div>':'')+
 '<div class="lesson-card"><div id="at-status" role="status" aria-live="polite">'+atPackStatusHtml()+'</div><div class="spaced">'+act('ხმის შეჩერება','at-stop','secondary')+'</div></div>'+
 (atTab==='pron'?atPronPage():atTab==='travel'?atTravelPage():atOfflinePage()),'home',false);
 document.getElementById('at-sample')?.addEventListener('change',e=>{atSample=e.target.value;audioTravelPage()});
 document.getElementById('at-offset')?.addEventListener('change',atRefreshOffline);
 document.getElementById('at-group')?.addEventListener('change',e=>{atGroup=e.target.value;audioTravelPage()});
 atUpdate();
}
function audioTravelAction(b){
 const a=b.dataset.act,n=atBridge();atNotice='';
 try{
 switch(a){
 case 'at-tab':atTab=b.dataset.tab;view.mode=atTab;audioTravelPage();break;
 case 'at-level':atLevel=b.dataset.level;atSample=null;atRenderToken++;atLoading=false;audioTravelPage();break;
 case 'at-play':if(atRecording()!=='recording')TTSV16.play(b.dataset.text,b.dataset.rate||'normal',b.dataset.id);break;
 case 'at-stop':n?.stopPlayback();window.DeutschNative?.stopSpeech();if(window.speechSynthesis)window.speechSynthesis.cancel();break;
 case 'at-rec-start':if(atSample&&atKnownIds(atLevel).includes(atSample)){window.DeutschNative?.stopSpeech();n?.startRecording()}break;
 case 'at-rec-stop':n?.stopRecording();break;
 case 'at-rec-play':n?.playRecording();break;
 case 'at-rec-delete':if(confirm('წავშალოთ ხმის ჩანაწერი?'))n?.deleteRecording();break;
 case 'at-pack':{
 if(!n||atPack().status==='running')break;
 let words=b.dataset.kind==='all-travel'?AT_PHRASES:b.dataset.kind==='travel'?AT_PHRASES.filter(w=>atGroup==='all'||w.group===atGroup):atSelectedSegment();
 let pack=words.filter(w=>w.de&&w.de.length<=500&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(w.id)).slice(0,100).map(w=>({id:w.id,text:w.de}));
 if(pack.length)n.makePack(JSON.stringify(pack));
 break;}
 case 'at-cancel':n?.cancelPack();break;
 case 'at-clear':if(confirm('წავშალოთ ყველა შენახული ოფლაინ აუდიო? სწავლის პროგრესი დარჩება.'))n?.clearPack();break;
 default:return false;
 }
 }catch(e){atNotice='აუდიო ფუნქცია ვერ შესრულდა. სცადე ხელახლა.';audioTravelPage()}
 return true;
}
