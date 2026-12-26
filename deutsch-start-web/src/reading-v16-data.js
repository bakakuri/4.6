/* Original, bilingual passages with sense-specific lexical dependencies.
 * Every sentence is deliberately authored with a finite verb and explicit bank IDs.
 * Level is the highest vocabulary level, not a standardized CEFR assessment.
 */
const ReadingV16Data=(()=>{
 const ids={
  i:'de-pro-0027',you:'de-pro-0017',he:'de-pro-0021',it:'de-pro-0022',we:'de-pro-0069',
  be:'de-v-0222',have:'de-v-0132',come:'de-v-0151',go:'de-v-0124',learn:'de-v-0164',speak:'de-v-0252',work:'de-v-0023',read:'de-v-0165',write:'de-v-0219',drink:'de-v-0271',eat:'de-v-0100',listen:'de-v-0140',understand:'de-v-0292',sleep:'de-v-0213',stay:'de-v-0061',need:'de-v-0064',find:'de-v-0110',explain:'de-v-0094',check:'de-v-0193',compare:'de-v-0286',can:'de-v-0152',
  today:'de-adv-0058',tomorrow:'de-adv-0086',here:'de-adv-0059',there:'de-adv-0024',now:'de-adv-0070',often:'de-adv-0099',always:'de-adv-0065',like:'de-adv-0049',well:'de-adv-0054',not:'de-adv-0091',very:'de-adv-0107',slow:'de-adv-0072',and:'de-conj-0013',but:'de-conj-0001',atHome:'de-phr-0106',toHome:'de-phr-0074',because:'de-conj-0014',
  german:'de-n-0175',water:'de-n-0960',bread:'de-n-0138',coffee:'de-n-0446',tea:'de-n-0868',time:'de-n-1006',book:'de-n-0143',house:'de-n-0386',question:'de-n-0290',answer:'de-n-0029',text:'de-n-0878',task:'de-n-0052',problem:'de-n-0694',idea:'de-n-0420',plan:'de-n-0679',result:'de-n-0233',goal:'de-n-1016',solution:'de-n-0547',example:'de-n-0099',
  good:'de-adj-0082',small:'de-adj-0098',big:'de-adj-0077',tired:'de-adj-0124',cold:'de-adj-0096',warm:'de-adj-0199',important:'de-adj-0204',difficult:'de-adj-0166',simple:'de-adj-0037',right:'de-adj-0145',wrong:'de-adj-0043',clear:'de-b1-0965',possible:'de-adj-0123',necessary:'de-adj-0132',
  decision:'de-a2-0368',discussion:'de-a2-0299',method:'de-a2-0767',progress:'de-a2-0460',change:'de-a2-1193',collaboration:'de-a2-1304',responsibility:'de-a2-1137',prerequisite:'de-a2-1198',
  assumption:'de-b1-0200',report:'de-b1-0027',challenge:'de-b1-0317',priority:'de-b1-0361',effect:'de-b1-0211',relevant:'de-b1-1041',essential:'de-b1-1092',crucial:'de-b1-0974',
  reasoning:'de-b2-0205',coherence:'de-b2-0369',transparency:'de-b2-0469',plausible:'de-b2-1219',precise:'de-b2-1221',contradictory:'de-b2-1296',
  ambivalence:'de-c1-0326',plausibility:'de-c1-0584',weigh:'de-c1-0932',
  evidence:'de-c2-0027',nuancing:'de-c2-0053',analogy:'de-c2-0007',anomaly:'de-c2-0006',abw:'de-c2-0003',axiom:'de-c2-0004',abstraction:'de-c2-0002',approximation:'de-c2-0011'
 };
 const s=(de,ka,...words)=>({de,ka,deps:[...new Set(words.map(k=>ids[k]||(/^de-[a-z0-9]+-\d{4}$/.test(k)?k:null)||(()=>{throw Error('Missing reading lexeme: '+k)})()))]});
 // Q options are Georgian-only: a new German distractor can never be introduced.
 const p=(id,level,title,sentences,question,options,answer)=>({id,level,title,sentences,question,options,answer});
 return [
 p('a1-01','A1','სწავლა',[
  s('Ich lerne Deutsch.','მე გერმანულს ვსწავლობ.','i','learn','german'),
  s('Ich spreche langsam.','მე ნელა ვლაპარაკობ.','i','speak','slow')
 ],'როგორ ლაპარაკობს მთხრობელი?',['ნელა','სწრაფად','საერთოდ არ ლაპარაკობს'],0),
 p('a1-02','A1','სახლში',[
  s('Ich bin zu Hause.','მე სახლში ვარ.','i','be','atHome'),
  s('Ich lese ein Buch.','მე წიგნს ვკითხულობ.','i','read','de-det-0011','book')
 ],'სად კითხულობს მთხრობელი?',['სამსახურში','სახლში','ქუჩაში'],1),
 p('a1-03','A1','სასმელი',[
  s('Ich trinke gern Tee.','მე სიამოვნებით ვსვამ ჩაის.','i','drink','like','tea'),
  s('Ich trinke nicht gern Kaffee.','მე ყავის სმა არ მიყვარს.','i','drink','not','like','coffee')
 ],'რომელი სასმელი უყვარს მთხრობელს?',['ყავა','წყალი','ჩაი'],2),
 p('a1-04','A1','დღეს და ხვალ',[
  s('Heute arbeite ich.','დღეს ვმუშაობ.','today','work','i'),
  s('Morgen lerne ich.','ხვალ ვსწავლობ.','tomorrow','learn','i')
 ],'რას აპირებს მთხრობელი ხვალ?',['სწავლას','მუშაობას','ძილს'],0),
 p('a1-05','A1','დაღლილობა',[
  s('Ich bin sehr müde.','მე ძალიან დაღლილი ვარ.','i','be','very','tired'),
  s('Ich gehe nach Hause.','მე სახლში მივდივარ.','i','go','toHome')
 ],'სად მიდის დაღლილი მთხრობელი?',['სკოლაში','სახლში','მაღაზიაში'],1),
 p('a1-06','A1','წყალი და პური',[
  s('Wir trinken Wasser.','ჩვენ წყალს ვსვამთ.','we','drink','water'),
  s('Wir essen Brot.','ჩვენ პურს ვჭამთ.','we','eat','bread')
 ],'რას ჭამენ ისინი?',['ხილს','ბოსტნეულს','პურს'],2),
 p('a1-07','A1','კითხვა და პასუხი',[
  s('Die Frage ist schwierig.','კითხვა რთულია.','question','be','difficult'),
  s('Die Antwort ist einfach.','პასუხი მარტივია.','answer','be','simple')
 ],'როგორია პასუხი?',['მარტივი','რთული','არასწორი'],0),
 p('a1-08','A1','აქ და იქ',[
  s('Ich bin hier.','მე აქ ვარ.','i','be','here'),
  s('Du bist dort.','შენ იქ ხარ.','you','be','there')
 ],'სად არის მთხრობელი?',['იქ','აქ','სახლში'],1),
 p('a2-01','A2','გადაწყვეტილება',[
  s('Die Entscheidung ist wichtig.','გადაწყვეტილება მნიშვნელოვანია.','decision','be','important'),
  s('Wir brauchen Zeit.','ჩვენ დრო გვჭირდება.','we','need','time')
 ],'რა სჭირდებათ გადაწყვეტილებისთვის?',['ფული','ახალი სახლი','დრო'],2),
 p('a2-02','A2','სწავლის მეთოდი',[
  s('Die Methode ist einfach.','მეთოდი მარტივია.','method','be','simple'),
  s('Wir machen Fortschritte.','ჩვენ პროგრესს ვაღწევთ.','we','de-v-0171','progress')
 ],'როგორია მეთოდი?',['მარტივი','რთული','უცნობი'],0),
 p('a2-03','A2','თანამშრომლობა',[
  s('Die Zusammenarbeit ist wichtig.','თანამშრომლობა მნიშვნელოვანია.','collaboration','be','important'),
  s('Wir haben Verantwortung.','ჩვენ პასუხისმგებლობა გვაქვს.','we','have','responsibility')
 ],'რა აქვთ მონაწილეებს?',['თავისუფალი დრო','პასუხისმგებლობა','ახალი წიგნი'],1),
 p('b1-01','B1','ვარაუდის შემოწმება',[
  s('Die Annahme ist wichtig.','ვარაუდი მნიშვნელოვანია.','assumption','be','important'),
  s('Wir prüfen die Annahme.','ჩვენ ვარაუდს ვამოწმებთ.','we','check','assumption')
 ],'რას ამოწმებენ?',['პასუხს','გეგმას','ვარაუდს'],2),
 p('b1-02','B1','გამოწვევა',[
  s('Die Herausforderung ist groß.','გამოწვევა დიდია.','challenge','be','big'),
  s('Wir finden die Lösung.','ჩვენ გამოსავალს ვპოულობთ.','we','find','solution')
 ],'რას პოულობენ?',['გამოსავალს','შეცდომას','ახალ პრობლემას'],0),
 p('b1-03','B1','ანგარიში',[
  s('Der Bericht ist relevant.','ანგარიში საკითხთან დაკავშირებულია.','report','be','relevant'),
  s('Das Ergebnis ist entscheidend.','შედეგი გადამწყვეტია.','result','be','crucial')
 ],'რა არის გადამწყვეტი?',['საკითხი','შედეგი','წიგნი'],1),
 p('b2-01','B2','არგუმენტაცია',[
  s('Die Argumentation ist plausibel.','არგუმენტაცია დამაჯერებელია.','reasoning','be','plausible'),
  s('Wir prüfen das Ergebnis.','ჩვენ შედეგს ვამოწმებთ.','we','check','result')
 ],'რას ამოწმებენ?',['ვარაუდს','კითხვას','შედეგს'],2),
 p('b2-02','B2','თანმიმდევრულობა',[
  s('Die Kohärenz ist wichtig.','შინაგანი თანმიმდევრულობა მნიშვნელოვანია.','coherence','be','important'),
  s('Der Text ist widersprüchlich.','ტექსტი წინააღმდეგობრივია.','text','be','contradictory')
 ],'როგორია ტექსტი?',['წინააღმდეგობრივი','მოკლე','უცნობი'],0),
 p('c1-01','C1','სარწმუნოობა',[
  s('Wir prüfen die Plausibilität.','ჩვენ სარწმუნოობას ვამოწმებთ.','we','check','plausibility'),
  s('Die Argumentation ist nicht plausibel.','არგუმენტაცია დამაჯერებელი არ არის.','reasoning','be','not','plausible')
 ],'რა დაადგინეს არგუმენტაციაზე?',['ზუსტია','დამაჯერებელი არ არის','ძალიან მარტივია'],1),
 p('c1-02','C1','ორმაგი დამოკიდებულება',[
  s('Die Ambivalenz ist wichtig.','ურთიერთსაპირისპირო დამოკიდებულება მნიშვნელოვანია.','ambivalence','be','important'),
  s('Wir erklären die Ambivalenz.','ჩვენ ურთიერთსაპირისპირო დამოკიდებულებას ვხსნით.','we','explain','ambivalence')
 ],'რას ხსნიან?',['შედეგს','ვარაუდს','ურთიერთსაპირისპირო დამოკიდებულებას'],2),
 p('c2-01','C2','მტკიცებულებები',[
  s('Die Evidenz ist entscheidend.','მტკიცებულებითი სიცხადე გადამწყვეტია.','evidence','be','crucial'),
  s('Wir prüfen die Evidenz.','ჩვენ მტკიცებულებებს ვამოწმებთ.','we','check','evidence')
 ],'რას ამოწმებენ?',['მტკიცებულებებს','ტექსტის სიგრძეს','დროში პროგრესს'],0),
 p('c2-02','C2','ანალოგია',[
  s('Die Analogie ist wichtig.','ანალოგია მნიშვნელოვანია.','analogy','be','important'),
  s('Wir prüfen die Analogie.','ჩვენ ანალოგიას ვამოწმებთ.','we','check','analogy')
 ],'რას ამოწმებენ?',['პურს','ანალოგიას','წიგნს'],1)
 ];
})();
