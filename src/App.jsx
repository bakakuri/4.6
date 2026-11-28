import { useState, useEffect, useRef, lazy } from 'react'
import { ThemeProvider, useTheme } from './lib/ThemeContext.jsx'
import { supabase } from './lib/supabase.js'
import { getProfile, updateProfile, bumpSession, bumpActivity } from './utils/db.js'

import AuthScreen        from './components/AuthScreen.jsx'
import PasswordRecoveryScreen from './components/PasswordRecoveryScreen.jsx'
import LangSelect        from './components/LangSelect.jsx'
import Sidebar           from './components/Sidebar.jsx'
import LinguaShell from './components/LinguaShell.jsx'
import FeatureScreenV3 from './components/FeatureScreenV3.jsx'
import './styles/linguamaster3.css'
import './styles/linguamaster3-path.css'
import './styles/linguamaster3-compat.css'
import './styles/linguamaster3-features.css'
import './styles/linguamaster3-31.css'
import './styles/linguamaster3-qa.css'
import './styles/linguamaster3-reliability.css'
import './styles/linguamaster3-34.css'
import './styles/linguamaster3-35.css'
import './styles/linguamaster3-36.css'
import './styles/linguamaster4.css'
const HomeScreenV3 = lazy(() => import('./screens/HomeScreenV3.jsx'))
const LearningPathScreen = lazy(() => import('./screens/LearningPathScreen.jsx'))
const FlashcardScreenV3 = lazy(() => import('./screens/FlashcardScreenV3.jsx'))
const GrammarScreen = lazy(() => import('./screens/GrammarScreen.jsx'))
const DictionaryScreenV3 = lazy(() => import('./screens/DictionaryScreenV3.jsx'))
const ExercisesScreen = lazy(() => import('./screens/ExercisesScreen.jsx'))
const ProfileScreen = lazy(() => import('./screens/ProfileScreen.jsx'))
const SettingsScreen = lazy(() => import('./screens/SettingsScreen.jsx'))
const ChatScreen = lazy(() => import('./screens/ChatScreen.jsx'))
const AdminControlCenterStable = lazy(() => import('./screens/AdminControlCenterStable.jsx'))
const LearnedWordsScreen = lazy(() => import('./screens/LearnedWordsScreen.jsx'))
const DuelScreen = lazy(() => import('./screens/DuelScreen.jsx'))
const FriendsScreen = lazy(() => import('./screens/FriendsScreen.jsx'))
const CustomWordsScreen = lazy(() => import('./screens/CustomWordsScreen.jsx'))
const PracticeQueueScreen = lazy(() => import('./screens/PracticeQueueScreen.jsx'))
function Inner() {
  const { C } = useTheme()
  const [session,     setSession]     = useState(undefined)
  const [recoveryMode, setRecoveryMode] = useState(false)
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
  const [profileError, setProfileError] = useState('')
  const sessionCountedRef = useRef(null)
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
    let active = true
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setSession(session)
      if (session?.user?.id) void loadProfile(session.user.id)
    }).catch(() => {
      if (active) { setSession(null); setProfileError('სესიის შემოწმება ვერ მოხერხდა.') }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true)
      if (event === 'SIGNED_OUT') setRecoveryMode(false)
      setSession(session)
      if (session?.user?.id) {
        const id = session.user.id
        setTimeout(() => { if (active) void loadProfile(id) }, 0)
      } else {
        sessionCountedRef.current = null
        setProfile(null)
        setProfileError('')
        setPage('home')
        window.history.replaceState({ page:'home' },'','/')
      }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  const loadProfile = async (uid) => {
    try {
      const p = await getProfile(uid)
      if (!p) {
        setProfileError('პროფილი ვერ ჩაიტვირთა. შეამოწმე კავშირი და სცადე ხელახლა.')
        return
      }
      setProfile(p)
      setProfileError('')
      if (p.current_lang && sessionCountedRef.current !== uid) {
        sessionCountedRef.current = uid
        void bumpSession(uid)
        void bumpActivity(uid)
      }
    } catch (e) {
      console.error('loadProfile', e)
      setProfileError('პროფილის ჩატვირთვისას მოხდა შეცდომა.')
    }
  }

  const handleLogout = () => supabase.auth.signOut()

  const handleLangChange = async (lang) => {
    if (!session?.user?.id) return
    try {
      await updateProfile(session.user.id, { current_lang: lang })
      setProfile(p => ({ ...p, current_lang: lang }))
      setProfileError('')
      setShowLangSel(false)
      navigate('home')
      void bumpSession(session.user.id)
      void bumpActivity(session.user.id)
    } catch (e) {
      console.error('handleLangChange', e)
      setProfileError('ენის შეცვლა ვერ შენახა. სცადე თავიდან.')
    }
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
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'direct_messages', filter:`receiver_id=eq.${uid}` }, async ({ new: msg }) => {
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
  if (recoveryMode && session) return <PasswordRecoveryScreen onComplete={() => { setRecoveryMode(false); navigate('home') }} />
  if (!session) return <AuthScreen />
  if (!profile) return (<div role="status" style={{ minHeight:'100vh', background:C.bg, display:'grid', placeItems:'center', padding:25 }}><div style={{textAlign:'center',maxWidth:400,color:C.t}}><div style={{fontSize:40,marginBottom:12}}>🌍</div><h1 style={{fontSize:20}}>{profileError?'კავშირის პრობლემა':'პროფილი იტვირთება…'}</h1><p style={{color:C.ts,fontSize:13}}>{profileError||'მიმდინარეობს ანგარიშის მონაცემების ჩატვირთვა.'}</p>{profileError&&<button type="button" onClick={()=>void loadProfile(session.user.id)} style={{background:C.a,color:'#fff',border:0,borderRadius:12,padding:'12px 18px',fontWeight:800}}>ხელახლა ცდა</button>}</div></div>)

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
      {page==='grammar'    && <FeatureScreenV3 kind="grammar" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><GrammarScreen lang={lang} /></div></FeatureScreenV3>}
      {page==='dictionary' && <DictionaryScreenV3 lang={lang} activeCat={dictCat} />}
      {page==='exercises'  && <FeatureScreenV3 kind="exercises" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><ExercisesScreen user={user} lang={lang} /></div></FeatureScreenV3>}
      {page==='profile'    && <FeatureScreenV3 kind="profile" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><ProfileScreen user={user} lang={lang} onNav={navigate} /></div></FeatureScreenV3>}
      {page==='settings'   && <FeatureScreenV3 kind="settings" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><SettingsScreen user={user} lang={lang} onLangChange={() => setShowLangSel(true)} onLogout={handleLogout} onNav={navigate} onProfileChange={(patch) => setProfile(p => ({ ...p, ...patch }))} /></div></FeatureScreenV3>}
      {page==='chat'       && <div className="lm-legacy"><ChatScreen user={user} lang={lang} /></div>}
      {page==='admin' && user.isAdmin && <FeatureScreenV3 kind="admin" lang={lang} user={user} onNav={navigate}><div className="lm-legacy lm-admin-host"><AdminControlCenterStable user={user} lang={lang} /></div></FeatureScreenV3>}
      {page==='duel'       && <FeatureScreenV3 kind="duel" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><DuelScreen user={user} lang={lang} onBack={() => navigate('home')} /></div></FeatureScreenV3>}
      {page==='friends'    && <FeatureScreenV3 kind="friends" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><FriendsScreen user={user} onNav={navigate} onChallenge={() => navigate('duel')} /></div></FeatureScreenV3>}
      {page==='customWords'   && <FeatureScreenV3 kind="customWords" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><CustomWordsScreen user={user} lang={lang} onBack={() => navigate('settings')} /></div></FeatureScreenV3>}
      {page==='practiceQueue'&& <FeatureScreenV3 kind="practiceQueue" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><PracticeQueueScreen user={user} lang={lang} onBack={() => navigate('profile')} /></div></FeatureScreenV3>}
      {page==='learnedWords' && <FeatureScreenV3 kind="learnedWords" lang={lang} user={user} onNav={navigate}><div className="lm-legacy"><LearnedWordsScreen user={user} lang={lang} onBack={() => navigate('profile')} /></div></FeatureScreenV3>}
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