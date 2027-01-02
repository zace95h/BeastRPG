import crypto from 'crypto';

export const config = { api: { bodyParser: false } };

const SB_URL='https://wzlhqlwqmoopzeaiheaf.supabase.co';

async function rawBody(req){const chunks=[];for await(const c of req)chunks.push(c);return Buffer.concat(chunks);}

export default async function handler(req,res){

 if(req.method!=='POST')return res.status(405).json({error:'POST only'});

 const secret=process.env.STRIPE_WEBHOOK_SECRET;

 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;

 if(!secret||!serviceKey)return res.status(500).json({error:'Webhook env vars not set.'});

 const body=await rawBody(req);

 const sig=String(req.headers['stripe-signature']||'');

 const parts=Object.fromEntries(sig.split(',').map(x=>x.split('=')));

 const expected=crypto.createHmac('sha256',secret).update(parts.t+'.'+body.toString('utf8')).digest('hex');

 const ok=parts.v1&&parts.v1.length===expected.length&&crypto.timingSafeEqual(Buffer.from(parts.v1),Buffer.from(expected));

 if(!ok||Math.abs(Date.now()/1000-Number(parts.t))>300)return res.status(400).json({error:'Bad signature.'});

 let event; try{event=JSON.parse(body.toString('utf8'));}catch{return res.status(400).json({error:'Bad JSON.'});}

 if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){

  const s=event.data.object;

  if(s.payment_status==='paid'&&s.metadata?.user_id&&s.metadata?.offer_id){

   const r=await fetch(SB_URL+'/rest/v1/stripe_purchases',{method:'POST',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates'},body:JSON.stringify({session_id:s.id,user_id:s.metadata.user_id,offer_id:s.metadata.offer_id})});

   if(!r.ok)return res.status(502).json({error:'Could not record purchase.'});
   const cr=await fetch(SB_URL+'/rest/v1/rpc/credit_stripe_purchase',{method:'POST',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify({p_user_id:s.metadata.user_id,p_session_id:s.id,p_offer_id:s.metadata.offer_id})});
   if(!cr.ok)return res.status(502).json({error:'Could not credit wallet.'});

  }

 }

 /* Refund before claim: mark claimed so the purchase can never grant.
    (A refund after granting cannot claw back a client save.) */
 if(event.type==='charge.refunded'){
  const pi=event.data.object?.payment_intent;
  const stripeKey=process.env.STRIPE_SECRET_KEY;
  if(pi&&stripeKey){
   const sr=await fetch('https://api.stripe.com/v1/checkout/sessions?payment_intent='+encodeURIComponent(pi),{headers:{Authorization:'Bearer '+stripeKey}});
   const sd=await sr.json().catch(()=>({}));
   const sid=sd?.data?.[0]?.id;
   if(sid){
    await fetch(SB_URL+'/rest/v1/rpc/refund_stripe_purchase',{method:'POST',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify({p_session_id:sid})});
    await fetch(SB_URL+'/rest/v1/stripe_purchases?session_id=eq.'+encodeURIComponent(sid),{method:'PATCH',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify({claimed:true})});
   }
  }
 }
 return res.status(200).json({received:true});

}

