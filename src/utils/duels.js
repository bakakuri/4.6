import { supabase } from '../lib/supabase.js'

export async function getActiveDuel(userId) {
  const { data, error } = await supabase.from('duels').select('*')
    .or('challenger_id.eq.' + userId + ',opponent_id.eq.' + userId)
    .in('status', ['pending', 'active'])
    .order('created_at', { ascending: false })
    .limit(1)
  if (error) throw error
  return data?.[0] || null
}

export async function getDuelById(duelId) {
  const { data, error } = await supabase.from('duels').select('*')
    .eq('id', duelId).maybeSingle()
  if (error) throw error
  return data
}

/** Last finished match is read-only and owned by either current participant. */
export async function getRecentCompletedDuel(userId) {
  const { data, error } = await supabase.from('duels').select('*')
    .or('challenger_id.eq.' + userId + ',opponent_id.eq.' + userId)
    .eq('status', 'done')
    .order('updated_at', { ascending: false })
    .limit(1)
  if (error) throw error
  return data?.[0] ?? null
}

export async function createDuel(challengerId, opponentId, challengerName, opponentName, lang, words) {
  if (!challengerId || !opponentId || challengerId === opponentId) throw new Error('მოთამაშეები არასწორად არის მითითებული.')
  if (!Array.isArray(words) || words.length !== 10 || new Set(words).size !== words.length) {
    throw new Error('დუელს ზუსტად 10 განსხვავებული სიტყვა სჭირდება.')
  }
  const { data, error } = await supabase.from('duels').insert({
    challenger_id: challengerId,
    opponent_id: opponentId,
    challenger_name: challengerName,
    opponent_name: opponentName,
    lang, words,
  }).select('*').single()
  if (error) throw error
  return data
}

/** The server validates that only the challenged player may accept/decline. */
export async function respondDuel(duelId, accept) {
  const { data, error } = await supabase.rpc('duel_secure_respond', {
    p_duel_id: duelId,
    p_accept: Boolean(accept),
  })
  if (error) throw error
  return data
}

/** Server grades one answer for the authenticated participant and exact question index.
 * No client-provided score or correctness flag is accepted.
 */
export async function submitDuelAnswer(duelId, questionIndex, answer) {
  if (!Number.isInteger(questionIndex) || questionIndex < 0 || typeof answer !== 'string' || !answer.trim()) {
    throw new Error('არასწორი დუელის პასუხი.')
  }
  const { data, error } = await supabase.rpc('duel_answer_checked', {
    p_duel_id: duelId,
    p_index: questionIndex,
    p_answer: answer,
  })
  if (error) throw error
  return data
}
