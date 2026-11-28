import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

const script = new URL('../scripts/e2e-staging.mjs', import.meta.url)
function run(values = {}) {
  const env = { PATH: process.env.PATH, ...values }
  return spawnSync(process.execPath, [script.pathname], {
    env, encoding:'utf8', timeout:6000, cwd:process.cwd()
  })
}

test('live QA harness refuses to start without explicitly configured staging secrets', () => {
  const r = run()
  assert.equal(r.status, 2)
  assert.match(r.stderr, /E2E staging not started/)
})

test('live QA harness rejects production Supabase even when QA inputs exist', () => {
  const r = run({
    LM36_CONFIRM_STAGING:'YES',
    LM36_STAGING_URL:'https://bxnuxahaowecewtmstju.supabase.co',
    LM36_STAGING_PUBLISHABLE_KEY:'sb_publishable_fake',
    LM36_QA_A_EMAIL:'qa-a@example.invalid',LM36_QA_A_PASSWORD:'demo-a',
    LM36_QA_B_EMAIL:'qa-b@example.invalid',LM36_QA_B_PASSWORD:'demo-b'
  })
  assert.equal(r.status,2)
  assert.match(r.stderr,/Refusing to run/)
})

test('live QA harness rejects same user credentials for both participants', () => {
  const r = run({
    LM36_CONFIRM_STAGING:'YES',
    LM36_STAGING_URL:'https://staging-only-qa.supabase.co',
    LM36_STAGING_PUBLISHABLE_KEY:'sb_publishable_fake',
    LM36_QA_A_EMAIL:'same@example.invalid',LM36_QA_A_PASSWORD:'demo-a',
    LM36_QA_B_EMAIL:'same@example.invalid',LM36_QA_B_PASSWORD:'demo-b'
  })
  assert.equal(r.status,2)
  assert.match(r.stderr,/Refusing to run/)
})
