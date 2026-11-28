import test from 'node:test'
import assert from 'node:assert/strict'
import { deriveDuelView, shouldApplyDuelUpdate } from '../src/utils/duelSync.js'

const challenger = '00000000-0000-4000-8000-000000000001'
const opponent = '00000000-0000-4000-8000-000000000002'
const stranger = '00000000-0000-4000-8000-000000000003'
const mk = changes => ({
  id: '00000000-0000-4000-8000-000000000777',
  challenger_id: challenger,
  opponent_id: opponent,
  words: Array.from({ length: 10 }, (_, i) => 'de' + (i + 1)),
  ch_answered: 0, op_answered: 0, ch_score: 0, op_score: 0,
  updated_at: '2026-11-28T10:00:00Z',
  status: 'pending', ...changes,
})

test('pending invite is outgoing for challenger and incoming for opponent', () => {
  assert.equal(deriveDuelView(mk(), challenger).phase, 'sent')
  assert.equal(deriveDuelView(mk(), opponent).phase, 'incoming')
  assert.equal(deriveDuelView(mk(), stranger).phase, 'lobby')
})

test('individual answered counts do not confuse challenger and opponent', () => {
  const d = mk({ status: 'active', ch_answered: 4, op_answered: 7, ch_score: 3, op_score: 5 })
  assert.deepEqual(deriveDuelView(d, challenger), { phase: 'active', answered: 4, score: 3 })
  assert.deepEqual(deriveDuelView(d, opponent), { phase: 'active', answered: 7, score: 5 })
})

test('completed participant waits until the other side finishes', () => {
  const d = mk({ status: 'active', ch_answered: 10, op_answered: 9, ch_score: 6, op_score: 7 })
  assert.equal(deriveDuelView(d, challenger).phase, 'waiting')
  assert.equal(deriveDuelView(d, opponent).phase, 'active')
  assert.equal(deriveDuelView({ ...d, status: 'done' }, challenger).phase, 'done')
})

test('out-of-range answered count does not corrupt UI progress', () => {
  assert.equal(deriveDuelView(mk({ status: 'active', ch_answered: 99 }), challenger).answered, 10)
  assert.equal(deriveDuelView(mk({ status: 'active', ch_answered: -5 }), challenger).answered, 0)
  assert.equal(deriveDuelView(null, challenger).phase, 'lobby')
})

test('only participant updates for the current duel are accepted', () => {
  const cur = mk({ status: 'active' })
  assert.equal(shouldApplyDuelUpdate(null, mk(), opponent), true)
  assert.equal(shouldApplyDuelUpdate(null, mk({ status: 'done' }), opponent), false)
  assert.equal(shouldApplyDuelUpdate(cur, mk({ id: 'another' }), challenger), false)
  assert.equal(shouldApplyDuelUpdate(cur, mk(), stranger), false)
  assert.equal(shouldApplyDuelUpdate(cur, mk({ status: 'active' }), challenger), true)
})

test('older websocket events cannot overwrite freshly fetched state', () => {
  const cur = mk({ status: 'done', updated_at: '2026-11-28T10:02:00Z' })
  const older = mk({ status: 'active', updated_at: '2026-11-28T10:01:00Z' })
  assert.equal(shouldApplyDuelUpdate(cur, older, challenger), false)
  assert.equal(shouldApplyDuelUpdate(cur, mk({ status: 'done', updated_at: '2026-11-28T10:03:00Z' }), challenger), true)
})
