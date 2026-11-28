import { allWords } from '../data/words.js'

export const nextCardFromProgress = (progMap, lang, allowedIds = null) => {
  const ws = allWords(lang).filter(w => !allowedIds || allowedIds.includes(w.id))
  const unseen = ws.filter(w => !progMap[w.id])
  if (unseen.length) return unseen[0]
  return ws.filter(w => (progMap[w.id]?.mastery || 0) < 100).sort((a, b) => {
    const pa = progMap[a.id] || { mastery: 0, ts: 0 }
    const pb = progMap[b.id] || { mastery: 0, ts: 0 }
    if (pa.mastery !== pb.mastery) return pa.mastery - pb.mastery
    return (pa.ts || 0) - (pb.ts || 0)
  })[0] || null
}

