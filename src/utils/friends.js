import { supabase } from '../lib/supabase.js'

/** Friendships are stored once in public.friends; row-level policies enforce membership. */
export async function getFriends(userId) {
  const { data, error } = await supabase.from('friends')
    .select('id,user_id,friend_id,status')
    .or('user_id.eq.' + userId + ',friend_id.eq.' + userId)
    .eq('status','accepted')
  if (error) { console.error('getFriends',error); return [] }
  const ids = [...new Set((data||[]).map(row=>row.user_id===userId?row.friend_id:row.user_id).filter(Boolean))]
  if (!ids.length) return []
  const {data:profiles,error:profileError}=await supabase.from('profiles').select('*').in('id',ids)
  if(profileError){console.error('getFriends profiles',profileError);return []}
  return profiles||[]
}
export async function getPendingFriends(userId) {
  const {data,error}=await supabase.from('friends').select('id,user_id,friend_id,status').eq('friend_id',userId).eq('status','pending')
  if(error){console.error('getPendingFriends',error);return []}
  const ids=(data||[]).map(r=>r.user_id)
  if(!ids.length)return []
  const {data:profiles}=await supabase.from('profiles').select('*').in('id',ids)
  const byId=new Map((profiles||[]).map(p=>[p.id,p]))
  return (data||[]).map(r=>({...r,user:byId.get(r.user_id)||{id:r.user_id,username:'მომხმარებელი'}}))
}
export async function getFriendStatus(userId,otherId) {
  const {data,error}=await supabase.from('friends').select('id,user_id,friend_id,status')
    .or('and(user_id.eq.'+userId+',friend_id.eq.'+otherId+'),and(user_id.eq.'+otherId+',friend_id.eq.'+userId+')')
    .limit(1)
  if(error){console.error('getFriendStatus',error);return null}
  return (data||[])[0]||null
}
export async function sendFriendRequest(userId,friendId) {
  if(!userId||!friendId||userId===friendId)throw new Error('Invalid friend request')
  const existing=await getFriendStatus(userId,friendId)
  if(existing)throw new Error('Friend request already exists')
  const {data,error}=await supabase.from('friends')
    .insert({user_id:userId,friend_id:friendId,status:'pending'}).select('*').single()
  if(error)throw error
  return data
}
export async function respondFriendRequest(requestId,accept) {
  const {data,error}=await supabase.from('friends')
    .update({status:accept?'accepted':'declined'})
    .eq('id',requestId).eq('status','pending').select('*').single()
  if(error)throw error
  return data
}
export async function removeFriend(userId,friendId) {
  const {error}=await supabase.from('friends').delete()
    .or('and(user_id.eq.'+userId+',friend_id.eq.'+friendId+'),and(user_id.eq.'+friendId+',friend_id.eq.'+userId+')')
  if(error)throw error
}
