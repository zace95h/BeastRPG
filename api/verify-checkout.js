const SB_URL='https://wzlhqlwqmoopzeaiheaf.supabase.co';
const SB_KEY='sb_publishable_bFYOHlsxbU-Nq5GkZCedzA_HOjL5-Qb';
async function requireUser(req,res){
 const token=(req.headers.authorization||'').replace('Bearer ','');
 if(!token){res.status(401).json({error:'Log in first.'});return null;}
 const r=await fetch(SB_URL+'/auth/v1/user',{headers:{apikey:SB_KEY,Authorization:'Bearer '+token}});
 if(!r.ok){res.status(401).json({error:'Login expired — log in again.'});return null;}
 return r.json();
}
function stripeKey(res){const k=process.env.STRIPE_SECRET_KEY;if(!k){res.status(500).json({error:'STRIPE_SECRET_KEY is not set in Vercel yet.'});return null;}return k;}

export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 const user=await requireUser(req,res); if(!user)return;
 const key=stripeKey(res); if(!key)return;
 const sid=String(req.body?.sessionId||'');
 if(!/^cs_[A-Za-z0-9_]+$/.test(sid))return res.status(400).json({error:'Bad session id.'});
 const r=await fetch('https://api.stripe.com/v1/checkout/sessions/'+sid,{headers:{Authorization:'Bearer '+key}});
 const data=await r.json().catch(()=>({}));
 if(!r.ok)return res.status(502).json({error:data?.error?.message||'Stripe lookup failed.'});
 if(data.metadata?.user_id!==user.id)return res.status(403).json({error:'This payment belongs to another account.'});
 return res.status(200).json({paid:data.payment_status==='paid',offerId:data.metadata?.offer_id});
}
