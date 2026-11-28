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

/** Records exactly one attempt for the authenticated participant.
 * NOTE: Correctness is currently evaluated by the client; this prevents raw
 * score overwrites, but full anti-cheat needs server-side answer validation.
 */
export async function submitDuelAnswer(duelId, isCorrect) {
  const { data, error } = await supabase.rpc('duel_secure_answer', {
    p_duel_id: duelId,
    p_correct: Boolean(isCorrect),
  })
  if (error) throw error
  return data
}
