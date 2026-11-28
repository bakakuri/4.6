import { LANG } from '../theme.js'

const config={
  grammar:{label:'GRAMMAR STUDIO',title:'გრამატიკის სტუდია',subtitle:'გაიგე წესები მაგალითებით, შეამოწმე ცოდნა და იმუშავე შეცდომებზე.',icon:'📖',art:'👩🏻‍🏫',color:'violet',links:[['path','🗺️','სასწავლო გზა'],['exercises','🎯','სავარჯიშოები'],['dictionary','📚','ლექსიკონი']]},
  exercises:{label:'PRACTICE ARENA',title:'სავარჯიშოების არენა',subtitle:'გაივარჯიშე მოსმენაში, წარმოთქმაში, წერასა და ტესტებში.',icon:'🎮',art:'🎧',color:'blue',links:[['flashcards','🃏','სიტყვები'],['grammar','📖','გრამატიკა'],['practiceQueue','🔁','გამეორება']]},
  profile:{label:'MY LEARNING PROFILE',title:'ჩემი პროგრესი',subtitle:'შენი ცოდნა, XP, სერია, აქტივობა და მიღწევები ერთ სივრცეში.',icon:'📊',art:'🏆',color:'green',links:[['path','🗺️','გაგრძელება'],['learnedWords','✅','ნასწავლი სიტყვები'],['settings','⚙️','პარამეტრები']]},
  friends:{label:'LEARNING COMMUNITY',title:'საზოგადოება და მეგობრები',subtitle:'იპოვე თანამოაზრეები, გაუგზავნე მოწვევა და ისწავლეთ ერთად.',icon:'👥',art:'🤝',color:'rose',links:[['chat','💬','საერთო ჩატი'],['duel','⚔️','დუელი'],['profile','👤','ჩემი პროფილი']]},
  duel:{label:'FRIENDLY CHALLENGE',title:'სიტყვების დუელი',subtitle:'დაუპირისპირდი მეგობარს ცოდნაში — ყოველ კითხვას მნიშვნელობა აქვს.',icon:'⚔️',art:'🏅',color:'orange',links:[['friends','👥','მეგობრები'],['exercises','🎮','სავარჯიშოები'],['profile','📊','პროგრესი']]},
  settings:{label:'YOUR ACCOUNT',title:'პარამეტრები',subtitle:'მართე სასწავლო ენა, თემა, პროფილის დეტალები და შეტყობინებები.',icon:'⚙️',art:'🎨',color:'blue',links:[['profile','👤','პროფილი'],['customWords','✍️','ჩემი სიტყვები'],['path','🗺️','სასწავლო გზა']]},
  admin:{label:'ADMIN CONTROL CENTER',title:'ადმინისტრირება',subtitle:'მომხმარებლების, სასწავლო მასალისა და საზოგადოების მართვის სივრცე.',icon:'🛡️',art:'👑',color:'violet',links:[['home','🏠','მთავარი'],['grammar','📖','გრამატიკა'],['dictionary','📚','ლექსიკონი']]},
  customWords:{label:'PERSONAL VOCABULARY',title:'ჩემი სიტყვები',subtitle:'შექმენი პირადი ლექსიკონი, დაამატე ახალი ფრაზები და განმარტებები.',icon:'✍️',art:'📝',color:'green',links:[['dictionary','📚','ლექსიკონი'],['flashcards','🃏','ფლეშქარდები'],['profile','📊','პროფილი']]},
  practiceQueue:{label:'SMART REVIEW',title:'გამეორების სია',subtitle:'მოუარე რთულ სიტყვებს და განამტკიცე უკვე ნასწავლი.',icon:'🔁',art:'🧠',color:'orange',links:[['flashcards','🃏','ფლეშქარდები'],['dictionary','📚','ლექსიკონი'],['path','🗺️','სასწავლო გზა']]},
  learnedWords:{label:'VOCABULARY PROGRESS',title:'ნასწავლი სიტყვები',subtitle:'დაათვალიერე უკვე შესწავლილი სიტყვები და დაუბრუნდი გამეორებებს.',icon:'✅',art:'📚',color:'green',links:[['flashcards','🃏','ფლეშქარდები'],['practiceQueue','🔁','გამეორება'],['profile','📊','პროგრესი']]},
}

export default function FeatureScreenV3({kind,lang,onNav,children}){
  const data=config[kind]||config.grammar
  return <div className={'lm-feature lm-feature-'+data.color}>
    <section className="lm-feature-hero">
      <div className="lm-feature-copy">
        <div className="lm-eyebrow">{data.icon} {data.label} · {LANG[lang]?.ka || 'სწავლა'}</div>
        <h1>{data.title}</h1>
        <p>{data.subtitle}</p>
        <div className="lm-feature-quicklinks">
          {data.links.map(([page,icon,label])=><button key={page} type="button" className="lm-feature-shortcut" onClick={()=>onNav(page)}>{icon} {label}<span aria-hidden="true">↗</span></button>)}
        </div>
      </div>
      <div className="lm-feature-art" aria-hidden="true"><div className="lm-feature-orbit"></div><span>{data.art}</span><i>✦</i><b>⭐</b></div>
    </section>
    <section className="lm-feature-body">{children}</section>
  </div>
}
