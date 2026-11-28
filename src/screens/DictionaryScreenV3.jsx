import { useEffect, useMemo, useState } from 'react'
import { LANG, LEVELS } from '../theme.js'
import { allWords, getWordLevel } from '../data/words.js'
import { speakWord } from '../utils/helpers.js'

export default function DictionaryScreenV3({lang,activeCat}) {
  const [search,setSearch]=useState('')
  const [level,setLevel]=useState('all')
  const [category,setCategory]=useState('all')
  const [selected,setSelected]=useState(null)
  const [limit,setLimit]=useState(60)
  const words=useMemo(()=>allWords(lang)||[],[lang])
  const categories=useMemo(()=>[...new Set(words.map(w=>w.cat).filter(Boolean))].sort(),[words])
  const filtered=useMemo(()=>words.filter(w=>{
    const text=search.toLocaleLowerCase().trim()
    if(text && ![w.w,w.t,w.ex,w.word,w.translation].some(x=>String(x||'').toLocaleLowerCase().includes(text)))return false
    const wl=getWordLevel(lang,w.id)
    const lv=typeof wl==='string'?wl:wl?.level
    const group=activeCat?.startsWith('level:')?activeCat.slice(6):level
    const cat=activeCat?.startsWith('cat:')?activeCat.slice(4):category
    return (group==='all'||!group||lv===group)&&(cat==='all'||!cat||w.cat===cat)
  }),[words,search,level,category,lang,activeCat])
  useEffect(()=>{setSelected(null);setLimit(60)},[lang,search,level,category,activeCat])
  const word=filtered.find(w=>w.id===selected)||filtered[0]
  const wordLevel=word?getWordLevel(lang,word.id):null
  const wordLevelText=typeof wordLevel==='string'?wordLevel:(wordLevel?.level||'')
  const langInfo=LANG[lang]||LANG.german
  return <div>
    <div className="lm-section-head" style={{marginBottom:22}}>
      <div><div className="lm-eyebrow">SMART DICTIONARY · {langInfo?.ka}</div><h1 className="lm-title">ჭკვიანი ლექსიკონი 📚</h1><p className="lm-subtitle">იპოვე სიტყვა, მოუსმინე გამოთქმას და დაიმახსოვრე მაგალითით.</p></div>
      <span className="lm-new-badge">{words.length} სიტყვა</span>
    </div>
    <div className="lm-grid lm-grid-3" style={{marginBottom:17}}>
      <div style={{gridColumn:'span 1'}}><label className="lm-subtitle" htmlFor="lm-dict-search">ძებნა</label><input id="lm-dict-search" className="lm-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="სიტყვა ქართულად ან უცხო ენაზე…"/></div>
      <div><label className="lm-subtitle" htmlFor="lm-level-filter">დონე</label><select className="lm-search" id="lm-level-filter" value={level} onChange={e=>setLevel(e.target.value)}><option value="all">ყველა დონე</option>{LEVELS.map(l=><option key={l} value={l}>{l}</option>)}</select></div>
      <div><label className="lm-subtitle" htmlFor="lm-cat-filter">კატეგორია</label><select className="lm-search" id="lm-cat-filter" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">ყველა კატეგორია</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
    </div>
    <div className="lm-dictionary-grid">
      <section className="lm-card" style={{padding:12}}>
        <div className="lm-section-head" style={{padding:'7px 9px',marginBottom:6}}><h3 style={{margin:0}}>შედეგები</h3><span className="lm-new-badge">{filtered.length}</span></div>
        <div className="lm-dict-list" role="listbox" aria-label="სიტყვების სია">
          {filtered.slice(0,limit).map(w=><button role="option" aria-selected={word?.id===w.id} key={w.id} className={'lm-dict-item'+(word?.id===w.id?' active':'')} onClick={()=>setSelected(w.id)}><span><strong>{w.w||w.word}</strong><small>{w.t||w.translation}</small></span><span aria-hidden="true">›</span></button>)}
          {!filtered.length&&<p className="lm-subtitle" style={{padding:14}}>სიტყვა ვერ მოიძებნა. სცადე სხვა საძიებო ფრაზა.</p>}
        </div>
        {limit<filtered.length&&<button className="lm-secondary-btn" style={{width:'100%',marginTop:12}} onClick={()=>setLimit(n=>n+60)}>კიდევ 60 სიტყვის ჩვენება ↓</button>}
      </section>
      <section className="lm-card lm-dict-detail" aria-live="polite">
        {!word?<div className="lm-subtitle">აირჩიე სიტყვა მარცხენა სიიდან.</div>:<>
          <div className="lm-section-head"><span className="lm-new-badge">{wordLevelText||'სიტყვა'} · {word.cat||'ლექსიკონი'}</span><span style={{fontSize:27}} aria-hidden="true">🌍</span></div>
          <h2>{word.w||word.word}</h2><p className="lm-subtitle">{word.ph||''}</p>
          <div className="lm-dict-controls"><button className="lm-primary-btn" onClick={()=>speakWord(word.w||word.word,langInfo.code)}>🔊 გამოთქმის მოსმენა</button></div>
          <h3 style={{marginTop:27}}>ქართული მნიშვნელობა</h3>
          <p style={{fontSize:19,fontWeight:800,margin:'9px 0'}}>{word.t||word.translation}</p>
          {word.ex&&<><h3 style={{marginTop:25}}>მაგალითი</h3><div className="lm-dict-example"><strong>{word.ex}</strong>{word.ext&&<p style={{margin:'9px 0 0',fontSize:12,opacity:.75}}>{word.ext}</p>}<div style={{marginTop:10}}><button className="lm-toggle" onClick={()=>speakWord(word.ex,langInfo.code)}>🔊 წინადადების მოსმენა</button></div></div></>}
          <div className="lm-section-head" style={{marginTop:26,marginBottom:0}}><span className="lm-subtitle">LinguaMaster · {langInfo.flag} {langInfo.ka}</span><span className="lm-new-badge">ID: {word.id}</span></div>
        </>}
      </section>
    </div>
  </div>
}
