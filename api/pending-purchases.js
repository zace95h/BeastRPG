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
 /* Confirm step: client granted + saved first, only now mark claimed.
    Upsert so a verify-checkout grant (webhook row may lag) is recorded. */
 if(req.body?.action==='confirm'){
  const items=Array.isArray(req.body.items)?req.body.items.slice(0,20):[];
  for(const it of items){
   const sid=String(it?.sessionId||'');
   if(!/^cs_[A-Za-z0-9_]+$/.test(sid))continue;
   await fetch(SB_URL+'/rest/v1/stripe_purchases?on_conflict=session_id',{method:'POST',headers:{...headers,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({session_id:sid,user_id:user.id,offer_id:String(it.offerId||'unknown'),claimed:true})});
  }
  return res.status(200).json({confirmed:true});
 }
 /* List step: return unclaimed WITHOUT marking, so a crash before the
    grant/save cannot lose a paid purchase. */
 const r=await fetch(SB_URL+'/rest/v1/stripe_purchases?user_id=eq.'+user.id+'&claimed=eq.false&select=session_id,offer_id',{headers});
 if(!r.ok)return res.status(200).json({purchases:[]});
 const rows=await r.json().catch(()=>[]);
 return res.status(200).json({purchases:(rows||[]).map(row=>({sessionId:row.session_id,offerId:row.offer_id}))});
}
