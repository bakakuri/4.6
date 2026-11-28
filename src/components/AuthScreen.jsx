import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const MIN_PASSWORD=8
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
const normalizeLogin=(value)=>{
  const v=value.trim().toLowerCase()
  return v.includes('@')?v:v+'@lm.app' // Backward-compatible sign-in for legacy usernames
}

export default function AuthScreen(){
  const [mode,setMode]=useState('login')
  const [values,setValues]=useState({identifier:'',username:'',email:'',password:'',confirm:''})
  const [showPassword,setShowPassword]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const set=(k)=>e=>setValues(v=>({...v,[k]:e.target.value}))
  const switchMode=next=>{setMode(next);setError('');setNotice('')}
  const submit=async(e)=>{
    e.preventDefault()
    if(busy)return
    setError('');setNotice('')
    const {identifier,username,email,password,confirm}=values
    if(mode==='forgot'){
      if(!emailPattern.test(identifier.trim())){setError('შეიყვანე სწორი ელფოსტის მისამართი.');return}
    }else if(mode==='register'){
      if(username.trim().length<3){setError('მომხმარებლის სახელი მინიმუმ 3 სიმბოლო უნდა იყოს.');return}
      if(!emailPattern.test(email.trim())){setError('შეიყვანე მოქმედი ელფოსტის მისამართი.');return}
      if(password.length<MIN_PASSWORD){setError('პაროლი მინიმუმ 8 სიმბოლო უნდა შეიცავდეს.');return}
      if(password!==confirm){setError('პაროლები ერთმანეთს არ ემთხვევა.');return}
    }else if(!identifier.trim()||!password){setError('შეავსე ელფოსტა ან მომხმარებლის სახელი და პაროლი.');return}
    setBusy(true)
    try{
      if(mode==='forgot'){
        const {error:resetError}=await supabase.auth.resetPasswordForEmail(identifier.trim().toLowerCase(),{
          redirectTo:window.location.origin+window.location.pathname,
        })
        if(resetError)throw resetError
        setNotice('თუ ამ ელფოსტაზე ანგარიში არსებობს, პაროლის აღდგენის ინსტრუქცია გამოგზავნილია. შეამოწმე Inbox და Spam.')
      }else if(mode==='register'){
        const {data,error:signUpError}=await supabase.auth.signUp({
          email:email.trim().toLowerCase(),password,
          options:{data:{username:username.trim()}}
        })
        if(signUpError)throw signUpError
        if(!data.session){
          setNotice('რეგისტრაციის მოთხოვნა მიღებულია. შეამოწმე ელფოსტა და დაადასტურე ანგარიში, თუ დადასტურება ჩართულია.')
          return
        }
        setNotice('ანგარიში შექმნილია. კეთილი იყოს შენი მობრძანება!')
      }else{
        const {error:signInError}=await supabase.auth.signInWithPassword({email:normalizeLogin(identifier),password})
        if(signInError)throw signInError
      }
    }catch(e){
      const msg=String(e?.message||'').toLowerCase()
      if(msg.includes('email not confirmed'))setError('ანგარიში ჯერ არ არის დადასტურებული. გადაამოწმე ელფოსტა.')
      else if(msg.includes('already registered'))setError('ეს ელფოსტა უკვე რეგისტრირებულია.')
      else if(msg.includes('invalid login credentials'))setError('მომხმარებლის მონაცემები ან პაროლი არასწორია.')
      else setError('მოთხოვნა ვერ შესრულდა. გადაამოწმე მონაცემები და სცადე ხელახლა.')
    }finally{setBusy(false)}
  }
  return <div className="lm-auth">
    <section className="lm-auth-visual" aria-label="LinguaMaster-ის შესახებ">
      <div className="lm-auth-brand"><span className="lm-auth-brand-symbol">✦</span>LinguaMaster <small style={{fontSize:11,color:'#8b70db'}}>4.0</small></div>
      <div className="lm-auth-visual-center">
        <div className="lm-auth-illustration lm40-auth-art" aria-hidden="true"><img src="/images/3d-book.png" width="140" height="140" alt=""/><img src="/images/3d-headphones.png" width="72" height="72" alt=""/></div>
        <h1>ახალი ენა — ახალი შესაძლებლობები</h1>
        <p>ისწავლე სიტყვები, გაივარჯიშე საუბარში და აიმაღლე ცოდნა ყოველდღე — შენი ტემპით.</p>
      </div>
      <div className="lm-auth-benefits"><span>🃏 ფლეშქარდები</span><span>📖 გრამატიკა</span><span>🎮 სავარჯიშოები</span><span>🏆 პროგრესი</span></div>
    </section>
    <section className="lm-auth-panel">
      <div className="lm-auth-card">
        <div className="lm-eyebrow" style={{marginBottom:10}}>LEARN · PRACTICE · GROW</div>
        <h2>{mode==='login'?'კეთილი იყოს შენი დაბრუნება!':mode==='forgot'?'პაროლის აღდგენა':'შექმენი შენი სასწავლო ანგარიში'}</h2>
        <p>{mode==='login'?'გააგრძელე იქიდან, სადაც ბოლოს გაჩერდი.':mode==='forgot'?'შეიყვანე შენი ანგარიშის ელფოსტა და მიიღე აღდგენის ბმული.':'შეინახე შენი პროგრესი და ისწავლე ნებისმიერი მოწყობილობიდან.'}</p>
        <div className="lm-auth-tabs" role="tablist" aria-label="ავტორიზაციის რეჟიმი">
          <button role="tab" type="button" aria-selected={mode==='login'} onClick={()=>switchMode('login')}>შესვლა</button>
          <button role="tab" type="button" aria-selected={mode==='register'} onClick={()=>switchMode('register')}>რეგისტრაცია</button>
        </div>
        <form onSubmit={submit}>
          {mode!=='register'?<label className="lm-auth-field">{mode==='forgot'?'ანგარიშის ელფოსტა':'ელფოსტა ან მომხმარებლის სახელი'}
            <input required type={mode==='forgot'?'email':'text'} autoComplete={mode==='forgot'?'email':'username'} value={values.identifier} onChange={set('identifier')} placeholder="მაგ: name@email.com"/>
          </label>:<>
            <label className="lm-auth-field">მომხმარებლის სახელი
              <input required minLength={3} autoComplete="nickname" value={values.username} onChange={set('username')} placeholder="შენი სახელი"/>
            </label>
            <label className="lm-auth-field">ელფოსტა
              <input required type="email" autoComplete="email" value={values.email} onChange={set('email')} placeholder="name@example.com"/>
            </label>
          </>}
          {mode!=='forgot'&&<label className="lm-auth-field">პაროლი
            <input required type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='register'?8:1} value={values.password} onChange={set('password')} placeholder={mode==='register'?'მინიმუმ 8 სიმბოლო':'შეიყვანე პაროლი'}/>
          </label>}
          {mode==='register'&&<label className="lm-auth-field">გაიმეორე პაროლი
            <input required type={showPassword?'text':'password'} autoComplete="new-password" value={values.confirm} onChange={set('confirm')} placeholder="იგივე პაროლი"/>
          </label>}
          {mode!=='forgot'&&<label style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:'#78739a',marginBottom:19,cursor:'pointer'}}>
            <input type="checkbox" checked={showPassword} onChange={e=>setShowPassword(e.target.checked)}/> პაროლის ჩვენება
          </label>}
          {error&&<div className="lm-auth-error" role="alert">{error}</div>}
          {notice&&<div className="lm-auth-error" role="status" style={{borderColor:'#9be1bf',background:'#eafff0',color:'#21815d'}}>{notice}</div>}
          <button type="submit" className="lm-auth-submit" disabled={busy}>{busy?'მუშავდება…':mode==='login'?'შესვლა →':mode==='forgot'?'აღდგენის ბმულის გაგზავნა →':'ანგარიშის შექმნა →'}</button>
          {mode==='login'&&<button type="button" className="lm-auth-secondary" onClick={()=>switchMode('forgot')}>დაგავიწყდა პაროლი?</button>}
          {mode==='forgot'&&<button type="button" className="lm-auth-secondary" onClick={()=>switchMode('login')}>← შესვლის გვერდზე დაბრუნება</button>}
        </form>
        <div className="lm-auth-note">შენი სასწავლო პროგრესი ინახება დაცულ ანგარიშში.</div>
      </div>
    </section>
  </div>
}
