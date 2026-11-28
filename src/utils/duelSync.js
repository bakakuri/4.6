// Pure, monotonic state reconciliation for Realtime, polling and browser recovery.
const terminal = new Set(['done', 'declined'])
const stage = { pending: 0, active: 1, done: 2, declined: 2 }
const safeNumber = x => Number.isFinite(Number(x)) ? Number(x) : 0

export function deriveDuelView(record, userId) {
  if (!record || record.status === 'declined') return { phase: 'lobby', answered: 0, score: 0 }
  const challenger = record.challenger_id === userId
  const opponent = record.opponent_id === userId
  if (!challenger && !opponent) return { phase: 'lobby', answered: 0, score: 0 }
  const count = Array.isArray(record.words) ? record.words.length : 0
  const rawAnswered = safeNumber(challenger ? record.ch_answered : record.op_answered)
  const answered = Math.max(0, Math.min(count, rawAnswered))
  const score = Math.max(0, safeNumber(challenger ? record.ch_score : record.op_score))
  const phase = record.status === 'done' ? 'done'
    : record.status === 'pending' ? (challenger ? 'sent' : 'incoming')
    : record.status === 'active' ? (answered >= count ? 'waiting' : 'active')
    : 'lobby'
  return { phase, answered, score }
}

export function shouldApplyDuelUpdate(current, next, userId) {
  if (!next || (next.challenger_id !== userId && next.opponent_id !== userId)) return false
  if (!Object.hasOwn(stage, next.status)) return false
  // Without an active local duel, only a new pending/active invitation is relevant.
  if (!current) return next.status === 'pending' || next.status === 'active'
  if (next.id !== current.id) return false

  // A finished or declined duel must never be resurrected by an old HTTP response.
  if (terminal.has(current.status) && next.status !== current.status) return false
  if (stage[next.status] < stage[current.status]) return false

  const previousDate = Date.parse(current.updated_at)
  const nextDate = Date.parse(next.updated_at)
  if (Number.isFinite(previousDate) && Number.isFinite(nextDate) && nextDate < previousDate) return false

  // Timestamps can tie at database precision, or be absent in mocks. Do not
  // regress completed questions or recorded scores even in that situation.
  for (const key of ['ch_answered', 'op_answered', 'ch_score', 'op_score']) {
    if (safeNumber(next[key]) < safeNumber(current[key])) return false
  }
  return true
}
