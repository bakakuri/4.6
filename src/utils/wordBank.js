import { allWords } from '../data/words.js'

// Date-based lightweight spaced review, compatible with existing mastery/updated_at rows.
// No new database columns or client persistence are required.
export const reviewIntervalMs = mastery => {
  const m = Number(mastery) || 0
  return (m >= 100 ? 7 : m >= 70 ? 3 : m >= 40 ? 1 : 0.25) * 86400000
}

export const nextCardFromProgress = (progMap, lang, allowedIds = null, now = Date.now()) => {
  const allowed = allowedIds ? new Set(allowedIds) : null
  const unique = new Set()
  const ws = allWords(lang).filter(w => {
    if (unique.has(w.id) || (allowed && !allowed.has(w.id))) return false
    unique.add(w.id)
    return true
  })
  const due = ws.filter(w => {
    const p = progMap[w.id]
    return p?.ts > 0 && now - Number(p.ts) >= reviewIntervalMs(p.mastery)
  }).sort((a,b) => (progMap[a.id]?.ts || 0) - (progMap[b.id]?.ts || 0))
  if (due.length) return due[0]
  const unseen = ws.find(w => !progMap[w.id])
  if (unseen) return unseen
  return ws.filter(w => (Number(progMap[w.id]?.mastery) || 0) < 100)
    .sort((a,b) => {
      const pa=progMap[a.id] || {mastery:0,ts:0}
      const pb=progMap[b.id] || {mastery:0,ts:0}
      return (Number(pa.mastery)-Number(pb.mastery)) || ((pa.ts||0)-(pb.ts||0))
    })[0] || null
}
