import { useState, useEffect } from 'react'
import { ThemeProvider, useTheme } from './lib/ThemeContext.jsx'
import { supabase } from './lib/supabase.js'
import { getProfile, bumpSession, bumpActivity } from './utils/db.js'

import AuthScreen        from './components/AuthScreen.jsx'
import LangSelect        from './components/LangSelect.jsx'
import Sidebar           from './components/Sidebar.jsx'
import LinguaShell from './components/LinguaShell.jsx'
import FeatureScreenV3 from './components/FeatureScreenV3.jsx'
import './styles/linguamaster3.css'
import './styles/linguamaster3-path.css'
import './styles/linguamaster3-compat.css'
import './styles/linguamaster3-features.css'
import HomeScreenV3 from './screens/HomeScreenV3.jsx'
import LearningPathScreen from './screens/LearningPathScreen.jsx'
import FlashcardScreenV3 from './screens/FlashcardScreenV3.jsx'
import GrammarScreen     from './screens/GrammarScreen.jsx'
import DictionaryScreenV3 from './screens/DictionaryScreenV3.jsx'
import ExercisesScreen   from './screens/ExercisesScreen.jsx'
import ProfileScreen     from './screens/ProfileScreen.jsx'
import SettingsScreen    from './screens/SettingsScreen.jsx'
import ChatScreen        from './screens/ChatScreen.jsx'
import AdminControlCenterStable from './screens/AdminControlCenterStable.jsx'
import LearnedWordsScreen from './screens/LearnedWordsScreen.jsx'
import DuelScreen        from './screens/DuelScreen.jsx'
import FriendsScreen     from './screens/FriendsScreen.jsx'
import CustomWordsScreen    from './screens/CustomWordsScreen.jsx'
import PracticeQueueScreen from './screens/PracticeQueueScreen.jsx'

function Inner() {
  const { C } = useTheme()
  const [session,     setSession]     = useState(undefined)
  const [notifQueue,    setNotifQueue]    = useState([])
  const [friendReqCount,setFriendReqCount]= useState(0)
  const [dmCount,       setDmCount]       = useState(0)

  const pushNotif = (icon, title, body, color, page) => {
    const id = Date.now()
    setNotifQueue(q => [...q.slice(-2), { id, icon, title, body, color, page }])
    setTimeout(() => setNotifQueue(q => q.filter(n => n.id !== id)), 5000)
  }
  const dismissNotif = (id) => setNotifQueue(q => q.filter(n => n.id !== id))

  useEffect(() => {
    const fs = 'md'
    const sizes = { sm:90, md:100, lg:115, xl:130 }
    document.body.style.zoom = (sizes[fs]||100)/100
  }, [])

  const [profile,     setProfile]     = useState(null)
  const [page,        setPage]        = useState(() => window.history.state?.page || 'home')

  const navigate = (newPage) => {
    setPage(newPage)
    window.history.pushState({ page: newPage }, '', '/')
  }

  useEffect(() => {
    window.history.replaceState({ page: 'home' }, '', '/')
    const onPop = (e) => {
      const prev = e.state?.page
      if (prev) setPage(prev)
      else { setPage('home'); window.history.pushState({ page: 'home' }, '', '/') }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dictCat,     setDictCat]     = useState(null)
  const [showLangSel, setShowLangSel] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, session) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
      else { setProfile(null); setPage('home'); window.history.replaceState({ page:'home' },'','/') }
    })
    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = async (uid) => {
    const p = await getProfile(uid)
    setProfile(p)
    if (p?.current_lang) {
      bumpSession(uid)
      bumpActivity(uid)
    }
  }

  const handleLogout = () => supabase.auth.signOut()

  const handleLangChange = async (lang) => {
    const { updateProfile } = await import('./utils/db.js')
    await updateProfile(session.user.id, { current_lang: lang })
    setProfile(p => ({ ...p, current_lang: lang }))
    setShowLangSel(false)
    navigate('home')
    bumpSession(session.user.id)
    bumpActivity(session.user.id)
  }

  useEffect(() => {
    const uid = session?.user?.id
    if (!uid) return
    supabase.from('friends').select('id', { count:'exact', head:true })
      .eq('friend_id', uid).eq('status','pending')
      .then(({ count }) => setFriendReqCount(count || 0))
    supabase.from('direct_messages').select('id', { count:'exact', head:true })
      .eq('receiver_id', uid).eq('read', false)
      .then(({ count }) => setDmCount(count || 0))

    const ch = supabase.channel('app-notifs-'+uid)
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'friends', filter:`friend_id=eq.${uid}` }, async ({ new: row }) => {
        setFriendReqCount(c => c + 1)
        const { data: p } = await supabase.from('profiles').select('username').eq('id', row.user_id).single()
        if (p) pushNotif('👥', 'მეგობრობის მოწვევა', `${p.username} გამოგიგზავნა მეგობრობის მოწვევა!`, '#818cf8', 'friends')
      })
      .on('postgres_changes', { event:'UPDATE', schema:'public', table:'friends', filter:`user_id=eq.${uid}` }, async ({ new: row }) => {
        if (row.status === 'accepted') {
          const { data: p } = await supabase.from('profiles').select('username').eq('id', row.friend_id).single()
          if (p) pushNotif('🎉', 'მეგობრობა დამყარდა!', `${p.username} დაეთანხმა მოწვევას!`, '#34d399', 'friends')
        }
      })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'direct_messages', filter:`recipient_id=eq.${uid}` }, async ({ new: msg }) => {
        setDmCount(c => c + 1)
        const { data: p } = await supabase.from('profiles').select('username').eq('id', msg.sender_id).single()
        if (p) pushNotif('✉️', p.username, (msg.text||'').slice(0, 55) + ((msg.text||'').length > 55 ? '...' : ''), '#6366f1', 'chat')
      })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'duels', filter:`opponent_id=eq.${uid}` }, ({ new: d }) => {
        pushNotif('⚔️', 'დუელის გამოწვევა!', `${d.challenger_name} გამოგიწვია ${d.lang} დუელში!`, '#f59e0b', 'duel')
      })
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [session?.user?.id])

  if (session === undefined) return (<div style={{ minHeight:'100vh', background: C.bg, display:'flex', alignItems:'center', justifyContent:'center' }}><span style={{ fontSize:40 }}>🌍</span></div>)
  if (!session) return <AuthScreen />
  if (!profile) return (<div style={{ minHeight:'100vh', background: C.bg, display:'flex', alignItems:'center', justifyContent:'center' }}><div style={{ color: C.ts, fontSize:14 }}>პროფილი იტვირთება...</div></div>)

  const isFirstTime = !profile.current_lang
  if (isFirstTime || showLangSel) return <LangSelect onSelect={handleLangChange} isFirstTime={isFirstTime} />

  const user = { id: session.user.id, username: profile.username, isAdmin: profile.is_admin, chat_blocked: profile.chat_blocked, notif_enabled: profile.notif_enabled, theme_mode: profile.theme_mode, font_size: profile.font_size, grammar_goal: profile.grammar_goal, daily_grammar_target: profile.daily_grammar_target }
  const lang = profile.current_lang

  return (
    <LinguaShell
      page={page} user={user} lang={lang}
      onNav={(p) => { navigate(p); if (p === 'chat') setDmCount(0) }}
      onChangeLanguage={() => setShowLangSel(true)}
      onOpenDictionary={() => setSidebarOpen(true)}
      onLogout={handleLogout}
      notifications={notifQueue}
    >
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onNav={navigate} activeCat={dictCat} onCat={setDictCat} />
      {page==='home'       && <HomeScreenV3 user={user} lang={lang} onNav={navigate} />}
      {page==='path' && <LearningPathScreen user={user} lang={lang} onNav={navigate} />}
      {page==='flashcards' && <FlashcardScreenV3 user={user} lang={lang} />}
      {page==='grammar'    && <FeatureScreenV3 kind="grammar" lang={lang} onNav={navigate}><div className="lm-legacy"><GrammarScreen lang={lang} /></div></FeatureScreenV3>}
      {page==='dictionary' && <DictionaryScreenV3 lang={lang} activeCat={dictCat} />}
      {page==='exercises'  && <FeatureScreenV3 kind="exercises" lang={lang} onNav={navigate}><div className="lm-legacy"><ExercisesScreen user={user} lang={lang} /></div></FeatureScreenV3>}
      {page==='profile'    && <FeatureScreenV3 kind="profile" lang={lang} onNav={navigate}><div className="lm-legacy"><ProfileScreen user={user} lang={lang} onNav={navigate} /></div></FeatureScreenV3>}
      {page==='settings'   && <FeatureScreenV3 kind="settings" lang={lang} onNav={navigate}><div className="lm-legacy"><SettingsScreen user={user} lang={lang} onLangChange={() => setShowLangSel(true)} onLogout={handleLogout} onNav={navigate} onProfileChange={(patch) => setProfile(p => ({ ...p, ...patch }))} /></div></FeatureScreenV3>}
      {page==='chat'       && <div className="lm-legacy"><ChatScreen user={user} lang={lang} /></div>}
      {page==='admin' && user.isAdmin && <FeatureScreenV3 kind="admin" lang={lang} onNav={navigate}><div className="lm-legacy lm-admin-host"><AdminControlCenterStable user={user} lang={lang} /></div></FeatureScreenV3>}
      {page==='duel'       && <FeatureScreenV3 kind="duel" lang={lang} onNav={navigate}><div className="lm-legacy"><DuelScreen user={user} lang={lang} onBack={() => navigate('home')} /></div></FeatureScreenV3>}
      {page==='friends'    && <FeatureScreenV3 kind="friends" lang={lang} onNav={navigate}><div className="lm-legacy"><FriendsScreen user={user} onNav={navigate} onChallenge={() => navigate('duel')} /></div></FeatureScreenV3>}
      {page==='customWords'   && <FeatureScreenV3 kind="customWords" lang={lang} onNav={navigate}><div className="lm-legacy"><CustomWordsScreen user={user} lang={lang} onBack={() => navigate('settings')} /></div></FeatureScreenV3>}
      {page==='practiceQueue'&& <FeatureScreenV3 kind="practiceQueue" lang={lang} onNav={navigate}><div className="lm-legacy"><PracticeQueueScreen user={user} lang={lang} onBack={() => navigate('profile')} /></div></FeatureScreenV3>}
      {page==='learnedWords' && <FeatureScreenV3 kind="learnedWords" lang={lang} onNav={navigate}><div className="lm-legacy"><LearnedWordsScreen user={user} lang={lang} onBack={() => navigate('profile')} /></div></FeatureScreenV3>}
      {notifQueue.map((n, i) => (
        <div key={n.id} role="status" onClick={() => {navigate(n.page);dismissNotif(n.id)}} style={{position:'fixed',zIndex:500,top:85+i*74,right:20,background:'#fff',color:'#303055',padding:'13px 17px',borderLeft:'4px solid '+n.color,borderRadius:13,boxShadow:'0 16px 45px #1d1c4b30',cursor:'pointer',maxWidth:340}}>
          <strong style={{fontSize:13}}>{n.icon} {n.title}</strong><div style={{fontSize:11,marginTop:4}}>{n.body}</div>
        </div>
      ))}
    </LinguaShell>
  )
}

export default function App() {
  return <ThemeProvider><Inner /></ThemeProvider>
}