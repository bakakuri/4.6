import { supabase } from '../lib/supabase.js'

export async function getCustomWords(userId,lang) {
  const {data,error}=await supabase.from('custom_words')
    .select('*').eq('user_id',userId).eq('lang',lang)
    .order('created_at',{ascending:false})
  if(error){console.error('getCustomWords',error);return []}
  return data||[]
}
export async function addCustomWord(userId,lang,word,translation,phonetic='',example='') {
  if(!word?.trim()||!translation?.trim())throw new Error('Word and translation required')
  const {data,error}=await supabase.from('custom_words').insert({
    user_id:userId,lang,word:word.trim(),translation:translation.trim(),phonetic:phonetic.trim(),example:example.trim()
  }).select('*').single()
  if(error)throw error
  return data
}
export async function deleteCustomWord(id) {
  const {error}=await supabase.from('custom_words').delete().eq('id',id)
  if(error)throw error
}
