import { useEffect, useState } from 'react'
import { LANG } from '../theme.js'
import { allWords } from '../data/words.js'
import { getStats, getDailyLearned, getLeaderboard } from '../utils/db.js'
import { calcLevel } from '../utils/gamification.js'
import { speakWord } from '../utils/helpers.js'
import LegacyDashboard from './HomeScreen.jsx'
import StudyMission from '../components/StudyMission.jsx'

const shortcuts = [
  ['grammar','📖','გრამატიკა','ვიზუალური გაკვეთილები'],
  ['flashcards','🃏','ფლეშქარდები','სიტყვების დამახსოვრება'],
  ['exercises','🎧','სავარჯიშოები','მოსმენა და საუბარი'],
  ['dictionary','📚','ლექსიკონი','მოძებნე ნებისმიერი სიტყვა'],
  ['practiceQueue','🔁','გამეორება','გაამყარე ნასწავლი'],
  ['duel','⚔️','დუელი','შეეჯიბრე მეგობარს'],
]
const days = ['კვ','ორ','სამ','ოთ','ხუთ','პარ','შაბ']
const clamp = (n) => Math.max(0, Math.min(100,Number(n) || 0))

export default function HomeScreenV3({ user, lang, onNav }) {
  const [stats,setStats] = useState(null)
  const [daily,setDaily] = useState(0)
  const [leaders,setLeaders] = useState([])
  const [expanded,setExpanded] = useState(false)
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(true)
  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    Promise.allSettled([getStats(user.id,lang),getDailyLearned(user.id,lang),getLeaderboard()]).then(([a,b,c]) => {
      if(!alive) return
      if(a.status==='fulfilled') setStats(a.value)
      else setError('პროგრესის მონაცემები დროებით მიუწვდომელია.')
      if(b.status==='fulfilled') setDaily(Number(b.value)||0)
      if(c.status==='fulfilled') setLeaders(Array.isArray(c.value)?c.value:[])
      setLoading(false)
    })
    return () => {alive=false}
  },[user.id,lang])
  const all = allWords(lang) || []
  const word = all.length ? all[Math.floor(Date.now()/86400000)%all.length] : null
  const goal = Math.max(1,Number(stats?.daily_goal)||10)
  const dailyPct = clamp((daily/goal)*100)
  const percent = stats?.total ? clamp((Number(stats.learned)/Number(stats.total))*100) : 0
  const xp = Math.max(0,Number(stats?.xp)||0)
  const streak = Math.max(0,Number(stats?.streak)||0)
  const rank = leaders.findIndex(p=>p.username===user.username) + 1
  const level = calcLevel(xp)
  const todayIndex = new Date().getDay()
  const weekly = Array.isArray(stats?.activity) ? stats.activity : []
  return <div className="lm-dashboard">
    <section className="lm-hero">
      <div style={{zIndex:1}}>
        <div className="lm-eyebrow">YOUR LEARNING JOURNEY · {LANG[lang]?.ka || 'სწავლა'}</div>
        <h2>გამარჯობა, {user.username || 'მეგობარო'}! 👋</h2>
        <p>ყოველი ახალი სიტყვა ახალ შესაძლებლობას ხსნის. განაგრძე შენი სასწავლო გზა!</p>
        <button className="lm-primary-btn" onClick={()=>onNav('flashcards')}>გააგრძელე სწავლა <span aria-hidden="true">▶</span></button>
      </div>
      <div className="lm-hero-art lm40-hero-visual" aria-hidden="true"><img className="lm40-hero-main" src="/images/3d-book.png" width="160" height="160" alt="" /><img className="lm40-hero-float lm40-float-a" src="/images/3d-cards.png" width="82" height="82" alt="" /><img className="lm40-hero-float lm40-float-b" src="/images/3d-trophy.png" width="80" height="80" alt="" /><span className="lm-hero-chip">✨ +XP</span></div>
    </section>

    <StudyMission daily={daily} goal={goal} onNav={onNav} />
    {error && <div role="status" className="lm-card" style={{color:'#ae6b2a'}}>{error} სასწავლო გვერდებზე გადასვლა მაინც შეგიძლია.</div>}
    <div className="lm-grid lm-grid-4">
      {[
        ['🔥',String(streak)+' დღე','სწავლის სერია'],
        ['⚡',xp.toLocaleString('en-US')+' XP','დაგროვილი ქულები'],
        ['🎯',Math.round(dailyPct)+'%','დღიური მიზანი'],
        ['📚',String(stats?.learned ?? (loading?'…':'—')),'ნასწავლი სიტყვები'],
      ].map(([icon,val,label])=><div className="lm-card lm-kpi" key={label}><span className="lm-kpi-emoji" aria-hidden="true">{icon}</span><div><strong>{val}</strong><small>{label}</small></div></div>)}
    </div>

    <div className="lm-grid lm-grid-main">
      <section className="lm-card">
        <div className="lm-section-head"><h3>🎯 დღევანდელი მისია</h3><span className="lm-new-badge">{daily} / {goal} სიტყვა</span></div>
        <div className="lm-bar" role="progressbar" aria-label="დღიური მიზანი" aria-valuenow={Math.round(dailyPct)} aria-valuemin="0" aria-valuemax="100"><span style={{width:dailyPct+'%'}}/></div>
        <p className="lm-subtitle" style={{marginTop:10}}>{daily >= goal ? 'შესანიშნავია! დღიური მიზანი შესრულებულია 🎉':'კიდევ '+Math.max(0,goal-daily)+' სიტყვა და დღევანდელი მიზანი შესრულდება.'}</p>
        <div className="lm-section-head" style={{marginTop:27}}><h3>რისი სწავლა გინდა?</h3><span className="lm-new-badge">{LANG[lang]?.flag} A1–C2</span></div>
        <div className="lm-grid lm-grid-2" style={{gap:11}}>
          {shortcuts.map(([id,icon,title,sub])=><button key={id} type="button" className="lm-learn-tile" onClick={()=>onNav(id)}><span className="lm-tile-icon">{icon}</span><span><strong>{title}</strong><small>{sub}</small></span><span className="lm-tile-arrow">›</span></button>)}
        </div>
      </section>

      <div className="lm-grid" style={{alignContent:'start'}}>
        <section className="lm-card">
          <div className="lm-section-head"><h3>📈 შენი პროგრესი</h3><span className="lm-new-badge">{Math.round(percent)}%</span></div>
          <div className="lm-bar" role="progressbar" aria-label="ნასწავლი სიტყვების პროცენტი" aria-valuenow={Math.round(percent)} aria-valuemin="0" aria-valuemax="100"><span style={{width:percent+'%'}}/></div>
          <div className="lm-section-head" style={{marginTop:13,marginBottom:0}}><span className="lm-subtitle">{stats?.learned ?? 0} / {stats?.total ?? all.length} სიტყვა</span><span className="lm-subtitle">⭐ Level {level?.lvl?.level || '1'}</span></div>
        </section>
        <section className="lm-card">
          <div className="lm-section-head"><h3>💬 დღის სიტყვა</h3><button className="lm-secondary-btn" onClick={()=>onNav('dictionary')}>ლექსიკონი →</button></div>
          {word ? <><div className="lm-wod"><div><div className="lm-wod-word">{word.w || word.word}</div><small>{word.ph || 'გამოთქმა'}</small></div><button aria-label="მოუსმინე გამოთქმას" className="lm-icon-btn" onClick={()=>speakWord(word.w || word.word, LANG[lang]?.code)}>🔊</button></div><p style={{margin:'8px 0',fontWeight:700,fontSize:13}}>{word.t || word.translation}</p><p className="lm-subtitle">{word.ex}</p></>:<div className="lm-subtitle">ამ ენაზე სიტყვები ჯერ არ არის დამატებული.</div>}
        </section>
      </div>
    </div>

    <div className="lm-grid lm-grid-main">
      <section className="lm-card">
        <div className="lm-section-head"><h3>📅 სასწავლო აქტივობა</h3><span className="lm-new-badge">ამ კვირაში</span></div>
        <div className="lm-week">{days.map((day,i)=>{const v=clamp(weekly[i] || 0);return <div key={day} className="lm-week-col"><div className="lm-week-bar"><span style={{height:(Math.max(v,i===todayIndex&&daily?12:3))+'%'}}/></div><div style={{marginTop:7,fontWeight:i===todayIndex?900:500}}>{day}</div></div>})}</div>
      </section>
      <section className="lm-card">
        <div className="lm-section-head"><h3>🏆 მეგობრების რეიტინგი</h3><button className="lm-secondary-btn" onClick={()=>onNav('friends')}>მეგობრები →</button></div>
        {leaders.length ? leaders.slice(0,3).map((p,i)=><div key={p.id || i} style={{display:'flex',gap:11,alignItems:'center',padding:'9px 0',borderBottom:'1px solid var(--lm-stroke)'}}><span>{['🥇','🥈','🥉'][i]}</span><strong style={{fontSize:12,flex:1}}>{p.username}</strong><span className="lm-subtitle">{p.xp ?? 0} XP</span></div>) : <p className="lm-subtitle">რეიტინგის მონაცემები ჯერ მიუწვდომელია.</p>}
        {rank>0 && <p className="lm-subtitle" style={{marginTop:10}}>შენი პოზიცია: #{rank}</p>}
      </section>
    </div>
    <div style={{textAlign:'center',marginTop:2}}>
      <button className="lm-detail-toggle" type="button" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}>{expanded?'დეტალური ანალიტიკის დამალვა ▲':'ყველა არსებული სასწავლო მაჩვენებლის ნახვა ▼'}</button>
    </div>
    {expanded && <section className="lm-legacy" aria-label="ძველი დეტალური ანალიტიკა"><LegacyDashboard user={user} lang={lang} onNav={onNav}/></section>}
  </div>
}
