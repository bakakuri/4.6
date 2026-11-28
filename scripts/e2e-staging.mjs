#!/usr/bin/env node
// Opt-in, live two-account E2E test. Requires a separate seeded staging project.
// NEVER run against production; this deliberately creates one staging duel.
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import { allWords } from '../src/data/words.js'

const prodRef = 'bxnuxahaowecewtmstju'
const required = [
  'LM36_STAGING_URL', 'LM36_STAGING_PUBLISHABLE_KEY',
  'LM36_QA_A_EMAIL', 'LM36_QA_A_PASSWORD',
  'LM36_QA_B_EMAIL', 'LM36_QA_B_PASSWORD',
]
const missing = required.filter(name => !process.env[name])
if (missing.length || process.env.LM36_CONFIRM_STAGING !== 'YES') {
  console.error('E2E staging not started: provide protected QA env vars and LM36_CONFIRM_STAGING=YES.')
  process.exit(2)
}
let url
try { url = new URL(process.env.LM36_STAGING_URL) }
catch { console.error('Invalid staging Supabase URL'); process.exit(2) }
if (url.protocol !== 'https:' || !url.hostname.endsWith('.supabase.co') ||
    url.hostname === prodRef + '.supabase.co' ||
    url.hostname.includes('localhost') ||
    process.env.LM36_QA_A_EMAIL === process.env.LM36_QA_B_EMAIL') {
  console.error('Refusing to run: a separate hosted Supabase staging project and distinct QA accounts are required.')
  process.exit(2)
}
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
const make = () => createClient(url.origin, process.env.LM36_STAGING_PUBLISHABLE_KEY, options)
const a = make(), b = make()
const deadline = (promise, ms, label) => Promise.race([
  promise, new Promise((_, reject) => setTimeout(() => reject(new Error(label + ' timed out')), ms)),
])
let ch
const waitForSubscribed = channel => deadline(new Promise((resolve, reject) => {
  channel.subscribe(status => {
    if (status === 'SUBSCRIBED') resolve()
    if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') reject(new Error('Realtime status ' + status))
  })
}), 15000, 'subscription')
const assertRpc = async result => {
  if (result.error) throw new Error('Server RPC failed: ' + result.error.code)
  return result.data
}
try {
  const [authA, authB] = await Promise.all([
    a.auth.signInWithPassword({email:process.env.LM36_QA_A_EMAIL,password:process.env.LM36_QA_A_PASSWORD}),
    b.auth.signInWithPassword({email:process.env.LM36_QA_B_EMAIL,password:process.env.LM36_QA_B_PASSWORD}),
  ])
  assert.ifError(authA.error)
  assert.ifError(authB.error)
  const idA = authA.data.user.id, idB = authB.data.user.id
  assert.notEqual(idA,idB)
  const [getA,getB] = await Promise.all([a.auth.getUser(),b.auth.getUser()])
  assert.equal(getA.data.user?.id,idA)
  assert.equal(getB.data.user?.id,idB)
  console.log('PASS real Supabase Auth: two independently signed-in QA accounts')

  // The two staging QA accounts must start without a pending/active duel.
  for (const [client,id] of [[a,idA],[b,idB]]) {
    const {data,error} = await client.from('duels').select('id')
      .or('challenger_id.eq.'+id+',opponent_id.eq.'+id)
      .in('status',['pending','active']).limit(1)
    if (error) throw error
    assert.equal(data.length,0,'QA accounts already have an unfinished duel')
  }

  let deliver
  const delivery = deadline(new Promise(resolve => {deliver=resolve}),15000,'Realtime INSERT delivery')
  ch=b.channel('lm36-staging-duel-qa-'+Date.now())
    .on('postgres_changes',{
      event:'INSERT',schema:'public',table:'duels',filter:'opponent_id=eq.'+idB
    },payload=>deliver(payload.new))
  await waitForSubscribed(ch)

  const first = new Map()
  for (const word of allWords('german')) if (!first.has(word.id)) first.set(word.id,word.t)
  const words = [...first.keys()].slice(0,10)
  assert.equal(words.length,10)
  const {data:created,error:insertError} = await a.from('duels').insert({
    challenger_id:idA,opponent_id:idB,challenger_name:'LinguaQA A',
    opponent_name:'LinguaQA B',lang:'german',words,
  }).select('*').single()
  if (insertError) throw insertError
  assert.equal(created.status,'pending')
  const realtimeInsert = await delivery
  assert.equal(realtimeInsert.id,created.id)
  console.log('PASS live Realtime INSERT: opponent received invitation')

  const active = await assertRpc(await b.rpc('duel_secure_respond',{
    p_duel_id:created.id,p_accept:true
  }))
  assert.equal(active.status,'active')
  const bad = await assertRpc(await a.rpc('duel_answer_checked',{
    p_duel_id:created.id,p_index:0,p_answer:'intentionally-invalid-answer'
  }))
  assert.equal(bad.ch_answered,1)
  assert.equal(bad.ch_score,0)
  for (let i=1;i<words.length;i++) await assertRpc(await a.rpc('duel_answer_checked',{
    p_duel_id:created.id,p_index:i,p_answer:first.get(words[i])
  }))
  let final
  for (let i=0;i<words.length;i++) final=await assertRpc(await b.rpc('duel_answer_checked',{
    p_duel_id:created.id,p_index:i,p_answer:first.get(words[i])
  }))
  assert.equal(final.status,'done')
  assert.equal(final.ch_score,9)
  assert.equal(final.op_score,10)
  assert.equal(final.winner_id,idB)
  const [readA,readB]=await Promise.all([
    a.from('duels').select('*').eq('id',created.id).single(),
    b.from('duels').select('*').eq('id',created.id).single(),
  ])
  assert.ifError(readA.error)
  assert.ifError(readB.error)
  assert.equal(readA.data.status,'done')
  assert.equal(readB.data.winner_id,idB)
  console.log('PASS end-to-end: two authenticated accounts, server grading, final score 9:10, matching readback')
  console.log('STAGING ONLY: completed QA duel remains in the staging database for later review.')
} catch (e) {
  console.error('FAIL staging E2E: '+(e?.message||String(e)))
  process.exitCode=1
} finally {
  if(ch) await b.removeChannel(ch)
  await Promise.allSettled([a.auth.signOut(),b.auth.signOut()])
}
