import { Suspense, useState } from 'react'
import PageErrorBoundary from './PageErrorBoundary.jsx'
import { useTheme } from '../lib/ThemeContext.jsx'
import { LANG } from '../theme.js'

const artwork = { home:'book',path:'target',flashcards:'cards',grammar:'book',exercises:'headphones',dictionary:'book',friends:'speech',chat:'speech',duel:'trophy',profile:'target',learnedWords:'trophy',practiceQueue:'cards',customWords:'book',settings:'target',admin:'target' }
const IconPng = ({ name, fallback }) => artwork[name] ? <img className="lm40-icon" src={'/images/3d-' + artwork[name] + '.png'} alt="" width="32" height="32" decoding="async" /> : <span>{fallback}</span>

const primary = [
  ['home','🏠','მთავარი'],
  ['path','🗺️','სასწავლო გზა'],
  ['flashcards','🃏','ფლეშქარდები'],
  ['grammar','📖','გრამატიკა'],
  ['exercises','🎮','სავარჯიშოები'],
  ['dictionary','📚','ლექსიკონი'],
]
const social = [
  ['friends','👥','მეგობრები'],
  ['chat','💬','საზოგადოება'],
  ['duel','⚔️','დუელი'],
]
const personal = [
  ['profile','📊','პროგრესი'],
  ['learnedWords','✅','ნასწავლი სიტყვები'],
  ['practiceQueue','🔁','გამეორება'],
  ['customWords','✍️','ჩემი სიტყვები'],
  ['settings','⚙️','პარამეტრები'],
]
const titles = {
  home:'მთავარი გვერდი', path:'სასწავლო გზა', flashcards:'ფლეშქარდები', grammar:'გრამატიკის სტუდია',
  exercises:'სავარჯიშოების არენა', dictionary:'ჭკვიანი ლექსიკონი',
  chat:'საზოგადოება', profile:'პროგრესი და პროფილი',
  friends:'მეგობრები', duel:'დუელი', learnedWords:'ნასწავლი სიტყვები',
  customWords:'ჩემი სიტყვები', practiceQueue:'ინტერვალური გამეორება',
  settings:'პარამეტრები', admin:'ადმინისტრირება',
}
const tabs = [
  ['home','🏠','მთავარი'], ['path','🗺️','გზა'], ['flashcards','🃏','სიტყვები'],
  ['exercises','🎮','პრაქტიკა'], ['profile','👤','პროფილი'],
]

export default function LinguaShell({ page, onNav, user, lang, children, onChangeLanguage, onOpenDictionary, onLogout, notifications = [] }) {
  const { isDark, toggle } = useTheme()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [themeBusy, setThemeBusy] = useState(false)
  const [themeError, setThemeError] = useState('')
  const toggleHeaderTheme = async () => {
    if (themeBusy) return
    setThemeBusy(true); setThemeError('')
    try {
      const saved = await toggle()
      if (!saved) setThemeError('თემის ცვლილება ვერ შენახა. სცადე ხელახლა.')
    } finally { setThemeBusy(false) }
  }
  const language = LANG[lang]
  const go = (name) => { onNav(name); setMobileMenu(false); window.scrollTo({ top:0, behavior:'smooth' }) }
  const items = (group) => group.map(([id,icon,label]) => (
    <button type="button" key={id} className={'lm-nav-item' + (page === id ? ' active' : '')} onClick={() => go(id)} aria-current={page === id ? 'page' : undefined}>
      <span className="lm-nav-emoji" aria-hidden="true"><IconPng name={id} fallback={icon}/></span><span>{label}</span>
      {id === 'chat' && notifications.length > 0 && <span className="lm-nav-count">{notifications.length}</span>}
    </button>
  ))
  return (
    <div className={'lm-shell' + (isDark ? ' lm-dark' : '')}>
      {mobileMenu && <button className="lm-menu-backdrop" onClick={() => setMobileMenu(false)} aria-label="მენიუს დახურვა" />}
      <aside className={'lm-sidebar' + (mobileMenu ? ' open' : '')} aria-label="ძირითადი ნავიგაცია">
        <button type="button" onClick={() => go('home')} className="lm-brand" aria-label="LinguaMaster მთავარი">
          <span className="lm-brand-icon" aria-hidden="true"><img className="lm40-icon" src="/images/3d-book.png" width="38" height="38" alt=""/></span>
          <span>LinguaMaster <small>4.0</small></span>
        </button>
        <div className="lm-nav-scroll">
          <div className="lm-nav-heading">სწავლა</div>
          {items(primary)}
          <div className="lm-nav-heading">საზოგადოება</div>
          {items(social)}
          <div className="lm-nav-heading">შენი სივრცე</div>
          {items(personal)}
          {user?.isAdmin && <><div className="lm-nav-heading">მართვა</div>{items([['admin','🛡️','ადმინპანელი']])}</>}
        </div>
        <div className="lm-side-footer">
          <div className="lm-side-tip"><span>✨</span><div><strong>ყოველდღე წინ!</strong><small>პატარა ნაბიჯი დიდი შედეგია.</small></div></div>
          <button type="button" className="lm-side-account" onClick={() => go('profile')}><span className="lm-avatar">{(user?.username || 'U').slice(0,1).toUpperCase()}</span><span><strong>{user?.username || 'მოსწავლე'}</strong><small>ჩემი პროფილი</small></span><span aria-hidden="true">›</span></button>
        </div>
      </aside>
      <div className="lm-workspace">
        <header className="lm-topbar">
          <div className="lm-topbar-left">
            <button className="lm-icon-btn lm-menu-button" onClick={() => setMobileMenu(true)} aria-label="მენიუს გახსნა">☰</button>
            <div className="lm-breadcrumb"><span>LinguaMaster</span><span className="lm-breadcrumb-arrow">/</span><strong>{titles[page] || 'სწავლა'}</strong></div>
          </div>
          <div className="lm-top-actions">
            {page === 'dictionary' && <button className="lm-icon-btn" onClick={onOpenDictionary} title="ლექსიკონის ფილტრები" aria-label="ლექსიკონის ფილტრები">☷</button>}
            <button className="lm-language" type="button" onClick={onChangeLanguage} title="სასწავლო ენის შეცვლა"><span>{language?.flag || '🌐'}</span><span className="lm-language-name">{language?.ka || 'ენის არჩევა'}</span><span aria-hidden="true">⌄</span></button>
            <button className="lm-icon-btn" disabled={themeBusy} onClick={toggleHeaderTheme} aria-label={isDark ? 'ღია თემაზე გადასვლა' : 'მუქ თემაზე გადასვლა'} title="თემის შეცვლა">{isDark ? '☀️' : '🌙'}</button>
            <button className="lm-icon-btn" onClick={() => go('chat')} title="შეტყობინებები" aria-label="შეტყობინებები">🔔</button>
            <button className="lm-avatar lm-avatar-button" onClick={() => go('profile')} aria-label="ჩემი პროფილი">{(user?.username || 'U').slice(0,1).toUpperCase()}</button>
          </div>
        </header>
        {themeError && <div className="lm-settings-error lm-header-error" role="alert">{themeError}</div>}
        <main id="main-content" className="lm-content" key={page}>
          <PageErrorBoundary onHome={() => go('home')}>
            <Suspense fallback={<div className="lm-route-loading" role="status"><span aria-hidden="true">📚</span> გვერდი იტვირთება…</div>}>
              {children}
            </Suspense>
          </PageErrorBoundary>
        </main>
        <footer className="lm-footer">LinguaMaster 4.0 · ისწავლე შენი ტემპით 💜</footer>
      </div>
      <nav className="lm-bottom-nav" aria-label="მობილური ნავიგაცია">
        {tabs.map(([id,icon,label]) => <button key={id} type="button" className={page === id ? 'active' : ''} onClick={() => go(id)} aria-current={page === id ? 'page' : undefined}><span aria-hidden="true"><IconPng name={id} fallback={icon}/></span><small>{label}</small></button>)}
      </nav>
    </div>
  )
}
