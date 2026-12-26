/* Explicit, conservative inflection reference. The raw learner-owned bank stays intact. */
'use strict';
const GrammarV15=(()=>{
 const ART={masculine:'der',m:'der',feminine:'die',f:'die',neuter:'das',n:'das',plural:'die'};
 const CASES=['Nominativ','Akkusativ','Dativ','Genitiv'];
 const LABELS=['ვინ? რა? — ქვემდებარე','ვის? რას? — პირდაპირი ობიექტი','ვის? — მიმღები','ვისი? — კუთვნილება'];
 const DEFINITE={der:['der','den','dem','des'],die:['die','die','der','der'],das:['das','das','dem','des'],plural:['die','die','den','der']};
 const INDEFINITE={der:['ein','einen','einem','eines'],die:['eine','eine','einer','einer'],das:['ein','ein','einem','eines']};
 const PERSONS=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
 // Attested genitives and exceptions; do not generalize strong or weak declension to unknown nouns.
 const GEN={Abend:'Abends',Abfall:'Abfalls',Abflug:'Abflugs',Absender:'Absenders',Abschluss:'Abschlusses',Abschnitt:'Abschnitts',Abstand:'Abstands',Alltag:'Alltags',Alter:'Alters',Alphabet:'Alphabets',Apfel:'Apfels',Auto:'Autos',Arzt:'Arztes',Baum:'Baumes',Berg:'Berges',Beruf:'Berufs',Bett:'Bettes',Bild:'Bildes',Brot:'Brotes',Bruder:'Bruders',Buch:'Buches',Bus:'Busses',Computer:'Computers',Dorf:'Dorfes',Essen:'Essens',Fenster:'Fensters',Fisch:'Fisches',Flughafen:'Flughafens',Fluss:'Flusses',Foto:'Fotos',Freund:'Freundes',Garten:'Gartens',Gebäude:'Gebäudes',Geld:'Geldes',Geschenk:'Geschenks',Glas:'Glases',Haus:'Hauses',Heft:'Heftes',Hund:'Hundes',Jahr:'Jahres',Kind:'Kindes',Kino:'Kinos',Kleid:'Kleides',Kopf:'Kopfes',Land:'Landes',Lehrer:'Lehrers',Licht:'Lichtes',Mädchen:'Mädchens',Mann:'Mannes',Meer:'Meeres',Monat:'Monats',Morgen:'Morgens',Museum:'Museums',Name:'Namens',Obst:'Obstes',Paket:'Pakets',Papier:'Papiers',Problem:'Problems',Radio:'Radios',Regen:'Regens',Schuh:'Schuhs',See:'Sees',Sohn:'Sohnes',Spiel:'Spiels',Stuhl:'Stuhls',Tag:'Tages',Tee:'Tees',Telefon:'Telefons',Tisch:'Tisches',Vater:'Vaters',Wasser:'Wassers',Weg:'Weges',Wetter:'Wetters',Wort:'Wortes',Zimmer:'Zimmers',Zug:'Zuges'};
 const WEAK={Affe:'Affen',Bär:'Bären',Bauer:'Bauern',Bote:'Boten',Bursche:'Burschen',Doktorand:'Doktoranden',Elefant:'Elefanten',Experte:'Experten',Franzose:'Franzosen',Gastgeber:null,Held:'Helden',Herr:'Herrn',Jude:'Juden',Junge:'Jungen',Kandidat:'Kandidaten',Kollege:'Kollegen',Komponist:'Komponisten',Kunde:'Kunden',Löwe:'Löwen',Mensch:'Menschen',Nachbar:'Nachbarn',Name:'Namen',Neffe:'Neffen',Patient:'Patienten',Pilot:'Piloten',Polizist:'Polizisten',Präsident:'Präsidenten',Soldat:'Soldaten',Student:'Studenten',Tourist:'Touristen',Zeuge:'Zeugen'};
 const ADJ_NOUNS={Angestellte:['Angestellte','Angestellte','Angestellten','Angestellten'],Deutsche:['Deutsche','Deutsche','Deutschen','Deutschen'],Erwachsene:['Erwachsene','Erwachsene','Erwachsenen','Erwachsenen'],Arbeitslose:['Arbeitslose','Arbeitslose','Arbeitslosen','Arbeitslosen'],Bekannte:['Bekannte','Bekannte','Bekannten','Bekannten'],Reisende:['Reisende','Reisende','Reisenden','Reisenden'],Verwandte:['Verwandte','Verwandte','Verwandten','Verwandten'],Auszubildende:['Auszubildende','Auszubildende','Auszubildenden','Auszubildenden'],Kranke:['Kranke','Kranke','Kranken','Kranken']};
 // Frequent lexemes, not a guessed universal weak-verb algorithm.
 const VRAW=[
 ['kaufen','kaufe kaufst kauft kaufen kauft kaufen','kaufte kauftest kaufte kauften kauftet kauften','gekauft','haben'],
 ['sagen','sage sagst sagt sagen sagt sagen','sagte sagtest sagte sagten sagtet sagten','gesagt','haben'],
 ['fragen','frage fragst fragt fragen fragt fragen','fragte fragtest fragte fragten fragtet fragten','gefragt','haben'],
 ['antworten','antworte antwortest antwortet antworten antwortet antworten','antwortete antwortetest antwortete antworteten antwortetet antworteten','geantwortet','haben'],
 ['wohnen','wohne wohnst wohnt wohnen wohnt wohnen','wohnte wohntest wohnte wohnten wohntet wohnten','gewohnt','haben'],
 ['leben','lebe lebst lebt leben lebt leben','lebte lebtest lebte lebten lebtet lebten','gelebt','haben'],
 ['lieben','liebe liebst liebt lieben liebt lieben','liebte liebtest liebte liebten liebtet liebten','geliebt','haben'],
 ['spielen','spiele spielst spielt spielen spielt spielen','spielte spieltest spielte spielten spieltet spielten','gespielt','haben'],
 ['hören','höre hörst hört hören hört hören','hörte hörtest hörte hörten hörtet hörten','gehört','haben'],
 ['trinken','trinke trinkst trinkt trinken trinkt trinken','trank trankst trank tranken trankt tranken','getrunken','haben'],
 ['schreiben','schreibe schreibst schreibt schreiben schreibt schreiben','schrieb schriebst schrieb schrieben schriebt schrieben','geschrieben','haben'],
 ['helfen','helfe hilfst hilft helfen helft helfen','half halfst half halfen halft halfen','geholfen','haben'],
 ['denken','denke denkst denkt denken denkt denken','dachte dachtest dachte dachten dachtet dachten','gedacht','haben'],
 ['dürfen','darf darfst darf dürfen dürft dürfen','durfte durftest durfte durften durftet durften','gedurft','haben'],
 ['sollen','soll sollst soll sollen sollt sollen','sollte solltest sollte sollten solltet sollten','gesollt','haben'],
 ['wollen','will willst will wollen wollt wollen','wollte wolltest wollte wollten wolltet wollten','gewollt','haben'],
 ['mögen','mag magst mag mögen mögt mögen','mochte mochtest mochte mochten mochtet mochten','gemocht','haben'],
 ['brauchen','brauche brauchst braucht brauchen braucht brauchen','brauchte brauchtest brauchte brauchten brauchtet brauchten','gebraucht','haben'],
 ['suchen','suche suchst sucht suchen sucht suchen','suchte suchtest suchte suchten suchtet suchten','gesucht','haben'],
 ['kosten','koste kostest kostet kosten kostet kosten','kostete kostetest kostete kosteten kostetet kosteten','gekostet','haben'],
 ['warten','warte wartest wartet warten wartet warten','wartete wartetest wartete warteten wartetet warteten','gewartet','haben'],
 ['öffnen','öffne öffnest öffnet öffnen öffnet öffnen','öffnete öffnetest öffnete öffneten öffnetet öffneten','geöffnet','haben'],
 ['schließen','schließe schließt schließt schließen schließt schließen','schloss schlossest schloss schlossen schlosst schlossen','geschlossen','haben'],
 ['sitzen','sitze sitzt sitzt sitzen sitzt sitzen','saß saßest saß saßen saßt saßen','gesessen','haben'],
 ['stehen','stehe stehst steht stehen steht stehen','stand standest stand standen standet standen','gestanden','haben'],
 ['liegen','liege liegst liegt liegen liegt liegen','lag lagst lag lagen lagt lagen','gelegen','haben'],
 ['tun','tue tust tut tun tut tun','tat tatest tat taten tatet taten','getan','haben'],
 ['waschen','wasche wäschst wäscht waschen wascht waschen','wusch wuschst wusch wuschen wuscht wuschen','gewaschen','haben'],
 ['treffen','treffe triffst trifft treffen trefft treffen','traf trafst traf trafen traft trafen','getroffen','haben'],
 ['tragen','trage trägst trägt tragen tragt tragen','trug trugst trug trugen trugt trugen','getragen','haben'],
 ['verlieren','verliere verlierst verliert verlieren verliert verlieren','verlor verlorst verlor verloren verlort verloren','verloren','haben'],
 ['vergessen','vergesse vergisst vergisst vergessen vergesst vergessen','vergaß vergaßest vergaß vergaßen vergaßt vergaßen','vergessen','haben'],
 ['verstehen','verstehe verstehst versteht verstehen versteht verstehen','verstand verstandest verstand verstanden verstandet verstanden','verstanden','haben'],
 ['bezahlen','bezahle bezahlst bezahlt bezahlen bezahlt bezahlen','bezahlte bezahltest bezahlte bezahlten bezahltet bezahlten','bezahlt','haben'],
 ['besuchen','besuche besuchst besucht besuchen besucht besuchen','besuchte besuchtest besuchte besuchten besuchtet besuchten','besucht','haben'],
 ['bekommen','bekomme bekommst bekommt bekommen bekommt bekommen','bekam bekamst bekam bekamen bekamt bekamen','bekommen','haben'],
 ['beginnen','beginne beginnst beginnt beginnen beginnt beginnen','begann begannst begann begannen begannt begannen','begonnen','haben'],
 ['empfehlen','empfehle empfiehlst empfiehlt empfehlen empfehlt empfehlen','empfahl empfahlst empfahl empfahlen empfahlt empfahlen','empfohlen','haben'],
 ['sterben','sterbe stirbst stirbt sterben sterbt sterben','starb starbst starb starben starbt starben','gestorben','sein'],
 ['wachsen','wachse wächst wächst wachsen wachst wachsen','wuchs wuchsest wuchs wuchsen wuchst wuchsen','gewachsen','sein'],
 ['reisen','reise reist reist reisen reist reisen','reiste reistest reiste reisten reistet reisten','gereist','sein'],
 ['studieren','studiere studierst studiert studieren studiert studieren','studierte studiertest studierte studierten studiertet studierten','studiert','haben'],
 ['erklären','erkläre erklärst erklärt erklären erklärt erklären','erklärte erklärtest erklärte erklärten erklärtet erklärten','erklärt','haben'],
 ['erzählen','erzähle erzählst erzählt erzählen erzählt erzählen','erzählte erzähltest erzählte erzählten erzähltet erzählten','erzählt','haben'],
 ['verkaufen','verkaufe verkaufst verkauft verkaufen verkauft verkaufen','verkaufte verkauftest verkaufte verkauften verkauftet verkauften','verkauft','haben']
 ];
 const VEXTRA=VRAW.map(v=>({de:v[0],present:v[1].split(' '),past:v[2].split(' '),part:v[3],aux:v[4],source:'საცნობარო უღლების ცხრილი'}));
 const pronouns={ich:['ich','mich','mir','meiner'],du:['du','dich','dir','deiner'],er:['er','ihn','ihm','seiner'],sie:['sie','sie','ihr / ihnen','ihrer'],es:['es','es','ihm','seiner'],wir:['wir','uns','uns','unser'],ihr:['ihr','euch','euch','euer'],Sie:['Sie','Sie','Ihnen','Ihrer']};
 const rules={
 adjective:'ზედსართავი სახელი sein/werden/bleiben-ის შემდეგ დაბოლოების გარეშე იხმარება; არსებითი სახელის წინ მისი დაბოლოება სქესზე, ბრუნვასა და არტიკლზეა დამოკიდებული: der gute Mann, ein guter Mann, guten Wein.',
 'adjective/adverb':'არსებითი სახელის წინ ზედსართავი იბრუნვის; მოქმედების აღწერისას ზმნიზედა უცვლელია.',
 adverb:'ზმნიზედა განსაზღვრავს მოქმედებას, დროს, ადგილს ან ხარისხს და ჩვეულებრივ არ იბრუნვის.',
 phrase:'ფრაზა ისწავლე მოცემულ კონტექსტში. სიტყვათა წყობა და ცალკეული ფორმები მის სრულ წინადადებაზეა დამოკიდებული.',
 verb:'მთავარ თხრობით წინადადებაში უღლებული ზმნა ჩვეულებრივ მეორე პოზიციაზე დგას. განცალკევებადი თავსართი ბოლოში გადადის.',
 preposition:'წინდებული კონკრეტულ ბრუნვას მართავს; ბრუნვა კონტექსტსა და კონკრეტულ წინდებულზეა დამოკიდებული.',
 conjunction:'კავშირი აერთიანებს წინადადებებს. დამოკიდებული წინადადების დამაკავშირებელ კავშირთან უღლებული ზმნა ხშირად ბოლოში გადადის.',
 numeral:'რიცხვითი სახელი რაოდენობას ან რიგს გამოხატავს. რიგობითი ფორმა ზედსართავივით შეიძლება იბრუნვოდეს.',
 pronoun:'ნაცვალსახელის ფორმა პირს, რიცხვსა და ბრუნვაზეა დამოკიდებული.',
 determiner:'მსაზღვრელის დაბოლოება სქესთან, რიცხვთან და ბრუნვასთან თანხმდება.',
 interrogative:'კითხვითი სიტყვა ხშირად W-კითხვას იწყებს, უღლებული ზმნა მეორე პოზიციაზეა.',
 function_word:'დამხმარე სიტყვა წინადადების კონტექსტში შეისწავლე.',
 particle:'ნაწილაკი ხშირად მნიშვნელობის ნიუანსს აძლიერებს და ფორმას არ იცვლის.'
 };
 const txt=x=>String(x??'').trim();
 const lower=x=>txt(x).toLowerCase();
 function nounInfo(w){
  const m=txt(w.de).match(/^(der|die|das)\s+(.+)$/),gender=ART[w.gender],article=m?.[1]||gender;
  if(!article||!DEFINITE[article])return null;
  const noun=m?.[2]||txt(w.de),simple=/^\p{Lu}[\p{L}\p{M}-]*$/u.test(noun);
  const isPlural=w.gender==='plural';
  const pl=txt(w.plural).replace(/^die\s+/,'');
  const plural=isPlural?noun:pl&&pl!=='-'&&pl!=='null'?pl:'';
  const pluralSimple=/^\p{Lu}[\p{L}\p{M}-]*$/u.test(plural);
  let rows=[];
  if(!isPlural){
    let forms=[noun,'','',''];
    if(simple&&ADJ_NOUNS[noun])forms=article==='der'?[noun,noun+'n',noun+'n',noun+'n']:ADJ_NOUNS[noun];
    else if(simple&&article==='der'&&WEAK[noun])forms=[noun,WEAK[noun],WEAK[noun],GEN[noun]||WEAK[noun]];
    else if(simple&&GEN[noun]&&article!=='die')forms=[noun,noun,noun,GEN[noun]];
    else if(simple&&article==='die'&&!noun.endsWith('e')&&!noun.endsWith('n'))forms=[noun,noun,noun,noun];
    // Common feminine nouns ending -e, excluding substantivized adjectives, only if common approved suffix list.
    else if(simple&&article==='die'&&(/(?:heit|keit|schaft|ung|ion|tät|ik|ur|ei|in)$/.test(noun)||/^(Frau|Mutter|Tochter|Schwester|Tasche|Straße|Schule|Sprache|Katze|Lampe|Blume|Sonne|Woche|Frage|Antwort|Tür|Hilfe|Küche|Stunde|Minute|Sekunde|Reise|Pause|Stimme|Karte|Flasche|Tasse|Gabel|Seite|Liebe|Freude|Erde|Nase|Hand|Wand|Sache|Suppe|Kirche|Brücke|Jacke|Hose|Hütte|Treppe|Wohnung|Familie|Firma|Sorge|Gruppe|Dame|Kunde|Garage|Adresse|Nummer|Mitte|Ecke|Welle|Grenze|Größe|Länge|Breite|Höhe|Tiefe|Weite|Stille|Kälte|Wärme|Prüfung|Geburt|Gebäude|Halle)$/.test(noun)))forms=[noun,noun,noun,noun];
    rows=CASES.map((c,i)=>[c,forms[i]?DEFINITE[article][i]+' '+forms[i]:DEFINITE[article][i]+' · ?']);
  }else rows=CASES.map(c=>[c,'—']);
  if(pluralSimple){
   // Foreign plural in -s and plural already ending -n don't take another -n. Some foreign forms ending -a/-i remain unchanged.
   const plD=/[nsai]$/.test(plural)?plural:plural+'n';
   const plausibleD=/[erl]$/.test(plural)||/[nsai]$/.test(plural)||/e$/.test(plural);
   rows.forEach((r,i)=>r.push(DEFINITE.plural[i]+' '+(i===2?(plausibleD?plD:'?'):plural)));
  }else rows.forEach((r,i)=>r.push(plural&&i!==2?DEFINITE.plural[i]+' '+plural:'—'));
  return{article,noun,isPlural,plural,rows,indef:INDEFINITE[article]||[]};
 }
 function verbInfo(w){
  const de=txt(w.de),base=typeof GP_VERBS!=='undefined'?GP_VERBS.find(v=>v.de===de):null;
  if(base)return {...base,source:'საცნობარო უღლების ცხრილი'};
  const extra=VEXTRA.find(v=>v.de===de);if(extra)return extra;
  const match=txt(w.tip).match(/Präsens:\s*ich\s+([^,]+),\s*du\s+([^,]+),\s*er\s+([^.;]+)[.;]?/);
  const perfect=txt(w.tip).match(/Perfekt:\s*(hat|ist)\s+([^.;]+)[.;]?/);
  if(!match&&!perfect)return null;
  let present=match?[match[1].trim(),match[2].trim(),match[3].trim()]:[];
  // Derive only plural present-tense forms from explicitly supplied singular forms
  // and a simple full infinitive. Strong vowel changes affect du/er, not ihr.
  const simple=de.match(/^[\p{L}]+(?:en|n)$/u),first=present[0]?.match(/^([\p{L}]+e)(?: ([\p{L}]+))?$/u);
  if(simple&&first){
   const prefix=first[2]||'',stem=first[1].slice(0,-1),bare=prefix&&de.startsWith(prefix)?de.slice(prefix.length):prefix?'':de;
   if(bare&&(bare===stem+'en'||bare===stem+'n')&&present.slice(1).every(v=>prefix?v.endsWith(' '+prefix):!v.includes(' '))){
    const epenthesis=/(?:[dt]|[^aeiouäöürl][mn])$/i.test(stem),suffix=epenthesis?'et':'t';
    const inf=bare+(prefix?' '+prefix:''),ihr=stem+suffix+(prefix?' '+prefix:'');
    present=present.concat(inf,ihr,inf);
   }
  }
  return{de,present,past:[],part:perfect?.[2]?.trim(),aux:perfect?.[1]==='ist'?'sein':perfect?'haben':'',source:present.length===6?'წყაროს ფორმები და აწმყო დროის მრავლობითის წესი':'მოცემული ფორმები სიტყვების ბაზიდან'};
 }
 function safeTip(w){
  if(!w)return '';
  if(w.posCode==='noun'){const a=nounInfo(w);return a?(a.isPlural?'ამ მნიშვნელობით ჩანაწერი მრავლობით რიცხვშია.':'არსებითი სახელი დიდი ასოთი იწერება. არტიკლი: '+a.article+'.')+' ბრუნვისას არტიკლიც იცვლება. კონკრეტული ფორმები იხილე ქვემოთ.':'არსებითი სახელი დიდი ასოთი იწერება.'}
  return txt(w.tip).replace(/\bnull-ია\b/g,'მონაცემი არ არის').replace(/\bnull\b/g,'მონაცემი არ არის')||rules[w.posCode]||'ამ ჩანაწერზე დამატებითი წესი არ არის მითითებული.';
 }
 const escape=x=>typeof esc==='function'?esc(x):txt(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function table(head,rows){return '<div class="gf-scroll"><table class="gf-table"><thead><tr>'+head.map(c=>'<th scope="col">'+escape(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+escape(v)+'</th>':'<td>'+escape(v||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
 function tag(title,content){return '<div class="gf-chip"><small>'+escape(title)+'</small><b>'+escape(content)+'</b></div>'}
 function forms(w){
  if(!w?.posCode)return '';
  let body='',n=nounInfo(w),v=w.posCode==='verb'?verbInfo(w):null;
  if(w.posCode==='noun'&&n){body='<div class="gf-chips">'+tag('არტიკლი',n.article)+tag('მრავლობითი',n.plural?'die '+n.plural:'არ არის მითითებული')+'</div>'+table(['ბრუნვა','ერთობითი','მრავლობითი'],n.rows);
    if(!n.isPlural&&n.indef.length)body+='<details class="gf-details"><summary>განუსაზღვრელი არტიკლის ბრუნვა</summary>'+table(['ბრუნვა','ein-ის ფორმა'],CASES.map((c,i)=>[c,n.indef[i]]))+'</details>';
    const unknown=n.rows.some(r=>r.some(v=>v.includes('?'))),absent=n.rows.some(r=>r.some(v=>v==='—'));
    body+='<p class="gf-note">'+(unknown?'? — არტიკლი ცნობილია, სახელის დაბოლოება დაუდასტურებელია. ':'')+(absent?'— ფორმა არ არის მოცემული. ':'')+'მრავლობითი ეყრდნობა ლექსიკონის ჩანაწერს.</p>';
  }else if(w.posCode==='verb'){
    if(v){body=table(['პირი','Präsens','Präteritum'],PERSONS.map((p,i)=>[p,v.present[i]||'—',v.past[i]||'—']));
      if(v.part)body+='<div class="gf-chips">'+tag('Perfekt',v.aux+' + '+v.part)+'</div>';
      body+='<p class="gf-note">'+escape(v.source)+(v.present.length<6||v.past.length<6?' · — ფორმა არ არის მოცემული.':'')+'</p>';
      if(['fahren','reisen','stehen','sitzen','liegen','schwimmen','fliegen'].includes(w.de))body+='<p class="gf-note">დამხმარე ზმნა ზოგჯერ მნიშვნელობისა და რეგიონის მიხედვით იცვლება; ნაჩვენებია გავრცელებული ფორმა.</p>';
      if(['können','müssen','dürfen','sollen','wollen','mögen'].includes(w.de))body+='<p class="gf-note">სხვა ინფინიტივთან Perfekt-ში მოდალური ზმნა ხშირად ინფინიტივის ფორმით იხმარება: Ich habe arbeiten müssen.</p>';
    }else body='<p class="gf-note">ამ ზმნის უღლების კონკრეტული ფორმები ბაზაში არ არის მითითებული. არაზუსტი ფორმების გამოცნობას არ ვცდილობთ.</p>'+table(['პირი','წესიერი ზმნის ტიპური დაბოლოება'],PERSONS.map((p,i)=>[p,['-e','-st','-t','-en','-t','-en'][i]]));
  }else if(w.posCode==='pronoun'&&pronouns[w.de]){
    body=table(['ბრუნვა','ფორმა'],CASES.map((c,i)=>[c,pronouns[w.de][i]]));
    if(w.de==='sie')body+='<p class="gf-note">sie ერთობითში „ის“, მრავლობითში „ისინი“; Dativ შესაბამისად ihr ან ihnen.</p>';
  }else if(w.posCode==='adjective'||w.posCode==='adjective/adverb'){
    body='<p>'+escape(rules[w.posCode])+'</p><details class="gf-details"><summary>ზედსართავის დაბოლოებები (მაგალითი: gut)</summary>'+table(['ბრუნვა','der','die','das','მრავლ.'],[['Nom.','gute','gute','gute','guten'],['Akk.','guten','gute','gute','guten'],['Dat.','guten','guten','guten','guten'],['Gen.','guten','guten','guten','guten']])+'<p class="gf-note">ეს ფორმები მხოლოდ განსაზღვრულ არტიკლთან იხმარება.</p></details>';
  }else {body='<p>'+escape(rules[w.posCode]||'კონკრეტული ფორმები წყაროში არ არის მოცემული.')+'</p>'}
  return '<section class="lesson-card gf-card"><span class="gf-kicker">სიტყვის გრამატიკული ცნობარი</span><h2>'+escape(w.de)+'</h2>'+body+'</section>';
 }
 function feedback(q,chosen){
  if(!q||q.kind==='match'||q.kind==='memory')return '';
  const expected=q.expected??q.answerText??q.options?.[q.answer]??'';
  const given=typeof chosen==='number'?q.options?.[chosen]:typeof chosen==='string'?chosen:'';
  const id=q.wordId||q.ids?.[0],w=id&&typeof byWord!=='undefined'?byWord[id]:null;
  let topic=typeof window!=='undefined'&&window.GRAMMAR_PLUS?.find(t=>t.quiz?.some(k=>k.id===q.id));
  let lines=[];
  if(topic){lines.push(['წესი',topic.grammar.explain]);const e=topic.grammar.examples?.[0];if(e)lines.push(['მაგალითი',e.de+' — '+e.ka]);}
  if(w){
    lines.push(['მნიშვნელობა',w.de+' — '+w.ka]);
    if(w.posCode==='noun'){
      let n=nounInfo(w);
      if(n&&['der','die','das'].includes(expected)&&/^_+/.test(q.q||q.prompt||'')){lines.push(['რატომ?',n.article+' — '+(n.isPlural?'მრავლობითი რიცხვის':({der:'მამრობითი',die:'მდედრობითი',das:'საშუალო'})[n.article]+' სქესის')+' განსაზღვრული არტიკლია ამ ჩანაწერში.']);}
      else lines.push(['გრამატიკა',safeTip(w)]);
      if(n?.plural)lines.push(['მრავლობითი','die '+n.plural]);
    }else if(rules[w.posCode])lines.push(['გრამატიკა',rules[w.posCode]]);
    const ex=w.examples?.find(x=>x.de&&x.ka);if(ex)lines.push(['მაგალითი',ex.de+' — '+ex.ka]);
  }
  if(!lines.length&&q.explain&&q.explain!==expected)lines.push(['განმარტება',q.explain]);
  if(!lines.length)return '';
  return '<details class="gf-feedback" '+(!given||expected&&typeof E!=='undefined'&&!E.textAnswerCorrect(given,expected)?'open':'')+'><summary>რატომ არის ეს სწორი?</summary>'+lines.map(([k,v])=>'<div class="gf-explain-row"><small>'+escape(k)+'</small><p>'+escape(v)+'</p></div>').join('')+'</details>';
 }
 return {nounInfo,verbInfo,safeTip,forms,feedback,extraVerbs:VEXTRA,caseLabels:LABELS};
})();
function grammarForms(w){return GrammarV15.forms(w)}
function grammarSafeTip(w){return GrammarV15.safeTip(w)}
function grammarAnswerFeedback(q,chosen){return GrammarV15.feedback(q,chosen)}
if(typeof GP_VERBS!=='undefined'){
 const trans={kaufen:'ყიდვა',sagen:'თქმა',fragen:'კითხვა',antworten:'პასუხის გაცემა',wohnen:'ცხოვრება (საცხოვრებლად)',leben:'ცხოვრება',lieben:'სიყვარული',spielen:'თამაში',hören:'მოსმენა',trinken:'სმა',schreiben:'წერა',helfen:'დახმარება',denken:'ფიქრი',dürfen:'ნებართვის ქონა',sollen:'უნდა (სხვისი მითითებით)',wollen:'სურვილი',mögen:'მოწონება',brauchen:'საჭიროება',suchen:'ძებნა',kosten:'ღირებულება / დაგემოვნება',warten:'მოლოდინი',öffnen:'გაღება',schließen:'დახურვა',sitzen:'ჯდომა',stehen:'დგომა',liegen:'წოლა / მდებარეობა',tun:'კეთება',waschen:'დაბანა / რეცხვა',treffen:'შეხვედრა',tragen:'ტარება',verlieren:'დაკარგვა',vergessen:'დავიწყება',verstehen:'გაგება',bezahlen:'გადახდა',besuchen:'სტუმრობა / მონახულება',bekommen:'მიღება',beginnen:'დაწყება',empfehlen:'რეკომენდაციის მიცემა',sterben:'სიკვდილი',wachsen:'ზრდა',reisen:'მოგზაურობა',studieren:'უმაღლეს სასწავლებელში სწავლა',erklären:'ახსნა',erzählen:'მოყოლა',verkaufen:'გაყიდვა'};
 for(const v of GrammarV15.extraVerbs)if(!GP_VERBS.some(x=>x.de===v.de))GP_VERBS.push({...v,ka:trans[v.de]});
}
