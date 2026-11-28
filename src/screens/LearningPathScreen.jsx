import { useEffect, useMemo, useState } from 'react'
import WDB from '../data/words.js'
import { LANG,LEVELS } from '../theme.js'
import { getProgress } from '../utils/db.js'

const titles = {
  A1:'პირველი ნაბიჯები', A2:'ყოველდღიური საუბარი',
  B1:'დამოუკიდებელი კომუნიკაცია', B2:'თავისუფალი მსჯელობა',
  C1:'მაღალი დონე', C2:'სრულყოფილი ფლობა',
}
const emoji = ['🌱','🏡','🌳','🏔️','🏰','🏆']
export default function LearningPathScreen({user,lang,onNav}) {
  const [chosen,setChosen] = useState('A1')
  const [progress,setProgress] = useState({})
  const [busy,setBusy] = useState(true)
  useEffect(()=>{
    let alive=true;setBusy(true)
    getProgress(user.id,lang).then(p=>{if(alive)setProgress(p||{})}).catch(()=>{}).finally(()=>{if(alive)setBusy(false)})
    return ()=>{alive=false}
  },[user.id,lang])
  const levels=useMemo(()=>LEVELS.map((level,index)=>{
    const words=WDB[lang]?.[level]||[]
    const learned=words.filter(w=>(progress[w.id]?.mastery||0)>=100).length
    const percent=words.length?Math.round(learned/words.length*100):0
    return {level,index,title:titles[level],emoji:emoji[index],learned,total:words.length,percent}
  }),[lang,progress])
  const current=levels.find(x=>x.level===chosen)||levels[0]
  return <div>
    <div className="lm-section-head"><div><div className="lm-eyebrow">YOUR LEARNING PATH · {LANG[lang]?.ka}</div><h1 className="lm-title">სასწავლო გზა 🗺️</h1><p className="lm-subtitle">აირჩიე დონე და დაიწყე ახალი ეტაპი A1-დან C2-მდე.</p></div><span className="lm-new-badge">6 სასწავლო დონე</span></div>
    <div className="lm-path-levels" role="tablist" aria-label="დონის არჩევა">{levels.map(x=><button type="button" role="tab" aria-selected={chosen===x.level} key={x.level} className={'lm-path-level'+(chosen===x.level?' active':'')} onClick={()=>setChosen(x.level)}><strong>{x.level}</strong><small>{x.title}</small></button>)}</div>
    <div className="lm-grid lm-grid-main" style={{marginTop:18}}>
      <div className="lm-card lm-path-scene">
        <div className="lm-path-sky" aria-hidden="true">☁️ <span>☀️</span> ☁️</div>
        <div className="lm-path-landmark" aria-hidden="true">{current.emoji}</div>
        <div className="lm-path-track" aria-hidden="true"></div>
        {[
          {x:11,y:70,s:'✓'}, {x:32,y:53,s:'✓'},
          {x:54,y:69,s:'▶'}, {x:72,y:43,s:'🔒'}, {x:85,y:68,s:'🏁'}
        ].map((n,i)=><button key={i} type="button" onClick={()=>i<=2&&onNav('flashcards')} className={'lm-path-node '+(i<2?'done':i===2?'now':'locked')} style={{left:n.x+'%',top:n.y+'%'}} disabled={i>2} title={i>2?'მომავალი ეტაპი':'გააგრძელე სწავლა'}>{n.s}</button>)}
        <div className="lm-path-scene-caption">{current.level} · {current.title}</div>
      </div>
      <section className="lm-card" style={{alignSelf:'start'}}>
        <span className="lm-new-badge">{current.emoji} {current.level} დონე</span>
        <h2 style={{fontSize:22,margin:'18px 0 5px'}}>{current.title}</h2>
        <p className="lm-subtitle">ყოველი სიტყვა, სავარჯიშო და გაკვეთილი ახალი ნაბიჯია თავისუფალი მეტყველებისკენ.</p>
        <div className="lm-section-head" style={{marginTop:24}}><strong style={{fontSize:12}}>სიტყვების პროგრესი</strong><strong>{current.percent}%</strong></div>
        <div className="lm-bar"><span style={{width:current.percent+'%'}}/></div>
        <p className="lm-subtitle" style={{marginTop:10}}>{busy?'იტვირთება…':current.learned+' / '+current.total+' სრულად შესწავლილი სიტყვა'}</p>
        <div style={{display:'grid',gap:11,marginTop:22}}>
          <button className="lm-learn-tile" onClick={()=>onNav('flashcards')}><span className="lm-tile-icon">🃏</span><span><strong>სიტყვების სწავლა</strong><small>{current.level} · ფლეშქარდები</small></span><span className="lm-tile-arrow">›</span></button>
          <button className="lm-learn-tile" onClick={()=>onNav('grammar')}><span className="lm-tile-icon">📖</span><span><strong>გრამატიკის სტუდია</strong><small>თემები და ახსნა</small></span><span className="lm-tile-arrow">›</span></button>
          <button className="lm-learn-tile" onClick={()=>onNav('exercises')}><span className="lm-tile-icon">🎮</span><span><strong>პრაქტიკა</strong><small>ტესტები და სავარჯიშოები</small></span><span className="lm-tile-arrow">›</span></button>
        </div>
      </section>
    </div>
    <p className="lm-subtitle" style={{marginTop:16}}>დონეების რუკა ვიზუალური ნავიგაციაა. კონკრეტული CEFR დონე მხოლოდ ცოდნის შეფასების საფუძველზე განისაზღვრება.</p>
  </div>
}
