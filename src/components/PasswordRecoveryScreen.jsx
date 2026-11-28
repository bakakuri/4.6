import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function PasswordRecoveryScreen({ onComplete }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const save = async event => {
    event.preventDefault()
    if (busy || success) return
    setError('')
    if (password.length < 8) {
      setError('ახალი პაროლი მინიმუმ 8 სიმბოლოს უნდა შეიცავდეს.')
      return
    }
    if (password !== confirm) {
      setError('პაროლები ერთმანეთს არ ემთხვევა.')
      return
    }
    setBusy(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setSuccess(true)
      setPassword('')
      setConfirm('')
    } catch (e) {
      console.error('password update', e)
      setError('პაროლის განახლება ვერ მოხერხდა. სცადე ხელახლა ან მოითხოვე ახალი ბმული.')
    } finally {
      setBusy(false)
    }
  }

  const finish = async () => {
    setBusy(true)
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
      onComplete()
    } catch (e) {
      console.error('password recovery sign out', e)
      setError('გასვლა ვერ შესრულდა. სცადე ხელახლა.')
    } finally { setBusy(false) }
  }

  return (
    <main className="lm-recovery-screen">
      <section className="lm-recovery-card" aria-labelledby="lm-recovery-title">
        <div className="lm-recovery-illustration" aria-hidden="true">🔐</div>
        <span className="lm-recovery-kicker">LinguaMaster · ანგარიშის დაცვა</span>
        <h1 id="lm-recovery-title">{success ? 'პაროლი განახლებულია!' : 'ახალი პაროლის შექმნა'}</h1>
        <p>{success
          ? 'პაროლი წარმატებით შეიცვალა. უსაფრთხოებისთვის ხელახლა შედი ანგარიშში.'
          : 'აირჩიე ახალი პაროლი. მისი გამოყენება შემდეგი შესვლიდან შეგეძლება.'}</p>
        {error && <div className="lm-auth-error" role="alert">{error}</div>}
        {success ? (
          <button className="lm-auth-submit" disabled={busy} type="button" onClick={finish}>
            {busy ? 'მუშავდება…' : 'შესვლის გვერდზე დაბრუნება →'}
          </button>
        ) : (
          <form onSubmit={save}>
            <label className="lm-auth-field">ახალი პაროლი
              <input required type={visible ? 'text' : 'password'} minLength={8}
                autoComplete="new-password" value={password}
                onChange={e => setPassword(e.target.value)} placeholder="მინიმუმ 8 სიმბოლო"/>
            </label>
            <label className="lm-auth-field">გაიმეორე ახალი პაროლი
              <input required type={visible ? 'text' : 'password'} minLength={8}
                autoComplete="new-password" value={confirm}
                onChange={e => setConfirm(e.target.value)} placeholder="გაიმეორე პაროლი"/>
            </label>
            <label className="lm-recovery-show">
              <input type="checkbox" checked={visible} onChange={e => setVisible(e.target.checked)}/>
              პაროლის ჩვენება
            </label>
            <button className="lm-auth-submit" type="submit" disabled={busy}>
              {busy ? 'მუშავდება…' : 'ახალი პაროლის შენახვა →'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
