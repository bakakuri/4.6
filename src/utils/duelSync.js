// Pure duel state helpers shared by Realtime and polling (no browser side-effects).
export function deriveDuelView(record, userId) {
  if (!record || record.status === 'declined') return { phase: 'lobby', answered: 0, score: 0 }
  const challenger = record.challenger_id === userId
  const opponent = record.opponent_id === userId
  if (!challenger && !opponent) return { phase: 'lobby', answered: 0, score: 0 }
  const count = Array.isArray(record.words) ? record.words.length : 0
  const rawAnswered = Number(challenger ? record.ch_answered : record.op_answered) || 0
  const answered = Math.max(0, Math.min(count, rawAnswered))
  const score = Number(challenger ? record.ch_score : record.op_score) || 0
  const phase = record.status === 'done' ? 'done'
    : record.status === 'pending' ? (challenger ? 'sent' : 'incoming')
    : record.status === 'active' ? (answered >= count ? 'waiting' : 'active')
    : 'lobby'
  return { phase, answered, score }
}

export function shouldApplyDuelUpdate(current, next, userId) {
  if (!next || (next.challenger_id !== userId && next.opponent_id !== userId)) return false
  if (!current) return next.status === 'pending' || next.status === 'active'
  if (next.id !== current.id) return false
  const before = Date.parse(current.updated_at)
  const after = Date.parse(next.updated_at)
  return !(Number.isFinite(before) && Number.isFinite(after) && after < before)
}
