/* Local diagnostic and course assessments. Original, authored prompts; not official CEFR exams. */
const ExamV15=(()=>{
 const levels=['A1','A2','B1','B2','C1','C2'];
 const skills={grammar:'გრამატიკა',vocab:'ლექსიკა',reading:'წაკითხულის გაგება',form:'წერითი ფორმა'};
 // c(skill,prompt,correct,distractors,why,passage?) — correct is shuffled at session start.
 const c=(skill,prompt,answer,wrong,why,passage='')=>({kind:'choice',skill,prompt,answer,options:[answer,...wrong],why,passage});
 const w=(skill,prompt,answer,why,passage='')=>({kind:'written',skill,prompt,answer,why,passage,lang:'de'});
 const placement={
 A1:[
 c('grammar','Ich ___ in Berlin.','wohne',['wohnen','wohnst','wohnt'],'ich-თან ზმნა wohnen იღებს -e დაბოლოებას.'),
 c('vocab','„სამშაბათი“ გერმანულად','Dienstag',['Donnerstag','Montag','Freitag'],'Dienstag ნიშნავს სამშაბათს.'),
 c('reading','როდის ხსნის მაღაზია?','ცხრა საათზე',['რვა საათზე','ათი საათზე','თორმეტ საათზე'],'um neun Uhr ნიშნავს ცხრა საათზე.','Der Laden öffnet um neun Uhr.'),
 c('grammar','Das ist ___ Buch.','ein',['eine','einen','einem'],'Buch საშუალო სქესისაა (das), სახელობით ბრუნვაში ein.')
 ],
 A2:[
 c('grammar','Gestern ___ ich meine Freundin besucht.','habe',['bin','werde','hat'],'besuchen-ის Perfekt დამხმარე ზმნაა haben; ich → habe.'),
 c('grammar','Ich fahre mit ___ Bus.','dem',['den','der','das'],'mit ყოველთვის დატივს მოითხოვს; der Bus → dem Bus.'),
 c('vocab','Welche Formulierung bittet höflich um Hilfe?','Könnten Sie mir bitte helfen?',['Sie helfen mir gestern.','Ich habe Ihnen geholfen.','Sie müssen nicht kommen.'],'Könnten Sie …? თავაზიანი თხოვნის ფორმაა.'),
 c('reading','რატომ ვერ მიდის ლენა პაემანზე?','ავად არის',['მატარებელი გაუქმდა','დაივიწყა დრო','სხვა ქალაქშია'],'krank ნიშნავს ავადმყოფს.','Hallo Ben, leider kann ich heute nicht kommen. Ich bin krank. Können wir uns morgen treffen?')
 ],
 B1:[
 c('grammar','Ich bleibe zu Hause, weil ich morgen früh ___.','arbeiten muss',['muss arbeiten','müssen arbeite','arbeite muss'],'weil-ის შემდეგ ქვემდებარე წინადადებაში მოდალური უღლებული ზმნა ბოლოში მიდის.'),
 c('grammar','Wenn ich mehr Zeit hätte, ___ ich öfter lesen.','würde',['werde','wäre','hatte'],'ჰიპოთეტურ პირობაში Konjunktiv II: würde + ინფინიტივი.'),
 c('reading','რა არის შეტყობინების მთავარი მოთხოვნა?','პაკეტის აღების დადასტურება',['მისამართის შეცვლა','ფულის დაბრუნება','პაკეტის თავიდან შეკვეთა'],'Teilen Sie uns … mit ნიშნავს გვაცნობეთ.','Ihr Paket liegt ab Montag zur Abholung bereit. Bitte teilen Sie uns mit, an welchem Tag Sie es abholen können.'),
 c('vocab','„sich bewerben“ ნიშნავს…','განაცხადის შეტანას',['უარის თქმას','დაგვიანებას','შესვენებას'],'sich um eine Stelle bewerben — ვაკანსიაზე განაცხადის შეტანა.')
 ],
 B2:[
 c('grammar','Obwohl die Aufgabe schwierig war, ___ sie erfolgreich abgeschlossen.','wurde sie',['sie wurde','wird sie gewesen','sie werden'],'obwohl-ის დაქვემდებარებული ნაწილი პირველ პოზიციას იკავებს; მთავარში ზმნა მეორე პოზიციაზეა.'),
 c('vocab','„etwas in Kauf nehmen“ ნიშნავს…','არასასურველ შედეგთან შეგუებას',['ნივთის გაყიდვას','შეძენის გაუქმებას','ფასის შემცირებას'],'ფიქსირებული გამოთქმა ნიშნავს უარყოფითი შედეგის გაცნობიერებულ მიღებას.'),
 c('reading','რა შეიძლება დავასკვნათ?','მოქნილობა პროდუქტიულობას ყოველთვის არ ზრდის',['კვლევა მხოლოდ დასვენებაზეა','ყველა თანამშრომელი ოფისში მუშაობს','შედეგები ცალსახად დადებითია'],'nicht automatisch გამორიცხავს უნივერსალურ დადებით დასკვნას.','Die Untersuchung bestätigt den Wunsch nach flexiblen Arbeitszeiten, zeigt aber, dass höhere Flexibilität nicht automatisch zu mehr Produktivität führt.'),
 c('grammar','Das ist der Vorschlag, ___ Umsetzung noch geprüft werden muss.','dessen',['deren','dem','denen'],'მამრობითი სქესის ნათესაობითი ნაცვალსახელის გენიტივი: dessen.')
 ],
 C1:[
 c('grammar','Die Zeugin behauptet, sie ___ den Vorfall selbst beobachtet.','habe',['hatte','sei','würde'],'ირიბი გადმოცემის Perfekt: Konjunktiv I von haben + Partizip II.'),
 c('vocab','„einer Vermutung Nachdruck verleihen“ რას ნიშნავს?','ვარაუდის უფრო დამაჯერებლად წარმოჩენას',['ვარაუდის უარყოფას','საბუთის დაკარგვას','ვარაუდის დამალვას'],'Nachdruck verleihen ნიშნავს განსაკუთრებულად ხაზგასმას.'),
 c('reading','რას უსვამს ავტორი ხაზს?','გაზომვის პროცესი თავად ცვლის გასაზომ მოვლენას',['რიცხვები ყოველთვის გაყალბებულია','მეთოდი აღარ გამოიყენება','მოვლენა საერთოდ არ არსებობს'],'der Gegenstand verändert sich durch die Messung მიუთითებს მეთოდოლოგიურ გავლენაზე.','Die Kritik richtet sich weniger gegen die Zahlen als gegen die Annahme eines neutralen Messverfahrens: Der Gegenstand verändert sich durch die Messung.'),
 c('grammar','Die Unterlagen sind bis Freitag ___.','einzureichen',['zu einreichen','eingereicht werden','einreichen zu'],'sein + zu + ინფინიტივი აღნიშნავს ვალდებულებას; გამოყოფად ზმნაში zu შუაში დგას.')
 ],
 C2:[
 c('vocab','„Das überzeugt mich allenfalls bedingt.“ რას გამოხატავს?','მხოლოდ ძალიან შეზღუდულ თანხმობას',['სრულ მხარდაჭერას','სრულ ინფორმაციულ სიცარიელეს','მომავალ გადაწყვეტილებას'],'allenfalls და bedingt ორივე ზღუდავს დადებით შეფასებას.'),
 c('reading','რა არის არგუმენტის ირონიული შინაარსი?','წესის გამარტივებამ პროცედურა უფრო გაართულა',['კონტროლი აღარ საჭიროა','წესი ჯერ არ შექმნილა','ფორმები მომხმარებლებმა უარყვეს'],'„Vereinfachung“ ბრჭყალებში და დამატებითი ფორმები ირონიას ქმნის.','Die angekündigte „Vereinfachung“ beschert den Antragstellern nunmehr drei zusätzliche Formulare.'),
 c('grammar','Die Behauptung, er ___ von nichts gewusst, erscheint wenig plausibel.','habe',['sei','würde','werde'],'wissen-ის დასრულებული წარსული ირიბ მეტყველებაში: er habe gewusst.'),
 c('vocab','„Eine solche Deutung entbehrt nicht einer gewissen Plausibilität.“','განმარტება გარკვეულწილად დამაჯერებელია',['განმარტება სრულიად უაზროა','დამაჯერებლობა დამტკიცდა','განმარტება აკრძალულია'],'ლიტოტესი (ორმაგად შეზღუდული შეფასება) ზომიერ დასტურს გამოხატავს.')
 ]};
 const finalBank={
 A1:[
 c('grammar','Du ___ aus Georgien.','kommst',['kommen','kommt','komme'],'kommen-ის du ფორმაა kommst.'),
 c('grammar','Wir haben ___ Hund.','einen',['ein','eine','einem'],'haben მოითხოვს აკუზატივს; der Hund → einen Hund.'),
 c('vocab','Was ist das Gegenteil von „kalt“?','warm',['klein','langsam','teuer'],'kalt (ცივი) ↔ warm (თბილი).'),
 c('vocab','„ბოდიში!“ გერმანულად','Entschuldigung!',['Guten Appetit!','Bis morgen!','Viel Glück!'],'Entschuldigung — ბოდიში.'),
 c('reading','სად ცხოვრობს ანა?','ჰამბურგში',['კიოლნში','მიუნხენში','ბონში'],'wohne in Hamburg — ვცხოვრობ ჰამბურგში.','Ich heiße Anna. Ich wohne in Hamburg. Meine Schwester wohnt in Köln.'),
 c('reading','რას სვამს პეტერი?','ჩაის',['ყავას','წყალს','რძეს'],'Peter trinkt Tee.','Peter trinkt Tee. Maria trinkt Kaffee.'),
 w('form','ჩაწერე გერმანულად: „დიახ“','ja','ja ნიშნავს დიახს.'),
 w('form','შეავსე: Ich ___ müde. (sein)','bin','sein-ის er/sie/es ფორმა ist-ია, ich-ის ფორმაა bin.'),
 c('grammar','___ Uhr ist es?','Wie viel',['Woher','Wer','Wie lange'],'საათის დასაკითხად: Wie viel Uhr ist es?'),
 c('vocab','„der Bahnhof“ ნიშნავს…','რკინიგზის სადგურს',['აეროპორტს','აფთიაქს','ფოსტას'],'Bahnhof — სარკინიგზო სადგური.')
 ],
 A2:[
 c('grammar','Ich warte ___ den Bus.','auf',['mit','von','aus'],'warten auf + აკუზატივი.'),
 c('grammar','Sie ist gestern nach München ___.','gefahren',['gefahrt','fahren','fährt'],'fahren: Partizip II = gefahren. მიმართულების გადაადგილებასთან sein.'),
 c('vocab','„einen Termin verschieben“ ნიშნავს…','შეხვედრის დროის შეცვლას',['შეხვედრის გაუქმებას','შეხვედრის დასრულებას','მიწერის შეწყვეტას'],'verschieben — გადადება/სხვა დროზე გადატანა.'),
 c('vocab','Wie fragt man nach dem Preis?','Wie viel kostet das?',['Wie weit ist das?','Wie spät ist es?','Wie groß bist du?'],'kosten გამოიყენება ღირებულებაზე კითხვაში.'),
 c('reading','რამდენ ხანს არის დაკეტილი ოფისი?','ორი დღე',['ერთი დღე','ერთი კვირა','სამი კვირა'],'Montag und Dienstag — ორშაბათი და სამშაბათი.','Wegen Renovierung bleibt unser Büro am Montag und Dienstag geschlossen. Ab Mittwoch sind wir wieder da.'),
 c('reading','რა უნდა მიიტანოს პაციენტმა?','დაზღვევის ბარათი',['პასპორტის ფოტო','ფული','წიგნი'],'Versichertenkarte დაზღვევის ბარათია.','Bitte bringen Sie zu Ihrem Arzttermin Ihre Versichertenkarte mit.'),
 w('form','შეავსე: Er ___ gestern sehr viel. (arbeiten, Präteritum)','arbeitete','წესიერი ზმნის Präteritum-ის დაბოლოებაა -te.'),
 w('form','შეავსე: Das Zimmer ist ___ als die Küche. (groß, Komparativ)','größer','groß → größer (Komparativ umlaut-ით).'),
 c('grammar','Ich möchte wissen, ___ der Zug abfährt.','wann',['wenn','denn','als'],'ირიბი დროის კითხვა იწყება wann-ით.'),
 c('grammar','Ich habe den Schlüssel ___ Tisch gelegt.','auf den',['auf dem','in der','vom'],'ორმხრივი წინდებული auf მოძრაობის მიზანთან (wohin?) აკუზატივით.')
 ],
 B1:[
 c('grammar','Das Fahrrad, ___ ich gekauft habe, ist kaputt.','das',['dem','dessen','den'],'Fahrrad საშუალო სქესისაა; kaufen-ის ობიექტის აკუზატივი დას ტოვებს.'),
 c('grammar','___ sie müde war, ging sie noch einkaufen.','Obwohl',['Damit','Sobald','Bevor'],'მიუხედავად დაღლილობისა — წინააღმდეგობას გამოხატავს obwohl.'),
 c('vocab','„eine Frist einhalten“ ნიშნავს…','ვადის დაცვას',['ვადის გახანგრძლივებას','ვადის გაუქმებას','ვადის დავიწყებას'],'einhalten ნიშნავს დადგენილი წესის/ვადის დაცვას.'),
 c('vocab','„mit etwas zufrieden sein“ ნიშნავს…','რაღაცით კმაყოფილ ყოფნას',['რაღაცით გაბრაზებას','რაღაცის მოთხოვნას','რაღაცაზე უარს'],'zufrieden sein — კმაყოფილება.'),
 c('reading','რას სთავაზობენ მოქალაქეებს?','შეკეთების სწავლას',['ახალი ნივთების გაყიდვას','მხოლოდ უფასო ტრანსპორტს','ძველი ნივთების გადაყრას'],'gemeinsam reparieren და lernen ნიშნავს ერთობლივად შეკეთებას სწავლებასთან ერთად.','Im Reparaturcafé können Bürger defekte Geräte mitbringen und gemeinsam mit freiwilligen Helfern lernen, sie zu reparieren.'),
 c('reading','რა უნდა გააკეთოს დაინტერესებულმა პირმა?','წერილობით დარეგისტრირდეს',['ადგილზე ადრე მივიდეს','ტელეფონით გააუქმოს','საწყისი თანხა გადაიხადოს'],'schriftlich anmelden — წერილობით რეგისტრაცია.','Die Teilnahme ist kostenlos. Da nur zwanzig Plätze zur Verfügung stehen, melden Sie sich bitte vorher schriftlich an.'),
 w('form','შეავსე: Ich freue mich ___ deinen Besuch.','auf','მომავალი მოვლენის მოლოდინზე sich freuen auf + აკუზატივი.'),
 w('form','შეავსე: Du hast vergessen, das Fenster ___. (schließen, zu + Inf.)','zu schließen','vergessen + zu + ინფინიტივი.'),
 c('grammar','Die Tür ___ gestern repariert.','wurde',['worden','werde','würde sein'],'პროცესის პასივი წარსულში: wurde + Partizip II.'),
 c('grammar','Ich rufe dich an, ___ ich angekommen bin.','sobald',['obwohl','damit','denn'],'sobald მიუთითებს როგორც კი შესრულებულ მოქმედებაზე.')
 ],
 B2:[
 c('grammar','Hätte er früher angefangen, ___ er jetzt fertig.','wäre',['war','sei','wird'],'არარეალური პირობა: wäre (Konjunktiv II).'),
 c('grammar','Die Zahl der Bewerbungen hat sich im Vergleich ___ Vorjahr verdoppelt.','zum',['des','beim','vom'],'im Vergleich zu + დატივი; zu dem → zum.'),
 c('vocab','„in Betracht ziehen“ ნიშნავს…','განხილვას',['უკან დახევას','გაფუჭებას','ფულის შეგროვებას'],'in Betracht ziehen ნიშნავს ვარიანტის განხილვას.'),
 c('vocab','Welche Formulierung ist in einem formellen Beschwerdebrief passend?','Ich bitte Sie um eine zeitnahe Klärung.',['Mach das sofort weg.','Das ist mir alles egal.','Du sollst das irgendwie regeln.'],'პირველი ფორმა თავაზიანი და ოფიციალურია.'),
 c('reading','რომელია ავტორის პოზიცია?','მარტო სუბსიდირება საკმარისი არ არის',['ყველა სუბსიდია უნდა გაუქმდეს','ფინანსური მხარდაჭერა უსარგებლოა','მხოლოდ ახალი გზებია საჭირო'],'zwar … aber აღნიშნავს შეზღუდულ თანხმობას.','Subventionen können zwar den Umstieg auf öffentliche Verkehrsmittel fördern. Ohne ein zuverlässiges Streckennetz bleiben ihre Wirkungen aber begrenzt.'),
 c('reading','რა არის შეთანხმების პირობა?','დატვირთვა სამართლიანად უნდა განაწილდეს',['ყველა თანამშრომელმა თანაბარი ხელფასი მიიღოს','პროექტი გაუქმდეს','ერთმა გუნდმა იმუშაოს'],'sofern = იმ პირობით, რომ.','Das Team unterstützt den neuen Zeitplan, sofern die zusätzliche Arbeitsbelastung fair verteilt wird.'),
 w('form','შეავსე: Wir nehmen Bezug ___ Ihr Schreiben vom 3. Mai.','auf','Bezug nehmen auf + აკუზატივი.'),
 w('form','შეავსე: Wegen des Sturms ___ der Flug abgesagt werden. (müssen, Präteritum)','musste','müssen-ის Präteritum: musste.'),
 c('grammar','Die Frau, ___ Rat ich vertraue, ist Ärztin.','deren',['dessen','denen','derer'],'die Frau-ს გენიტიური ნათესაობითი ფორმაა deren.'),
 c('grammar','Es handelt sich um eine rechtskräftig ___ Entscheidung. (Partizip II)','getroffene',['treffende','getroffen','zutreffend'],'eine getroffene Entscheidung — მიღებული გადაწყვეტილება; Partizip II იბრუნვის.')
 ],
 C1:[
 c('grammar','Es wird berichtet, der Minister ___ bereits zurückgetreten.','sei',['habe','wäre gewesen','werde sein'],'zurücktreten Perfekt-ში sein-ს იღებს; ირიბ მეტყველებაში sei.'),
 c('grammar','___ der erheblichen Fortschritte bleiben Zweifel.','Ungeachtet',['Wegen dem','Dank den','Seit den'],'ungeachtet + გენიტივი ნიშნავს მიუხედავად.'),
 c('vocab','„Einwände ausräumen“ ნიშნავს…','შენიშვნების საფუძვლის მოხსნას',['შენიშვნების ჩაწერას','კითხვების დამალვას','მიზნის შეცვლას'],'Einwände ausräumen — არგუმენტირებული პასუხით ეჭვის/წინააღმდეგობის მოხსნა.'),
 c('vocab','„Die Maßnahme erweist sich als kontraproduktiv.“','ღონისძიება საპირისპირო, არასასურველ შედეგს იძლევა.',['ღონისძიებამ ყველა მიზანს მიაღწია.','ღონისძიება ჯერ არ ჩატარებულა.','ღონისძიება თავიდანვე უცვლელი იყო.'],'kontraproduktiv ნიშნავს მიზნის საწინააღმდეგო შედეგის გამომწვევს.'),
 c('reading','ტექსტის მიხედვით რომელი გარემოება აკნინებს დასკვნას?','შერჩევითი მონაცემები',['საკმარისი პერიოდი','სხვადასხვა მეთოდი','დეტალური აღწერა'],'nicht repräsentative Stichprobe — არარეპრეზენტაციული შერჩევა.','Die Studie dokumentiert einen deutlichen Zusammenhang. Ihre Aussagekraft wird jedoch dadurch eingeschränkt, dass die Stichprobe nicht repräsentativ ist.'),
 c('reading','რა განსხვავებაა დასახულ მიზანსა და რეალობას შორის?','რეფორმა მონაწილეობას ზრდის, თუმცა არჩევანს არ აუმჯობესებს',['რეფორმა საერთოდ არ მუშაობს','მონაწილეობა შემცირდა','არჩევანი გაიზარდა და მონაწილეობა დაეცა'],'bessere Auswahlmöglichkeiten blieben aus — არჩევანის გაუმჯობესება არ დამდგარა.','Die Reform zielte sowohl auf höhere Beteiligung als auch auf bessere Auswahlmöglichkeiten. Die Beteiligung ist gestiegen, bessere Auswahlmöglichkeiten blieben indes aus.'),
 w('form','შეავსე: Die Ergebnisse lassen sich nur schwer ___ Einklang bringen.','in','in Einklang bringen — შეთავსება.'),
 w('form','შეავსე: Die Kommission besteht darauf, dass der Vorschlag erneut ___ wird. (prüfen, Partizip II)','geprüft','პროცესის პასივი: geprüft wird.'),
 c('grammar','Eine Überprüfung ist ___, bevor weitere Schritte beschlossen werden. (durchführen, sein + zu)','durchzuführen',['zu durchführen','durchgeführt werden','durchführend'],'durchführen გამოყოფადი ზმნაა: durchzuführen.'),
 c('vocab','რა მნიშვნელობა აქვს „nicht zuletzt“?','მნიშვნელოვნად, სხვა ფაქტორებთან ერთად',['ყველაზე ბოლოს დროში','არც ერთხელ','მხოლოდ ბოლოს'],'nicht zuletzt ხაზს უსვამს ერთ-ერთ განსაკუთრებით მნიშვნელოვან ფაქტორს.')
 ],
 C2:[
 c('grammar','Er schien die Tragweite der Entscheidung nicht ___ zu haben.','erfasst',['erfassen','erfassend','erfasst worden'],'დასრულებული ინფინიტივი აქტივში: erfasst zu haben.'),
 c('grammar','Die Daten, ___ man sich bislang gestützt hatte, erwiesen sich als unvollständig.','auf die',['auf denen','woran sie','deren sich'],'sich stützen auf + აკუზატივი; მრავლობითში die.'),
 c('vocab','„Das Argument greift zu kurz.“','არგუმენტი საკითხს საკმარისად სრულად არ მოიცავს.',['არგუმენტი მეტისმეტად გრძელია.','არგუმენტი საკითხს სრულად ხსნის.','არგუმენტი გაუქმებულ კანონზეა.'],'zu kurz greifen გადატანითი მნიშვნელობით არასაკმარის ან ზედაპირულ ახსნას ნიშნავს.'),
 c('vocab','„Er hat die Kritik mit einem Achselzucken abgetan.“','მან კრიტიკა არასერიოზულად მიიღო.',['მან კრიტიკა სიღრმისეულად გამოიკვლია.','მან კრიტიკისთვის დროულად უპასუხა.','მან კრიტიკის დეტალები დაამტკიცა.'],'mit einem Achselzucken abtun გამოხატავს გულგრილ უარყოფას.'),
 c('reading','რას გვთავაზობს ავტორი?','საკითხის სხვაგვარად დასმას და არა მხოლოდ მეთოდის შეცვლას',['კვლევის დაუყოვნებლივ შეწყვეტას','დამატებითი მონაცემების აკრძალვას','პირველი პასუხის უცვლელად მიღებას'],'weniger … als vielmehr მიუთითებს პირველის ნაცვლად მეორის პრიორიტეტზე.','Im Kern bedarf es weniger einer Verfeinerung des bestehenden Verfahrens als vielmehr einer Neubestimmung der Frage, auf die es antworten soll.'),
 c('reading','რომელი პარადოქსია აღწერილი?','ზედმეტი უსაფრთხოების მცდელობა ზრდის მოწყვლადობას',['დაცვა ყოველთვის ზრდის ხარჯებს','საფრთხე აღარ არსებობს','გამოცდილება ტექნოლოგიას აუქმებს'],'Verzicht auf Redundanzen და Anfälligkeit für Störungen მიუთითებს დამცავი სტრატეგიის უარყოფით შედეგზე.','Das Streben nach einem vermeintlich störungsfreien System hat dazu geführt, dass auf Redundanzen verzichtet wurde – ausgerechnet dadurch nahm die Anfälligkeit für Störungen zu.'),
 w('form','შეავსე: Die Schlussfolgerung lässt Zweifel ___ ihrer Gültigkeit aufkommen.','an','Zweifel an + დატივი.'),
 w('form','შეავსე: Der Einwand entbehrt jeder ___. (Grundlage, Genitiv Singular)','Grundlage','entbehren მოითხოვს გენიტივს: jeder Grundlage.'),
 c('grammar','___ die Argumentation der Gegenseite stichhaltig, müsste die These revidiert werden.','Wäre',['War','Wird','Werde'],'შებრუნებული პირობითი წინადადება Konjunktiv II-ით: Wäre …, müsste ….'),
 c('vocab','„Die Sache ist nicht von der Hand zu weisen.“','საკითხის/არგუმენტის უარყოფა მარტივად შეუძლებელია.',['საკითხი ხელით უნდა გადავიტანოთ.','საკითხი უეჭველად გადაწყვეტილია.','საკითხი მნიშვნელობას მოკლებულია.'],'nicht von der Hand zu weisen — სარწმუნო არგუმენტის ადვილად ვერ უარყოფა.')
 ]};
 function data(){let d=state.exams;if(!d||typeof d!=='object'||Array.isArray(d))d=state.exams={};if(!Array.isArray(d.history))d.history=[];if(!levels.includes(d.level))d.level=levels.includes(state.bankLevel)?state.bankLevel:'A1';return d}
 const escText=x=>esc(x);
 const shuffle=a=>E.seedShuffle(a,Math.floor(Math.random()*2147483647));
 function authored(list,level){return list.map(q=>({...q,level,...(q.kind==='choice'?{options:shuffle(q.options)}:{})}))}
 function session(){let s=data().session;return s&&['placement','final','prep'].includes(s.mode)&&levels.includes(s.level)&&Array.isArray(s.tasks)&&s.tasks.length<=24&&s.tasks.every(q=>q&&['choice','written'].includes(q.kind)&&Object.prototype.hasOwnProperty.call(skills,q.skill)&&levels.includes(q.level)&&typeof q.prompt==='string'&&typeof q.answer==='string'&&(q.kind==='written'||Array.isArray(q.options)&&q.options.includes(q.answer)&&q.options.every(x=>typeof x==='string')))&&Array.isArray(s.answers)&&s.answers.every(a=>a&&typeof a.chosen==='string'&&typeof a.right==='boolean')&&Number.isInteger(s.index)&&s.index>=0&&s.index<=s.tasks.length&&s.index===s.answers.length?s:null}
 function title(mode){return {placement:'დონის განმსაზღვრელი ტესტი',final:'დონის შემაჯამებელი შეფასება',prep:'გამოცდისთვის პრაქტიკა'}[mode]||'შეფასება'}
 function available(l){return Object.keys(state.words||{}).filter(id=>BANK.ids[canonicalId(id)]===l&&isPracticeWord(id)).map(canonicalId).filter((x,i,a)=>a.indexOf(x)===i).length}
 function history(){return data().history.filter(x=>x&&['placement','final','prep'].includes(x.mode)&&levels.includes(x.level)&&Number.isFinite(x.at)&&Number.isFinite(x.percent)&&x.percent>=0&&x.percent<=100).slice(0,20)}
 function hub(){
  let d=data(),s=session(),l=d.level,old=history(),diagnostic=old.find(x=>x.mode==='placement');
  const levelTiles=levels.map(level=>{let best=old.filter(x=>x.mode==='final'&&x.level===level).sort((a,b)=>b.percent-a.percent)[0];return '<button class="exam-level '+(l===level?'active':'')+'" data-act="exam-level" data-level="'+level+'" aria-pressed="'+(l===level)+'"><b>'+level+'</b><small>'+(best?best.percent+'% · საუკეთესო':'შეფასება')+'</small></button>'}).join('');
  shell(heading('დონის შეფასება და გამოცდები','A1–C2 · ადგილობრივი შეფასებები')+
   '<section class="exam-intro card"><div class="exam-kicker">'+png('progress','exam-emblem')+'<span>საკუთარი ცოდნის შემოწმება</span></div><h2>რა იცი უკვე?</h2><p class="sub">სწორი დასაწყისი და გასამეორებელი უნარების აღმოჩენა. შეფასება არ არის ოფიციალური სერტიფიკატი და არ მოიცავს სრულ მოსმენასა და საუბარს.</p></section>'+
   (s&&!s.done?'<section class="exam-resume card"><h3>დაწყებული შეფასება</h3><p class="sub">'+escText(title(s.mode))+' · '+(s.index+1)+'/'+s.tasks.length+'</p>'+act('გაგრძელება','exam-resume','primary')+'</section>':'')+
   '<section class="exam-card card"><div class="exam-card-title">'+png('test','exam-emblem')+'<div><h2>დონის განმსაზღვრელი</h2><p class="sub">4 კითხვა თითო დონეზე · ეტაპობრივად</p></div></div><p>იწყება A1-ით. ცოდნის მიხედვით გადადიხარ შემდეგ საფეხურზე. შეიძლება შეგხვდეს სიტყვები, რომლებიც ჯერ არ გისწავლია.</p>'+(diagnostic?'<p class="exam-badge">ბოლო რეკომენდაცია: '+escText(diagnostic.recommendation)+'</p>':'')+act('დონის განსაზღვრა','exam-start','primary','data-mode="placement"')+'</section>'+
   (typeof AssessmentV16!=='undefined'?'<section class="exam-card card"><div class="exam-card-title">'+png('test','exam-emblem')+'<div><h2>დროით გამოცდა და პერსონალური პრაქტიკა</h2><p class="sub">ნასწავლი სიტყვები და რეალური შეცდომები</p></div></div>'+act('გახსნა','nav','secondary','data-page="assessment-v16"')+'</section>':'')+
   '<section class="section"><h2>აირჩიე დონე</h2><div class="exam-level-grid">'+levelTiles+'</div></section>'+
   '<section class="exam-card card"><div class="exam-card-title">'+png('grammar','exam-emblem')+'<div><h2>'+l+' · შემაჯამებელი შეფასება</h2><p class="sub">10 კითხვა · გრამატიკა, ლექსიკა, კითხვა, წერითი ფორმა</p></div></div><p>დონის დამოუკიდებელი შეფასება, არა სიტყვების ყოველდღიური პრაქტიკა. გაიგებ, რაში გჭირდება დამატებითი მუშაობა. იხსნება ამ დონეზე 10 ნასწავლი ან გასამეორებელი სიტყვის დაგროვების შემდეგ.</p>'+act('შეფასების დაწყება','exam-start','primary','data-mode="final" '+(available(l)>=10?'':'disabled'))+'</section>'+
   '<section class="exam-card card"><div class="exam-card-title">'+png('book','exam-emblem')+'<div><h2>'+l+' · გამოცდისთვის პრაქტიკა</h2><p class="sub">'+available(l)+' ნასწავლი / საშუალო სიტყვა</p></div></div><p>განმეორებითი დავალებები მხოლოდ შენს ნასწავლ და საშუალო სირთულის სიტყვებზე. შეცდომების ახსნა და შეფასება; სიტყვების სტატუსი უცვლელი რჩება.</p>'+act('სავარჯიშოების დაწყება','exam-start','primary','data-mode="prep" '+(available(l)?'':'disabled'))+'<div class="spaced">'+act('გრამატიკის მომზადება','nav','secondary','data-page="grammar-plus"')+'</div></section>'+
   (old.length?'<section class="section"><h2>ბოლო შედეგები</h2><div class="exam-history card">'+old.slice(0,8).map(x=>'<div class="exam-history-row"><div><b>'+escText(title(x.mode))+'</b><small>'+escText(x.level)+' · '+new Date(x.at).toLocaleDateString('ka-GE')+'</small></div><strong>'+escText(x.percent)+'%</strong></div>').join('')+'</div></section>':''),'home',false)
 }
 function prepTasks(l,rows){let pool=shuffle(rows.filter(w=>isPracticeWord(w.id)&&w.de&&w.ka));let qs=[];for(let i=0;i<Math.min(10,pool.length);i++){let word=pool[i],others=pool.filter(x=>x.id!==word.id&&E.normalizeAnswer(x.de)!==E.normalizeAnswer(word.de)&&E.normalizeAnswer(x.ka)!==E.normalizeAnswer(word.ka));let q;if(i%3===0){let unique=[...new Map(others.map(x=>[E.normalizeAnswer(x.ka),x.ka])).values()].slice(0,3);q=unique.length>=2?c('vocab','აირჩიე ქართული თარგმანი',word.ka,unique,word.de+' — '+word.ka,word.de):{...w('form','ჩაწერე გერმანულად',word.de,word.de+' — '+word.ka,word.ka),lang:'de'}}
 else if(i%3===1)q={...w('form','ჩაწერე გერმანულად',word.de,word.de+' — '+word.ka,word.ka),lang:'de'};
 else {q={...w('vocab','ჩაწერე ქართულად',word.ka,word.de+' — '+word.ka,word.de),lang:'ka',alternatives:Array.isArray(word.alternatives)?word.alternatives.filter(x=>typeof x==='string'):[]}}
 qs.push({...q,level:l,wordId:word.id,...(q.kind==='choice'?{options:shuffle(q.options)}:{})})}
 return qs}
 async function start(mode){
  if(!['placement','final','prep'].includes(mode))return;let d=data(),s=session();if(s&&!s.done&&!confirm('დაწყებული შეფასება ჩანაცვლდეს ახალი შეფასებით?'))return;
  let l=mode==='placement'?'A1':d.level,qs;if(mode==='final'&&available(l)<10)return;
  if(mode==='prep'){let mark=view;try{qs=prepTasks(l,await loadLevel(l))}catch{return}if(view!==mark)return;if(!qs.length){alert('ჯერ არ არის საკმარისი ნასწავლი სიტყვები.');return}}
  else qs=authored(mode==='placement'?placement[l]:finalBank[l],l);
  d.session={mode,level:l,tasks:qs,answers:[],index:0,draft:'',done:false,startedAt:Date.now()};
  save();setPage('exam-run');
 }
 function isRight(q,chosen){return q.kind==='choice'?q.answer===chosen:E.textAnswerCorrect(chosen,q.answer)||(q.alternatives||[]).some(a=>E.textAnswerCorrect(chosen,a))}
 function answer(chosen){
  let s=session(),q=s?.tasks[s.index];if(!q||s.done||s.answers.length!==s.index||typeof chosen!=='string'||!E.normalizeAnswer(chosen)||q.kind==='choice'&&!q.options.includes(chosen))return;
  if(s.mode==='prep'&&q.wordId&&!isPracticeWord(q.wordId)){s.tasks.splice(s.index,1);s.draft='';save();render();return}
  const right=isRight(q,chosen);s.answers.push({chosen,right});if(s.mode==='prep'){if(typeof observePractice==='function')observePractice(q.wordId,right,q.kind==='written'?'production':'recognition',s,'exam-prep:'+s.index);state.practice=(state.practice||0)+1;if(typeof growthEvent==='function')growthEvent('answer',{id:'exam:'+q.wordId+':'+q.kind,correct:right})}s.index++;s.draft='';
  if(s.index>=s.tasks.length){if(s.mode==='placement'){let recent=s.answers.slice(-4),levelIx=levels.indexOf(s.level);if(recent.filter(a=>a.right).length>=3&&levelIx<5){s.level=levels[levelIx+1];s.tasks.push(...authored(placement[s.level],s.level))}else return finish(s)}else return finish(s)}
  save();render();
 }
 function breakdown(s){return Object.keys(skills).map(k=>{let all=s.tasks.map((q,i)=>({q,a:s.answers[i]})).filter(x=>x.q.skill===k&&x.a);return {skill:k,total:all.length,correct:all.filter(x=>x.a.right).length}}).filter(x=>x.total)}
 function finish(s){if(s.done)return;s.done=true;s.at=Date.now();let correct=s.answers.filter(x=>x.right).length;s.percent=E.percent(correct,s.answers.length);
  if(s.mode==='placement'){let passed=levels.filter(l=>{let results=s.tasks.map((q,i)=>({q,a:s.answers[i]})).filter(x=>x.q.level===l&&x.a);return results.length===4&&results.filter(x=>x.a.right).length>=3});let last=passed.at(-1),ix=last?levels.indexOf(last):0;s.recommendation=last?levels[Math.min(ix+1,5)]:'A1';s.lastPassed=last||null}
  let record={mode:s.mode,level:s.mode==='placement'?s.recommendation:s.level,at:s.at,percent:s.percent,correct,total:s.answers.length,skills:breakdown(s),recommendation:s.recommendation||null};let d=data();d.history.unshift(record);d.history=d.history.slice(0,30);save();render();
 }
 function run(){
  let s=session();if(!s)return setPage('exams');if(s.done)return result(s);
  while(s.mode==='prep'&&s.tasks[s.index]?.wordId&&!isPracticeWord(s.tasks[s.index].wordId)){s.tasks.splice(s.index,1)}
  let q=s.tasks[s.index];if(!q)return finish(s);
  let progress=s.mode==='placement'?s.tasks.slice(0,s.index).filter(t=>t.level===q.level).length:s.index,max=s.mode==='placement'?4:s.tasks.length;
  let body=heading(title(s.mode),q.level+' · '+(progress+1)+' / '+max)+bar(progress/max*100)+'<section class="exam-question card"><span class="exam-badge">'+escText(skills[q.skill])+'</span><h2>'+escText(q.prompt)+'</h2>'+(q.passage?'<div class="exam-passage" lang="'+(s.mode==='prep'&&q.kind==='written'&&q.lang==='de'?'ka':'de')+'">'+escText(q.passage)+'</div>':'');
  if(q.kind==='choice')body+=q.options.map((x,i)=>act(escText(x),'exam-answer','exam-option','data-i="'+i+'"')).join('');
  else body+='<form id="exam-form"><label for="exam-input">'+(q.lang==='ka'?'ქართული პასუხი':'გერმანული პასუხი')+'</label><input class="search" id="exam-input" lang="'+(q.lang==='ka'?'ka':'de')+'" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="240" required value="'+escText(s.draft)+'" placeholder="ჩაწერე პასუხი">' + '<button class="primary spaced" type="submit">შემდეგი →</button></form>';
  body+='</section><p class="notice">პასუხები და ახსნა გამოჩნდება დასრულების შემდეგ. პროგრესი ავტომატურად ინახება.</p>'+act('დაბრუნება შეფასებებში','nav','secondary','data-page="exams"');
  shell(body,'home',false);
  let f=document.querySelector('#exam-form');if(f){let input=f.querySelector('input');input.addEventListener('input',()=>{s.draft=input.value;save()});f.addEventListener('submit',e=>{e.preventDefault();answer(input.value)})}
 }
 function result(s){
  let bs=breakdown(s),n=s.answers.length,correct=s.answers.filter(a=>a.right).length,placementMode=s.mode==='placement';
  let message=placementMode?(s.lastPassed?'ამ მოკლე ტესტში ბოლო წარმატებული დონეა '+s.lastPassed+'. რეკომენდებული სასწავლო საწყისი: '+s.recommendation+'.':'გირჩევ A1-დან დაიწყო.'):n===0?'შეფასება არ ჩატარებულა.':s.mode==='prep'?'გაიმეორე შეცდომიანი პასუხები.':s.percent>=70?'ამ შეზღუდულ შეფასებაში მიზანი შესრულებულია.':'კარგი იქნება დამატებით გაიმეორო ეს დონე.';
  shell(heading('შეფასების შედეგი',title(s.mode))+'<section class="exam-result result">'+png('progress','result-png')+'<div class="exam-score">'+(n?s.percent:0)+'%</div><h2>'+correct+' / '+n+' სწორი პასუხი</h2><p>'+escText(message)+'</p></section>'+(placementMode?'<p class="notice">მოკლე, არაოფიციალური რეკომენდაციაა. რეალური ენობრივი დონისთვის საჭიროა მოსმენა, საუბარი და წერითი უნარების უფრო სრული შეფასება.</p>':'')+
   '<section class="section"><h2>უნარების შედეგები</h2><div class="exam-breakdown card">'+bs.map(a=>'<div><div class="heading"><b>'+skills[a.skill]+'</b><small>'+a.correct+'/'+a.total+'</small></div>'+bar(E.percent(a.correct,a.total))+'</div>').join('')+'</div></section>'+
   '<section class="section"><h2>პასუხები და ახსნა</h2>'+s.tasks.slice(0,n).map((q,i)=>{let a=s.answers[i];return '<div class="exam-review card"><span class="exam-mark '+(a.right?'good':'wrong')+'">'+(a.right?'✓':'!')+'</span><div><b>'+escText(q.prompt)+'</b>'+(q.passage?'<p class="sub">'+escText(q.passage)+'</p>':'')+'<p class="sub">შენი პასუხი: '+escText(a.chosen)+'</p><p><strong>სწორი: '+escText(q.answer)+'</strong></p><p class="sub">'+escText(q.why)+'</p></div></div>'}).join('')+'</section>'+act('შეფასებებზე დაბრუნება','nav','primary','data-page="exams"'),'home',false)
 }
 function action(b){let a=b?.dataset?.act;if(!a?.startsWith('exam-'))return false;if(a==='exam-level'&&levels.includes(b.dataset.level)){data().level=b.dataset.level;save();render()}else if(a==='exam-start')start(b.dataset.mode);else if(a==='exam-resume'&&session())setPage('exam-run');else if(a==='exam-answer'){let s=session(),q=s?.tasks[s.index],val=q?.options?.[Number(b.dataset.i)];if(typeof val==='string')answer(val)}return true}
 return {hub,run,action,history,placement,finalBank,prepTasks,isRight};
})();
