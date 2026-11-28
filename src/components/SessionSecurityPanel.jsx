import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

/** Verifies the current user with Supabase Auth; never exposes access/refresh tokens. */
export default function SessionSecurityPanel() {
  const [state, setState] = useState({ status:'checking', email:'', expiry:null })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inspect = useCallback(async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw authError || new Error('Session unavailable')
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError
    setState({ status:'active', email:user.email || '', expiry:session?.expires_at || null })
  }, [])
  useEffect(() => {
    let alive=true
    const load=async()=>{
      try { await inspect() }
      catch { if(alive) {setState(s=>({...s,status:'unknown'}));setError('სესიის შემოწმება ვერ შესრულდა. კავშირი გადაამოწმე.')}}
    }
    void load()
    return()=>{alive=false}
  },[inspect])
  const refresh=async()=>{
    if(busy) return
    setBusy(true);setError('')
    try {
      const { error: refreshError } = await supabase.auth.refreshSession()
      if(refreshError) throw refreshError
      await inspect()
    } catch(e) {
      console.error('Session renewal',e)
      setState(s=>({...s,status:'unknown'}))
      setError('სესიის განახლება ვერ მოხერხდა. შესაძლოა ხელახლა შესვლა დაგჭირდეს.')
    } finally {setBusy(false)}
  }
  const expiry = state.expiry ? new Date(state.expiry*1000).toLocaleString('ka-GE',{dateStyle:'medium',timeStyle:'short'}) : 'უცნობია'
  return <section className="lm40-security-panel lm-card" aria-label="ანგარიშის უსაფრთხოება">
    <img src="/images/3d-target.png" width="70" height="70" alt="" loading="lazy"/>
    <div>
      <strong>ანგარიშისა და სესიის უსაფრთხოება</strong>
      <p>{state.status==='active'?'✓ ანგარიში გადამოწმებულია':state.status==='checking'?'სესია მოწმდება…':'სესიის მდგომარეობა დაუდასტურებელია'}</p>
      {state.status==='active'&&<small>{state.email} · განახლების ვადა: {expiry}</small>}
      {error&&<div role="alert" className="lm40-security-error">{error}</div>}
    </div>
    <button type="button" onClick={refresh} disabled={busy} aria-busy={busy}>
      {busy?'მიმდინარეობს…':'↻ სესიის განახლება'}
    </button>
  </section>
}
