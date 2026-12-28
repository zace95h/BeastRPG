const SB_URL='https://wzlhqlwqmoopzeaiheaf.supabase.co';
const SB_KEY='sb_publishable_bFYOHlsxbU-Nq5GkZCedzA_HOjL5-Qb';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 const token=(req.headers.authorization||'').replace('Bearer ','');
 if(!token)return res.status(401).json({error:'Log in first.'});
 const ur=await fetch(SB_URL+'/auth/v1/user',{headers:{apikey:SB_KEY,Authorization:'Bearer '+token}});
 if(!ur.ok)return res.status(401).json({error:'Login expired.'});
 const user=await ur.json();
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!serviceKey)return res.status(200).json({purchases:[]});
 const headers={apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'};
 const r=await fetch(SB_URL+'/rest/v1/stripe_purchases?user_id=eq.'+user.id+'&claimed=eq.false&select=session_id,offer_id',{headers});
 if(!r.ok)return res.status(200).json({purchases:[]});
 const rows=await r.json().catch(()=>[]);
 const purchases=[];
 for(const row of rows){
  const u=await fetch(SB_URL+'/rest/v1/stripe_purchases?session_id=eq.'+encodeURIComponent(row.session_id)+'&claimed=eq.false',{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({claimed:true})});
  const updated=await u.json().catch(()=>[]);
  if(Array.isArray(updated)&&updated.length)purchases.push({sessionId:row.session_id,offerId:row.offer_id});
 }
 return res.status(200).json({purchases});
}
