import { useState, useEffect, useCallback, useRef } from 'react'
import { useTheme } from '../lib/ThemeContext.jsx'
import { LANG } from '../theme.js'
import { allWords } from '../data/words.js'
import { supabase } from '../lib/supabase.js'
import { getAllProfiles } from '../utils/db.js'
import { createDuel, respondDuel, submitDuelAnswer, getActiveDuel, getDuelById, getRecentCompletedDuel } from '../utils/duels.js'
import { deriveDuelView, shouldApplyDuelUpdate } from '../utils/duelSync.js'

const TOTAL = 10

export default function DuelScreen({ user, lang, onBack }) {
  const { C, gls } = useTheme()
  const lc = LANG[lang]

  // phase: lobby | sent | incoming | active | done
  const [phase,    setPhase]   = useState('lobby')
  const [users,    setUsers]   = useState([])
  const [duel,     setDuel]    = useState(null)
  const [wordObjs, setWordObjs]= useState([])
  const [q,        setQ]       = useState(0)
  const [inp,      setInp]     = useState('')
  const [fb,       setFb]      = useState(null)   // null | 'ok' | 'bad'
  const [myScore,  setMyScore] = useState(0)
  const [busy,     setBusy]    = useState(false)
  const [error,    setError]   = useState('')
  const [connection, setConnection] = useState('connecting')
  const [lastCompleted, setLastCompleted] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const currentRef = useRef(null)
  const aliveRef = useRef(true)
  const answerPendingRef = useRef(false)
  const feedbackTimerRef = useRef(null)

  const isChallenger = duel?.challenger_id === user.id
  const opName  = duel ? (isChallenger ? duel.opponent_name   : duel.challenger_name) : ''
  const opScore = duel ? (isChallenger ? duel.op_score        : duel.ch_score)        : 0

  // ── Build word objects from stored IDs ───────────────────────
  const buildWords = useCallback((ids, lang) => {
    const all = allWords(lang)
    return ids.map(id => all.find(w => w.id === id)).filter(Boolean)
  }, [])

  // Apply every incoming server state through the same deterministic reducer.
  // Own submissions hold local question position until feedback is displayed.
  const applyServerDuel = useCallback((record) => {
    if (!shouldApplyDuelUpdate(currentRef.current, record, user.id)) return
    if (record.status === 'declined') {
      currentRef.current = null
      setDuel(null); setWordObjs([]); setPhase('lobby'); setQ(0); setMyScore(0)
      void getAllProfiles().then(ps => {
        if (aliveRef.current) setUsers(ps.filter(p => p.id !== user.id))
      }).catch(e => console.error('refresh duel lobby', e))
      return
    }
    const previous = currentRef.current
    currentRef.current = record
    setDuel(record)
    if (!previous || previous.id !== record.id) {
      setWordObjs(buildWords(record.words || [], record.lang))
    }
    const view = deriveDuelView(record, user.id)
    if (!answerPendingRef.current && !feedbackTimerRef.current) {
      setQ(view.answered)
      setMyScore(view.score)
      setPhase(view.phase)
    } else if (view.phase === 'done') {
      setPhase('done')
    }
  }, [user.id, buildWords])

  const refreshDuel = useCallback(async ({ loadLobby = false } = {}) => {
    try {
      const existingId = currentRef.current?.id
      const remote = existingId
        ? await getDuelById(existingId)
        : await getActiveDuel(user.id)
      if (!aliveRef.current) return
      if (remote) applyServerDuel(remote)
      else if (existingId && currentRef.current?.id === existingId) {
        currentRef.current = null
        setDuel(null); setWordObjs([]); setPhase('lobby')
        setQ(0); setMyScore(0)
      }
      if (loadLobby && !currentRef.current) {
        const [profiles, recent] = await Promise.all([
          getAllProfiles(), getRecentCompletedDuel(user.id),
        ])
        if (aliveRef.current && !currentRef.current) {
          setUsers(profiles.filter(p => p.id !== user.id))
          setLastCompleted(recent)
        }
      }
      if (aliveRef.current) setError('')
    } catch (e) {
      console.error('duel synchronize', e)
      if (aliveRef.current) setError('დუელის სინქრონიზაცია ვერ შესრულდა. შეამოწმე კავშირი და ხელახლა სცადე.')
    }
  }, [user.id, applyServerDuel])

  // An INSERT listener is essential: an invite can arrive while the user is in the lobby.
  // Two user-scoped UPDATE listeners avoid subscribing to all duels in the database.
  // Subscription, background polling, tab focus and network recovery all converge on
  // the same server-authoritative state. Never rely solely on a WebSocket event.
  useEffect(() => {
    aliveRef.current = true
    let active = true
    void refreshDuel({ loadLobby: true })
    const onRemoteChange = ({ new: record }) => {
      if (active) applyServerDuel(record)
    }
    const channel = supabase.channel('duel-user-' + user.id)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'duels',
        filter: 'opponent_id=eq.' + user.id,
      }, onRemoteChange)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'duels',
        filter: 'challenger_id=eq.' + user.id,
      }, onRemoteChange)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'duels',
        filter: 'opponent_id=eq.' + user.id,
      }, onRemoteChange)
      .subscribe(status => {
        if (!active) return
        setConnection(status === 'SUBSCRIBED' ? 'connected' : 'reconnecting')
        if (status === 'SUBSCRIBED') void refreshDuel()
      })
    const syncOnResume = () => {
      if (document.visibilityState === 'visible' && active) void refreshDuel()
    }
    const syncOnReconnect = () => {
      if (!active) return
      setConnection('reconnecting')
      void refreshDuel()
    }
    const onOffline = () => { if (active) setConnection('offline') }
    document.addEventListener('visibilitychange', syncOnResume)
    window.addEventListener('online', syncOnReconnect)
    window.addEventListener('offline', onOffline)
    const polling = window.setInterval(() => {
      if (active && navigator.onLine && document.visibilityState === 'visible') void refreshDuel()
    }, 15000)
    return () => {
      active = false
      aliveRef.current = false
      window.clearInterval(polling)
      window.clearTimeout(feedbackTimerRef.current)
      document.removeEventListener('visibilitychange', syncOnResume)
      window.removeEventListener('online', syncOnReconnect)
      window.removeEventListener('offline', onOffline)
      void supabase.removeChannel(channel)
    }
  }, [user.id, applyServerDuel, refreshDuel])

  const manualRefresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    try { await refreshDuel({ loadLobby: true }) }
    finally { if (aliveRef.current) setRefreshing(false) }
  }

  // ── Challenge a user ─────────────────────────────────────────
  const challenge = async (opponent) => {
    if (busy) return
    setBusy(true); setError('')
    try {
      // First entry per ID matches the canonical server vocabulary.
      const seen = new Set()
      const shuffled = allWords(lang).filter(w => {
        if (seen.has(w.id)) return false
        seen.add(w.id)
        return true
      })
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      const ws = shuffled.slice(0, TOTAL)
      if (ws.length < TOTAL) throw new Error('ამ ენაში დუელისთვის სიტყვები არ არის საკმარისი.')
      const d = await createDuel(
        user.id, opponent.id,
        user.username, opponent.username,
        lang, ws.map(w => w.id)
      )
      applyServerDuel(d)
    } catch(e) {
      console.error('challenge', e)
      setError('მოწვევა ვერ გაიგზავნა. შესაძლებელია რომელიმე მოთამაშე უკვე დუელშია ან მოწვევების ლიმიტი ამოიწურა.')
    } finally { setBusy(false) }
  }

  // ── Accept / Decline ─────────────────────────────────────────
  const respond = async (accept) => {
    if (busy || !duel?.id) return
    setBusy(true); setError('')
    try {
      const d = await respondDuel(duel.id, accept)
      if (accept) {
        applyServerDuel(d)
      } else {
        applyServerDuel(d)
      }
    } catch (e) {
      console.error('duel respond', e)
      setError('დუელზე პასუხის გაგზავნა ვერ მოხერხდა. სცადე ხელახლა.')
    } finally { setBusy(false) }
  }

  // ── Submit answer ─────────────────────────────────────────────
  const submit = async () => {
    if (!wordObjs[q] || fb || busy || !inp.trim() || !duel?.id) return
    setBusy(true); setError(''); answerPendingRef.current = true
    const previousScore = Number(isChallenger ? duel.ch_score : duel.op_score) || 0
    try {
      const updated = await submitDuelAnswer(duel.id, q, inp)
      applyServerDuel(updated)
      const newScore = Number(isChallenger ? updated.ch_score : updated.op_score) || 0
      setMyScore(newScore)
      setFb(newScore > previousScore ? 'ok' : 'bad')
      window.clearTimeout(feedbackTimerRef.current)
      feedbackTimerRef.current = window.setTimeout(() => {
        feedbackTimerRef.current = null
        if (!aliveRef.current) return
        setFb(null); setInp('')
        const latest = currentRef.current?.id === updated.id ? currentRef.current : updated
        const view = deriveDuelView(latest, user.id)
        setQ(view.answered); setMyScore(view.score); setPhase(view.phase)
      }, 900)
    } catch (e) {
      console.error('duel submit', e)
      setError('პასუხი ვერ შენახა. ხელახლა სცადე, შენი ქულა არ დაკარგულა.')
      void refreshDuel()
    } finally {
      answerPendingRef.current = false
      if (aliveRef.current) setBusy(false)
    }
  }

  const statusBar = (
    <div className="lm-duel-live" role="status" aria-live="polite">
      <span>{connection === 'connected' ? '🟢 Live კავშირი' :
        connection === 'offline' ? '🔴 ინტერნეტი გათიშულია — სინქრონიზაცია შეჩერებულია' :
        '🟠 კავშირის აღდგენა · ავტომატური სინქრონიზაცია'}</span>
      <button type="button" onClick={manualRefresh} disabled={refreshing}>{refreshing ? 'მიმდინარეობს…' : '↻ განახლება'}</button>
    </div>
  )

  const S = { fontFamily:"'Inter',system-ui,sans-serif", padding:'14px 14px 20px' }

  // ══ DONE ════════════════════════════════════════════════════
  if (phase === 'done' && duel) {
    const myFinalScore  = isChallenger ? duel.ch_score : duel.op_score
    const opFinalScore  = isChallenger ? duel.op_score : duel.ch_score
    const iWon  = duel.winner_id === user.id
    const isTie = !duel.winner_id && duel.ch_done && duel.op_done
    return (
      <div style={S}>
        {statusBar}
        <button onClick={onBack} style={{ background:'none', border:'none', color:C.ts, cursor:'pointer',
          fontSize:13, marginBottom:16, padding:0 }}>← უკან</button>
        <div style={{ textAlign:'center', padding:'30px 0' }}>
          <div style={{ fontSize:64, marginBottom:12 }}>
            {isTie ? '🤝' : iWon ? '🏆' : '😔'}
          </div>
          <div style={{ color:C.t, fontWeight:800, fontSize:22, marginBottom:4 }}>
            {isTie ? 'ფრე!' : iWon ? 'გაიმარჯვე!' : 'წააგე!'}
          </div>
          <div style={{ color:C.ts, fontSize:13, marginBottom:24 }}>
            {isTie ? 'ორივე თანაბრად ძლიერი!' : iWon ? `${opName}-ს დაუმარცხე!` : `${opName}-მ გაიმარჯვა`}
          </div>

          <div style={{ display:'flex', gap:12, justifyContent:'center', marginBottom:28 }}>
            {[
              { label:'შენ', score:myFinalScore, isWinner: iWon || (isTie) },
              { label:opName, score:opFinalScore, isWinner: !iWon || (isTie) }
            ].map((p, i) => (
              <div key={i} style={{ background: p.isWinner && !isTie ? `${C.g}22` : C.card2,
                border:`2px solid ${p.isWinner && !isTie ? C.g : C.bdL}`,
                borderRadius:16, padding:'16px 24px', minWidth:100 }}>
                <div style={{ color:C.ts, fontSize:11, marginBottom:4 }}>{p.label}</div>
                <div style={{ color: p.isWinner && !isTie ? C.g : C.t,
                  fontWeight:800, fontSize:32 }}>{p.score}</div>
                <div style={{ color:C.ts, fontSize:10 }}>/ {TOTAL}</div>
              </div>
            ))}
          </div>

          <button onClick={() => { setLastCompleted(duel); currentRef.current = null; setPhase('lobby'); setDuel(null); setQ(0); setMyScore(0)
            getAllProfiles().then(ps => setUsers(ps.filter(p => p.id !== user.id))) }}
            style={{ background:`linear-gradient(135deg,${C.a},${C.p})`, border:'none',
              borderRadius:12, padding:'12px 28px', color:'#fff', fontWeight:700,
              fontSize:14, cursor:'pointer', fontFamily:'inherit' }}>
            🔄 ახლიდან
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'waiting' && duel) {
    return (
      <div style={S}>
        {statusBar}
        <button onClick={onBack} style={{ background:'none', border:'none', color:C.ts, cursor:'pointer', fontSize:13, marginBottom:16 }}>← უკან</button>
        <div style={{ textAlign:'center', padding:'45px 16px' }}>
          <div style={{ fontSize:56, marginBottom:13 }}>⏳</div>
          <h2 style={{ color:C.t, fontSize:22, margin:'0 0 9px' }}>შენი 10 პასუხი შენახულია</h2>
          <p style={{ color:C.ts, fontSize:13, lineHeight:1.7 }}>შენი ქულაა {myScore}. ველოდებით მეორე მოთამაშის დასრულებას. შედეგი ავტომატურად გამოჩნდება.</p>
          {error && <p role="alert" style={{ color:C.r, fontSize:12 }}>{error}</p>}
        </div>
      </div>
    )
  }

  // ══ ACTIVE ══════════════════════════════════════════════════
  if (phase === 'active' && wordObjs.length > 0) {
    const word = wordObjs[Math.min(q, wordObjs.length - 1)]
    return (
      <div style={S}>
        {statusBar}
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <div style={{ color:C.ts, fontSize:12 }}>{lc.flag} {q + 1} / {TOTAL}</div>
          <div style={{ display:'flex', gap:16 }}>
            <div style={{ textAlign:'center' }}>
              <div key={myScore} className="score-bounce" style={{ color:C.a, fontWeight:800, fontSize:20 }}>{myScore}</div>
              <div style={{ color:C.ts, fontSize:9 }}>შენ</div>
            </div>
            <div style={{ color:C.bdL, fontSize:20, paddingTop:2 }}>⚔️</div>
            <div style={{ textAlign:'center' }}>
              <div key={`op-${opScore}`} className="score-bounce" style={{ color:C.o, fontWeight:800, fontSize:20 }}>{opScore}</div>
              <div style={{ color:C.ts, fontSize:9 }}>{opName}</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height:3, background:C.card3, borderRadius:2, marginBottom:20 }}>
          <div style={{ height:'100%', width:`${(q/TOTAL)*100}%`,
            background:`linear-gradient(90deg,${C.a},${C.p})`, borderRadius:2,
            transition:'width .4s' }} />
        </div>

        {/* Word card */}
        <div style={{ background:C.card2, border:`1px solid ${C.bdL}`, borderRadius:20,
          padding:'28px 20px', textAlign:'center', marginBottom:20,
          ...(fb === 'ok'  ? { border:`2px solid ${C.g}`, background:`${C.g}11` } : {}),
          ...(fb === 'bad' ? { border:`2px solid ${C.r}`, background:`${C.r}11` } : {}) }}>
          <div style={{ color:C.ts, fontSize:10, marginBottom:6 }}>
            {word.cat} · {word.ph}
          </div>
          <div style={{ color:C.t, fontWeight:800, fontSize:28, marginBottom:4 }}>{word.w}</div>
          {fb === 'bad' && (
            <div style={{ color:C.g, fontSize:14, marginTop:8 }}>✅ {word.t}</div>
          )}
          {fb === 'ok' && (
            <div style={{ fontSize:24, marginTop:8 }}>🎉</div>
          )}
        </div>

        {error && <p role="alert" style={{ color:C.r, fontSize:12, marginBottom:10 }}>{error}</p>}
        {/* Input */}
        <div style={{ display:'flex', gap:8 }}>
          <input value={inp} onChange={e => setInp(e.target.value)} disabled={busy} aria-label="სიტყვის ქართული თარგმანი"
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ჩაწერე ქართული თარგმანი..."
            style={{ flex:1, background:C.card2, color:C.t, border:`1px solid ${C.bdL}`,
              borderRadius:12, padding:'14px 12px', fontFamily:'inherit', outline:'none' }} />
          <button onClick={submit} disabled={!!fb || busy || !inp.trim()}
            style={{ background:`linear-gradient(135deg,${C.a},${C.p})`, border:'none',
              borderRadius:12, padding:'0 16px', color:'#fff', fontWeight:700,
              cursor:'pointer', fontFamily:'inherit' }}>✓</button>
        </div>
      </div>
    )
  }

  // ══ SENT / INCOMING ══════════════════════════════════════════
  if (phase === 'sent' || phase === 'incoming') {
    const title = phase === 'sent' ? 'მოწვევა გაგზავნილია' : 'მოგივიდა დუელი'
    const sub   = phase === 'sent' ? `ელოდება ${opName}-ს პასუხს...` : `${opName} გიწვევს დუელში`
    return (
      <div style={S}>
        {statusBar}
        <button onClick={onBack} style={{ background:'none', border:'none', color:C.ts, cursor:'pointer',
          fontSize:13, marginBottom:16, padding:0 }}>← უკან</button>
        <div style={{ textAlign:'center', padding:'40px 0' }}>
          <div style={{ fontSize:64, marginBottom:16 }}>⚔️</div>
          <div style={{ color:C.t, fontWeight:800, fontSize:22, marginBottom:4 }}>{title}</div>
          <div style={{ color:C.ts, fontSize:13, marginBottom:28 }}>{sub}</div>
          {error && <p role="alert" style={{ color:C.r, fontSize:12, marginBottom:13 }}>{error}</p>}
          {phase === 'incoming' && (
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button disabled={busy} onClick={() => respond(true)} style={{ background:`linear-gradient(135deg,${C.g},${C.a})`, border:'none',
                borderRadius:12, padding:'12px 24px', color:'#fff', fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>დამტკიცება</button>
              <button disabled={busy} onClick={() => respond(false)} style={{ background:C.card2, border:`1px solid ${C.bdL}`,
                borderRadius:12, padding:'12px 24px', color:C.t, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>უარი</button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ══ LOBBY ════════════════════════════════════════════════════
  return (
    <div style={S}>
        {statusBar}
      <button onClick={onBack} style={{ background:'none', border:'none', color:C.ts, cursor:'pointer',
        fontSize:13, marginBottom:16, padding:0 }}>← უკან</button>
      <div style={{ color:C.t, fontWeight:800, fontSize:20, marginBottom:12 }}>აირჩიე მოწინააღმდეგე</div>
      {lastCompleted && (
        <div className="lm-duel-last-result" role="region" aria-label="ბოლო დუელის შედეგი">
          <strong>🏆 ბოლო დუელის შედეგი</strong>
          <div>{lastCompleted.challenger_id === user.id ? lastCompleted.challenger_name : lastCompleted.opponent_name}
            {' '} {lastCompleted.challenger_id === user.id ? lastCompleted.ch_score : lastCompleted.op_score}
            {' : '}
            {lastCompleted.challenger_id === user.id ? lastCompleted.op_score : lastCompleted.ch_score}
            {' '} {lastCompleted.challenger_id === user.id ? lastCompleted.opponent_name : lastCompleted.challenger_name}
          </div>
          <small>{!lastCompleted.winner_id ? 'ფრე' : lastCompleted.winner_id === user.id ? 'შენ გაიმარჯვე!' : 'მოწინააღმდეგემ გაიმარჯვა'}</small>
        </div>
      )>
      {error && <p role="alert" style={{ color:C.r, fontSize:12, marginBottom:13 }}>{error}</p>}
      <div style={{ display:'grid', gap:10 }}>
        {users.map(u => (
          <div key={u.id} style={{ background:C.card2, border:`1px solid ${C.bdL}`, borderRadius:16,
            padding:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ color:C.t, fontWeight:700 }}>{u.username}</div>
              <div style={{ color:C.ts, fontSize:11 }}>{u.current_lang || lang}</div>
            </div>
            <button onClick={() => challenge(u)} disabled={busy}
              style={{ background:`linear-gradient(135deg,${C.a},${C.p})`, border:'none',
                borderRadius:10, padding:'10px 14px', color:'#fff', fontWeight:700,
                cursor:'pointer', fontFamily:'inherit' }}>
              გამოწვევა
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
