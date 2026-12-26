/* Local editorial overlay. Original BANK records are immutable on disk. */
const LexicalQCV19=(()=>{
 const D=window.LexicalQCV19Data;
 const text=x=>String(x??''), norm=x=>text(x).normalize('NFC').trim().toLocaleLowerCase('de');
 const quote=/[„“”"«»]/;
 const meta=/\b(?:bedeutet|bedeutung hat|begriff|wort|verb|adjektiv|ausdruck|wendung|verwendung|verwendet|benutzt|benutzen|fragewort|präposition|ordnungszahl|satzteile|nomen|beispiel|passage|sagen sie|beschreibt eine eigenschaft|nuance einer aussage)\b/i;
 function classification(x) {
   const s=text(x?.de).trim();
   if(!s||!text(x?.ka).trim())return 'incomplete';
   if((quote.test(s)&&meta.test(s))||/^Welche Bedeutung hat\b|^Wir sprechen heute über\b/i.test(s)) return 'reference';
   if(/^(?:Der|Die|Das) .+ ist (?:hier|wichtig)\.$|^Ich möchte .+\.$|^Das ist .+\.$|^Die Person ist .+\.$|^Ich lerne .+ Deutsch\.$|^Ich sage .+\.$|^Ich zähle bis .+\.$/i.test(s))return 'generic';
   return 'source';
 }
 function isPracticeExample(x){return !['reference','incomplete','generic'].includes(x?.lexicalQC||classification(x))}
 function validFill(f,w){
   if(!f||!text(f.answer).trim()||!text(f.prompt).trim()||!text(f.hint).trim())return false;
   if(/^_+$/.test(f.prompt.trim()))return true;
   if((f.prompt.match(/_+/g)||[]).length!==1||/[\p{L}\p{N}]_+|_+[\p{L}\p{N}]/u.test(f.prompt))return false;
   const built=f.prompt.replace(/_+/,f.answer);
   return (w.examples||[]).some(e=>norm(e.de)===norm(built)&&isPracticeExample(e));
 }
 function apply(rows){
   for(const w of rows){
     if(w.lexicalQCV19)continue;
     w.sourceExamplesV19=(w.examples||[]).map(e=>({...e}));
     w.sourceFillV19=w.fill?{...w.fill}:null;
     const c=D.curated[w.id], translated=D.translations?.[w.id], ipa=D.ipaCorrections?.[w.id];
     if(translated){w.sourceKaV19=w.ka;w.sourceAlternativesV19=(w.alternatives||[]).slice();w.ka=translated[0];w.alternatives=translated.slice(1);w.distractors=(w.distractors||[]).filter(s=>!translated.some(t=>norm(t)===norm(s)));if(w.fill)w.fill={...w.fill,hint:'ქართული მნიშვნელობა: '+w.ka};}
     if(ipa){w.sourceIpaV19=w.ipa;w.ipa=ipa;}
     const src=w.sourceExamplesV19.map(e=>{const type=classification(e);return {...e,lexicalQC:type,
      context:type==='reference'?'წყაროს განმარტებითი შაბლონი':type==='generic'?'წყაროს ზოგადი სავარჯიშო':e.context}});
     if(c){
       const [de,ka]=c;
       const fresh={de,ka,phon:'',context:'დამუშავებული გამოყენების მაგალითი',lexicalQC:'editorial'};
       w.examples=[fresh,...src.filter(e=>norm(e.de)!==norm(de))];
     }else w.examples=src;
     w.examples.sort((a,b)=>{const order={editorial:0,source:1,generic:2,reference:3,incomplete:4};return order[a.lexicalQC]-order[b.lexicalQC]});
     const first=w.examples[0]; if(first){ w.example=first.de; w.exampleKa=first.ka;w.examplePhon=first.phon||''; }
     let fallback=false;if(!validFill(w.fill,w)){
       w.fill={prompt:'_______',answer:w.de,hint:'ქართული მნიშვნელობა: '+w.ka,lexicalQC:'recall'};fallback=true;
     }
     w.lexicalQCV19={editorial:!!c,translationEdited:!!translated,ipaEdited:!!ipa,sourceIPA:!ipa,sourcePhon:true,reference:src.filter(e=>e.lexicalQC==='reference').length,generic:src.filter(e=>e.lexicalQC==='generic').length,practice:w.examples.filter(isPracticeExample).length,recall:fallback};
   }
   return rows;
 }
 function wordPanel(w){
   const q=w?.lexicalQCV19;if(!q)return '';
   const status=q.editorial?'გამოყენების ახალი მაგალითი დამატებულია':'შინაარსი წყაროდანაა; დამოუკიდებლად არ დადასტურებულა';
   const extra=q.reference||q.generic?' · '+(q.reference+q.generic)+' წყაროს შაბლონი (არ გამოიყენება კონტექსტურ ტესტში)':'';
   return '<div class="lexical-qc-v19"><strong>ლექსიკონის ხარისხი</strong><small>'+status+extra+'</small><small>'+(q.ipaEdited?'IPA რედაქციულად შესწორებულია; ქართული გამოთქმა წყაროდან.':'IPA და ქართული გამოთქმა წყაროდან.')+' დამოუკიდებელი ფონეტიკური შემოწმება არ ჩატარებულა.</small></div>';
 }
 return {apply,classification,isPracticeExample,validFill,wordPanel,summary:D.summary};
})();
