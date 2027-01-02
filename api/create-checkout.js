const OFFERS={gems80:['80 Beast Gems',99],gems450:['450 Beast Gems',499],gems1200:['1,200 Beast Gems',999],gems2800:['2,800 Beast Gems',1999],gems7500:['7,500 Beast Gems',4999],starterPack:['Starter Pack',299],monthlyPass:['Monthly Beast Pass',499],limitedBundle:['Starfall Bundle',799]};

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

 const offer=OFFERS[req.body?.offerId];

 if(!offer)return res.status(400).json({error:'Unknown offer.'});

 /* Starter Pack is one-time per account (server check when table exists). */
 if(req.body.offerId==='starterPack'&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  const sk=process.env.SUPABASE_SERVICE_ROLE_KEY;
  const cr=await fetch(SB_URL+'/rest/v1/stripe_purchases?user_id=eq.'+user.id+'&offer_id=eq.starterPack&select=session_id',{headers:{apikey:sk,Authorization:'Bearer '+sk}});
  const rows=await cr.json().catch(()=>[]);
  if(Array.isArray(rows)&&rows.length)return res.status(409).json({error:'Starter Pack already purchased on this account.'});
 }

 const origin='https://'+req.headers.host;

 const body=new URLSearchParams({mode:'payment','allowed_payment_method_types[0]':'card','wallet_options[link][display]':'never',success_url:origin+'/?stripe=success&session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/?stripe=cancelled','line_items[0][quantity]':'1','line_items[0][price_data][currency]':'gbp','line_items[0][price_data][unit_amount]':String(offer[1]),'line_items[0][price_data][product_data][name]':offer[0],'metadata[user_id]':user.id,'metadata[offer_id]':req.body.offerId,'payment_intent_data[metadata][user_id]':user.id,'payment_intent_data[metadata][offer_id]':req.body.offerId});

 if(user.email)body.set('customer_email',user.email);

 const r=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded'},body});

 const data=await r.json().catch(()=>({}));

 if(!r.ok)return res.status(502).json({error:data?.error?.message||'Stripe rejected the checkout.'});

 return res.status(200).json({url:data.url});

}

