import { useState } from 'react'
import { LANG } from '../theme.js'

const illustrations={
  german:'🏰', english:'🏙️', spanish:'🏖️', french:'🗼', russian:'❄️'
}
export default function LangSelect({onSelect,isFirstTime=false}){
  const [selected,setSelected]=useState('')
  return <main className="lm-onboarding">
    <div className="lm-onboarding-container">
      <div className="lm-auth-brand" style={{justifyContent:'center',width:'100%',margin:'0 auto 15px'}}>
        <span className="lm-auth-brand-symbol">✦</span> LinguaMaster <small style={{color:'#977ae4',fontSize:11}}>3.0</small>
      </div>
      <header className="lm-onboarding-head">
        <div style={{fontSize:48,marginBottom:6}} aria-hidden="true">{isFirstTime?'🎉':'🌍'}</div>
        <div className="lm-eyebrow">{isFirstTime?'WELCOME TO YOUR JOURNEY':'CHOOSE YOUR LANGUAGE'}</div>
        <h1>{isFirstTime?'რა ენის სწავლას იწყებ?':'აირჩიე სასწავლო ენა'}</h1>
        <p>{isFirstTime?'აირჩიე ენა და დაიწყე შენი პირველი გაკვეთილი.':'სხვა ენის არჩევა შენს არსებულ პროგრესს არ წაშლის.'}</p>
      </header>
      <div className="lm-languages-grid">
        {Object.entries(LANG).map(([code,lang])=><button key={code} type="button"
          className="lm-language-card" aria-pressed={selected===code} onClick={()=>setSelected(code)}>
          <span className="lm-language-flag">{lang.flag}</span>
          <span style={{flex:1,minWidth:0}}><strong>{lang.name}</strong><small>{lang.ka}</small></span>
          <span style={{fontSize:25,opacity:.7}} aria-hidden="true">{illustrations[code]||'🌍'}</span>
          {selected===code&&<span className="lm-language-selected" aria-label="არჩეულია">✓</span>}
        </button>)}
      </div>
      <div className="lm-onboarding-footer"><button type="button" disabled={!selected} onClick={()=>selected&&onSelect(selected)}>
        {selected?LANG[selected].flag+' '+(isFirstTime?'სწავლის დაწყება':'ენის შეცვლა')+' →':'აირჩიე ენა'}
      </button></div>
    </div>
  </main>
}
