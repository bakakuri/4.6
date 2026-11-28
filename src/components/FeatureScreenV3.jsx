import { useEffect, useMemo, useState } from 'react'
import { LANG } from '../theme.js'
import { getStats, getProgress, getPracticeQueueCount } from '../utils/db.js'
import { getFriends, getPendingFriends } from '../utils/friends.js'

const screens={
 grammar:{title:'გრამატიკის სტუდია',eyebrow:'GRAMMAR STUDIO',desc:'გაიგე წესები მაგალითებით, შეამოწმე ცოდნა და იმუშავე შეცდომებზე.',icon:'📖',art:'👩🏻‍🏫',tone:'lilac',note:'გაიგე · ივარჯიშე · გაიმეორე',links:[['path','🗺️','სასწავლო გზა'],['exercises','🎯','სავარჯიშოები'],['dictionary','📚','ლექსიკონი']],steps:[['01','წაიკითხე ახსნა'],['02','შეასრულე ტესტი'],['03','გაიმეორე შეცდომები']]},
 exercises:{title:'სავარჯიშოების არენა',eyebrow:'PRACTICE ARENA',desc:'გამოსცადე ცოდნა მოსმენით, მეტყველებით, წერით და ინტერაქტიული დავალებებით.',icon:'🎮',art:'🎧',tone:'sky',note:'Practice makes progress',links:[['flashcards','🃏','სიტყვები'],['grammar','📖','გრამატიკა'],['practiceQueue','🔁','გამეორება']],steps:[['🎧','მოსმენა'],['🎤','მეტყველება'],['✍️','წერა']]},
 profile:{title:'ჩემი პროგრესი',eyebrow:'MY LEARNING SPACE',desc:'აკონტროლე შენი განვითარების გზა, სერია, მიღწევები და სასწავლო მიზნები.',icon:'📊',art:'🏆',tone:'mint',note:'ყოველი დღე მნიშვნელოვანია',links:[['path','🗺️','გააგრძელე სწავლა'],['learnedWords','✅','ნასწავლი'],['settings','⚙️','პარამეტრები']],steps:[['01','შედეგები'],['02','მიღწევები'],['03','ახალი მიზნები']]},
 friends:{title:'საზოგადოება და მეგობრები',eyebrow:'LEARNING COMMUNITY',desc:'მოძებნე თანამოაზრეები, გაუგზავნე მეგობრობის მოწვევა და ერთად ივარჯიშეთ.',icon:'👥',art:'🤝',tone:'pink',note:'ერთად სწავლა უფრო საინტერესოა',links:[['chat','💬','საერთო ჩატი'],['duel','⚔️','დუელი'],['profile','👤','პროფილი']],steps:[['01','იპოვე მეგობარი'],['02','გააგზავნე მოწვევა'],['03','დაიწყეთ დუელი']]},
 duel:{title:'სიტყვების დუელი',eyebrow:'FRIENDLY CHALLENGE',desc:'გაარკვიე, რამდენად სწრაფად გახსენდება ნასწავლი სიტყვები მეგობრულ შეჯიბრებაში.',icon:'⚔️',art:'🏅',tone:'peach',note:'ვარჯიში თამაშის ფორმით',links:[['friends','👥','მეგობრები'],['exercises','🎮','ვარჯიში'],['profile','📊','შედეგები']],steps:[['01','აირჩიე მეტოქე'],['02','უპასუხე კითხვებს'],['03','შეადარე შედეგები']]},
 settings:{title:'ანგარიშის პარამეტრები',eyebrow:'PERSONAL SETTINGS',desc:'მოირგე სასწავლო გამოცდილება: ენა, თემა, ტექსტის ზომა და შეტყობინებები.',icon:'⚙️',art:'🎨',tone:'sky',note:'სწავლა შენს ტემპში',links:[['profile','👤','პროფილი'],['customWords','✍️','ჩემი სიტყვები'],['path','🗺️','სასწავლო გზა']],steps:[['🎨','თემა'],['🌍','ენა'],['🔔','შეტყობინებები']]},
 admin:{title:'ადმინისტრატორის ცენტრი',eyebrow:'ADMIN CONTROL CENTER',desc:'მომხმარებლები, გაკვეთილები, სიტყვები, სავარჯიშოები და მოდერაცია ერთ სივრცეში.',icon:'🛡️',art:'👑',tone:'lilac',note:'კონტენტის უსაფრთხო მართვა',links:[['home','🏠','მთავარი'],['grammar','📖','გრამატიკა'],['dictionary','📚','ლექსიკონი']],steps:[['👥','მომხმარებლები'],['📝','კონტენტი'],['📈','ანალიტიკა']]},
 customWords:{title:'ჩემი სიტყვების კოლექცია',eyebrow:'PERSONAL VOCABULARY',desc:'შექმენი შენი ლექსიკონი და დაამატე ფრაზები, რომლებიც ყოველდღიურ ცხოვრებაში გჭირდება.',icon:'✍️',art:'📒',tone:'mint',note:'შენი სიტყვები · შენი პროგრესი',links:[['dictionary','📚','ლექსიკონი'],['flashcards','🃏','ფლეშქარდები'],['profile','📊','პროფილი']],steps:[['01','დაამატე'],['02','მოუსმინე'],['03','გაიმეორე']]},
 practiceQueue:{title:'ინტერვალური გამეორება',eyebrow:'SMART REVIEW',desc:'განამტკიცე რთული სიტყვები და დაუბრუნდი იმას, რაც კიდევ დასამახსოვრებელია.',icon:'🔁',art:'🧠',tone:'peach',note:'დაიმახსოვრე უკეთ',links:[['flashcards','🃏','ფლეშქარდები'],['dictionary','📚','ლექსიკონი'],['path','🗺️','სასწავლო გზა']],steps:[['01','შეარჩიე'],['02','გაიმეორე'],['03','გაიმაგრე']]},
 learnedWords:{title:'ნასწავლი სიტყვები',eyebrow:'VOCABULARY PROGRESS',desc:'დაათვალიერე ათვისებული სიტყვები, შეამოწმე შენი მიღწევები და გააგრძელე სწავლა.',icon:'✅',art:'📚',tone:'mint',note:'ერთი სიტყვით მეტი ყოველდღე',links:[['flashcards','🃏','ფლეშქარდები'],['practiceQueue','🔁','გამეორება'],['profile','📊','პროგრესი']],steps:[['01','ნასწავლი'],['02','გამეორება'],['03','ახალი მიზანი']]}
}
const format=n=>(Number(n)||0).toLocaleString('en-US')
export default function FeatureScreenV3({kind,lang,onNav,user,children}){
 const data=screens[kind]||screens.grammar
 const [metrics,setMetrics]=useState(null)
 const [loadError,setLoadError]=useState(false)
 useEffect(()=>{
   let current=true
   setMetrics(null);setLoadError(false)
   if(!user?.id)return()=>{current=false}
   const read=async()=>{
     if(kind==='profile'){
       const s=await getStats(user.id,lang)
       return [['⚡',format(s.xp),'დაგროვილი XP'],['🔥',format(s.streak),'დღიანი სერია'],['📚',format(s.learned),'ნასწავლი სიტყვა']]
     }
     if(kind==='friends'){
       const [friends,pending]=await Promise.all([getFriends(user.id),getPendingFriends(user.id)])
       return [['👥',format(friends.length),'მეგობარი'],['📩',format(pending.length),'მოწვევა'],['⚔️','∞','სასწავლო დუელები']]
     }
     if(kind==='practiceQueue'){
       const count=await getPracticeQueueCount(user.id,lang)
       return [['🔁',format(count),'გამეორების სიაში'],['🃏','3','სიტყვის შეფასება'],['✅','A1–C2','სასწავლო დონეები']]
     }
     if(kind==='learnedWords'){
       const p=await getProgress(user.id,lang)
       return [['📚',format(Object.values(p).filter(x=>x.mastery>=100).length),'ნასწავლი სიტყვა'],['🔁',format(Object.values(p).filter(x=>x.mastery<100).length),'სასწავლი სიტყვა']]
     }
     return null
   }
   read().then(x=>{if(current)setMetrics(x)}).catch(()=>{if(current)setLoadError(true)})
   return()=>{current=false}
 },[kind,lang,user?.id])
 const langName=LANG[lang]?.ka||'უცხო ენა'
 const tiles=useMemo(()=>data.steps,[data])
 return <div className={'lm31-feature lm31-'+data.tone} data-page={kind}>
   <section className="lm31-intro">
     <div className="lm31-intro-copy">
       <div className="lm31-eyebrow"><span>{data.icon}</span>{data.eyebrow}<b>{LANG[lang]?.flag} {langName}</b></div>
       <h1>{data.title}</h1>
       <p>{data.desc}</p>
       <div className="lm31-intro-links">
         {data.links.map(([id,icon,name])=><button key={id} className="lm31-link" type="button" onClick={()=>onNav(id)}>{icon} {name} <span aria-hidden="true">↗</span></button>)}
       </div>
     </div>
     <div className="lm31-art" aria-hidden="true"><div className="lm31-orbit lm31-orbit-one"/><div className="lm31-orbit lm31-orbit-two"/><span className="lm31-mascot">{data.art}</span><small>✨</small><b>✦</b></div>
   </section>
   <section className="lm31-summary" aria-label="სასწავლო ეტაპები და პროგრესი">
     {metrics?.length?metrics.map(([ico,value,label],i)=><div className="lm31-mini" key={label}><span className="lm31-mini-symbol">{ico}</span><div><strong>{value}</strong><small>{label}</small></div></div>)
     :tiles.map(([ico,name],i)=><div className="lm31-mini" key={i}><span className="lm31-mini-symbol">{ico.length>2?'✨':ico}</span><div><strong>{name}</strong><small>{i===0?'პირველი ნაბიჯი':i===1?'განვითარება':'მეტი ცოდნა'}</small></div></div>)}
   </section>
   {loadError&&<p role="status" className="lm31-notice">პროგრესის მაჩვენებლები დროებით მიუწვდომელია. ძირითადი ფუნქციები ისევ ხელმისაწვდომია.</p>}
   <div className="lm31-workbar"><div><span className="lm31-workdot"/><strong>შენი სამუშაო სივრცე</strong><small>{data.note}</small></div><span className="lm31-available">● სასწავლო მასალა</span></div>
   <div className="lm31-body">{children}</div>
 </div>
}
