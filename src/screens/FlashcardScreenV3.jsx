import { useEffect, useRef, useState } from 'react'
import { LANG } from '../theme.js'
import { allWords } from '../data/words.js'
import * as DB from '../utils/db.js'
import { nextCardFromProgress } from '../utils/wordBank.js'
import { speakWord } from '../utils/helpers.js'
import { XP_REWARD } from '../utils/gamification.js'

export default function FlashcardScreenV3({ user, lang }) {
  const [progress,setProgress] = useState({})
  const [card,setCard] = useState(null)
  const [loading,setLoading] = useState(true)
  const [flipped,setFlipped] = useState(false)
  const [weakMode,setWeakMode] = useState(false)
  const [weakIds,setWeakIds] = useState([])
  const [queue,setQueue] = useState(new Set())
  const [count,setCount] = useState(0)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [xpPop,setXpPop] = useState(null)
  const popTimer = useRef(null)
  const language = LANG[lang] || LANG.german
  const wordCount = (allWords(lang) || []).length

  useEffect(()=>{
    let active = true
    const loadWeak = async () => {
      if(!weakMode){setWeakIds([]);return}
      try{const ids=await DB.getWeakWordIds(user.id,lang);if(active)setWeakIds(Array.isArray(ids)?ids:[])}
      catch{if(active)setWeakIds([])}
    }
    loadWeak()
    return ()=>{active=false}
  },[user.id,lang,weakMode])

  useEffect(()=>{
    let alive = true
    const load = async () => {
      setLoading(true)
      try {
        const p = await DB.getProgress(user.id,lang)
        if(!alive)return
        setProgress(p||{})
        setCard(nextCardFromProgress(p||{},lang,weakMode?weakIds:null))
      } catch (e) {
        if(alive) setError('სიტყვების პროგრესის ჩატვირთვა ვერ მოხერხდა.')
      } finally {if(alive)setLoading(false)}
    }
    load()
    return ()=>{alive=false}
  },[user.id,lang,weakMode,weakIds])

  useEffect(()=>{
    let active=true
    DB.supabase.from('practice_queue').select('word_id').eq('user_id',user.id).eq('lang',lang)
      .then(({data})=>{if(active)setQueue(new Set((data||[]).map(x=>x.word_id)))})
      .catch(()=>{})
    return ()=>{active=false}
  },[user.id,lang])

  useEffect(()=>()=>clearTimeout(popTimer.current),[])

  const advance = async (rating) => {
    if (!card || busy || !flipped)return
    setBusy(true)
    setError('')
    const current = Number(progress?.[card.id]?.mastery)||0
    const mastery = Math.max(0,Math.min(100,current+(rating==='hard'?-10:rating==='medium'?10:25)))
    try {
      await DB.saveProgress(user.id,lang,card.id,mastery)
      const points=rating==='hard'?1:(rating==='medium'?Math.max(2,Math.floor((XP_REWARD.flashcard||10)/2)):(XP_REWARD.flashcard||10))
      await DB.addXP(user.id,points)
      setXpPop(points)
      clearTimeout(popTimer.current)
      popTimer.current=setTimeout(()=>setXpPop(null),1250)
      const p=await DB.getProgress(user.id,lang)
      setProgress(p||{})
      setCard(nextCardFromProgress(p||{},lang,weakMode?weakIds:null))
      setFlipped(false)
      setCount(n=>n+1)
    }catch(e){setError('პროგრესის შენახვა ვერ დასრულდა. სცადე თავიდან.')}
    finally{setBusy(false)}
  }

  const toggleQueue = async () => {
    if(!card || busy)return
    setBusy(true)
    try{
      if(queue.has(card.id)){
        await DB.removeFromPracticeQueue(user.id,lang,card.id)
        setQueue(p=>{const n=new Set(p);n.delete(card.id);return n})
      }else{
        await DB.addToPracticeQueue(user.id,lang,card.id)
        setQueue(p=>new Set(p).add(card.id))
      }
    }catch{setError('გამეორების სიაში ცვლილება ვერ შენახა.')}
    finally{setBusy(false)}
  }
  const pronounce = (e) => {e.stopPropagation();if(card) speakWord(card.w||card.word,language?.code)}
  const flip = () => setFlipped(f=>!f)
  useEffect(() => {
    const onKey = event => {
      const element = event.target
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat ||
          element?.closest?.('input, textarea, select, button, [contenteditable="true"]')) return
      if (event.code === 'Space' && card) {
        event.preventDefault()
        setFlipped(v => !v)
      } else if (flipped && !busy && card) {
        const rating = { Digit1:'hard', Digit2:'medium', Digit3:'easy' }[event.code]
        if (rating) {
          event.preventDefault()
          void advance(rating)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, flipped, busy, advance])
  const term = card?.w || card?.word || ''
  const translation = card?.t || card?.translation || ''
  const mastery = Number(progress?.[card?.id]?.mastery)||0
  return <div className="lm-flash-layout">
    <div className="lm-section-head">
      <div><div className="lm-eyebrow">FLASHCARDS · {language?.ka}</div><h1 className="lm-title">ფლეშქარდები 🃏</h1><p className="lm-subtitle">შეისწავლე, გადააბრუნე და შეაფასე რამდენად კარგად გახსოვს.</p></div>
      <div className="lm-new-badge">{count} გამეორება</div>
    </div>
    <div className="lm-flash-toolbar">
      <button className="lm-toggle" onClick={()=>{setWeakMode(v=>!v);setCount(0);setFlipped(false)}} aria-pressed={weakMode}>{weakMode?'✓ რთული სიტყვები':'♡ რთული სიტყვების რეჟიმი'}</button>
      <span className="lm-subtitle">{wordCount} სიტყვა ბაზაში</span>
    </div>
    {error&&<div role="status" style={{padding:12,color:'#ba5267'}}>{error}</div>}
    {loading ? <div className="lm-card" style={{padding:60,textAlign:'center'}} role="status">იტვირთება…</div> : !card ? <div className="lm-card" style={{textAlign:'center',padding:50}}><div style={{fontSize:42}}>🎉</div><h2>ყველა სიტყვა გაიმეორე!</h2><p className="lm-subtitle">{weakMode?'ამჟამად რთული სიტყვები არ გაქვს.':'ყველა ხელმისაწვდომი სიტყვა შესწავლილია.'}</p><button className="lm-primary-btn" onClick={()=>{setWeakMode(false);setCount(0)}}>ყველა სიტყვაზე დაბრუნება</button></div> : <>
      <div className="lm-card" style={{marginBottom:15,padding:'13px 17px',boxShadow:'none'}}>
        <div className="lm-section-head" style={{margin:0}}><span className="lm-subtitle">შეთვისების დონე</span><strong style={{fontSize:13}}>{mastery}%</strong></div>
        <div className="lm-bar" style={{marginTop:9}}><span style={{width:mastery+'%'}}/></div>
      </div>
      <div className={'lm-flash-card'+(flipped?' flipped':'')} onClick={flip} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}}} role="button" tabIndex={0} aria-label={flipped?'სიტყვის მხარეს დაბრუნება':'ქართული თარგმანის ნახვა'} aria-pressed={flipped}>
        <div className="lm-flash-rotor">
          <div className="lm-flash-face">
            <span className="lm-new-badge">{language?.flag} ახალი სიტყვა</span>
            <div className="lm-flash-word">{term}</div>
            <div className="lm-flash-ipa">{card.ph || 'გამოთქმა'}</div>
            <button className="lm-icon-btn" type="button" style={{marginTop:15}} onClick={pronounce} aria-label="სიტყვის გამოთქმის მოსმენა">🔊</button>
            <div className="lm-flash-illustration lm40-card-art" aria-hidden="true"><img src="/images/3d-cards.png" alt="" width="96" height="96" loading="lazy"/></div>
            <div className="lm-flash-example">{card.ex || 'შეეცადე ამ სიტყვის გამოყენებას წინადადებაში.'}</div>
            <div className="lm-flash-hint">დააჭირე ბარათს ან Space ღილაკს, რომ ნახო თარგმანი ↻</div>
          </div>
          <div className="lm-flash-face lm-flash-back">
            <span className="lm-new-badge">ქართული მნიშვნელობა</span>
            <div className="lm-flash-trans">{translation}</div>
            {card.ext && <div className="lm-flash-example">{card.ext}</div>}
            {card.ex && <div className="lm-flash-hint">{card.ex}</div>}
            <div className="lm-flash-hint" style={{marginTop:'auto'}}>დააჭირე ბარათს, რომ დაუბრუნდე სიტყვას ↻</div>
          </div>
        </div>
      </div>
      <div className="lm-rating lm40-ratings" aria-label="სიტყვის ცოდნის შეფასება">
        <button type="button" className="hard" disabled={busy||!flipped} onClick={()=>advance('hard')}>❤️ რთული</button>
        <button type="button" className="medium" disabled={busy||!flipped} onClick={()=>advance('medium')}>💛 საშუალო</button>
        <button type="button" className="easy" disabled={busy||!flipped} onClick={()=>advance('easy')}>💚 ადვილი</button>
      </div>
      <p className="lm40-keys" aria-label="კლავიატურის მალსახმობები">კლავიატურა: Space — გადაბრუნება · 1 — რთული · 2 — საშუალო · 3 — ადვილი</p>
      {!flipped && <p className="lm-subtitle" style={{textAlign:'center',marginTop:12}}>ჯერ გადააბრუნე ბარათი, შემდეგ შეაფასე.</p>}
      <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:18,flexWrap:'wrap'}}>
        <button className="lm-toggle" onClick={toggleQueue} disabled={busy}>{queue.has(card.id)?'✓ გამეორებიდან ამოღება':'+ გამეორებაში დამატება'}</button>
        <button className="lm-toggle" onClick={()=>setFlipped(f=>!f)}>↻ გადაბრუნება</button>
      </div>
      {xpPop && <div role="status" style={{position:'fixed',right:24,top:100,zIndex:180,background:'#e2faed',color:'#20875c',borderRadius:12,padding:'12px 18px',boxShadow:'var(--lm-shadow)',fontWeight:900}}>+{xpPop} XP ✨</div>}
    </>}
  </div>
}
