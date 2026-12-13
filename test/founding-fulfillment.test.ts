import test from 'node:test';import assert from 'node:assert/strict';import express from 'express';import Stripe from 'stripe';
import {mkdtemp,rm} from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import {createHash} from 'node:crypto';
import {createFoundingRouter,foundingWebhook} from '../lib/founding-checkout.js';
test('signed synthetic payment webhook -> durable local test access -> restart -> refund replay; other browsers denied',async()=>{
 const env={...process.env},dir=await mkdtemp(path.join(os.tmpdir(),'founding-route-'));let server:any;
 try{
  process.env.STRIPE_SECRET_KEY='sk_test_synthetic_noncredential';process.env.STRIPE_WEBHOOK_SECRET='whsec_synthetic_noncredential';process.env.FOUNDING_CHECKOUT_MODE='test';process.env.FOUNDING_TEST_LEDGER_DIR=dir;delete process.env.VERCEL;delete process.env.VERCEL_ENV;
  const app=express();app.post('/api/founding/webhook',express.raw({type:'application/json'}),foundingWebhook);app.use(express.json());app.use('/api/founding',createFoundingRouter());
  const start=async()=>{server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port;process.env.FOUNDING_CHECKOUT_ORIGIN=origin;return origin;};
  let origin=await start();const stripe=new Stripe(process.env.STRIPE_SECRET_KEY),cookie='11111111-1111-4111-8111-111111111111';
  const event={id:'evt_completed',created:1700000000,type:'checkout.session.completed',livemode:false,data:{object:{id:'cs_test_owned',created:1700000000,livemode:false,mode:'payment',status:'complete',payment_status:'paid',currency:'usd',amount_total:1900,payment_intent:'pi_owned',metadata:{offer:'chatgrab-founding-v1',browser:createHash('sha256').update(cookie).digest('hex')}}}};
  const deliver=async(e:any)=>{const body=JSON.stringify(e),signature=stripe.webhooks.generateTestHeaderString({payload:body,secret:process.env.STRIPE_WEBHOOK_SECRET!});return fetch(origin+'/api/founding/webhook',{method:'POST',headers:{'Content-Type':'application/json','stripe-signature':signature},body});};
  for(let i=0;i<2;i++){const r=await deliver(event);assert.equal(r.status,200);assert.equal((await r.json()).membershipActivated,false);}
  const owned=()=>fetch(origin+'/api/founding/entitlement?session_id=cs_test_owned',{headers:{Cookie:'chatgrab_checkout='+cookie}});
  assert.equal((await(await owned()).json()).entitlement.status,'test-active');assert.equal((await fetch(origin+'/api/founding/entitlement?session_id=cs_test_owned',{headers:{Cookie:'chatgrab_checkout=another-browser'}})).status,403);
  await new Promise<void>(r=>server.close(r));origin=await start();assert.equal((await(await owned()).json()).entitlement.status,'test-active');
  const refund={id:'evt_refund',created:1700000010,type:'charge.refunded',livemode:false,data:{object:{livemode:false,currency:'usd',payment_intent:'pi_owned',amount_refunded:1900}}};for(let i=0;i<2;i++)assert.equal((await deliver(refund)).status,200);
  assert.equal((await(await owned()).json()).entitlement.status,'test-revoked');assert.equal((await fetch(origin+'/api/founding/entitlement?session_id=cs_test_forged')).status,400);
  process.env.VERCEL_ENV='production';assert.equal((await deliver(event)).status,503);assert.equal((await fetch(origin+'/api/founding/entitlement?session_id=cs_test_owned')).status,503);
 }finally{if(server)await new Promise<void>(r=>server.close(r));for(const k of ['STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','FOUNDING_CHECKOUT_MODE','FOUNDING_TEST_LEDGER_DIR','FOUNDING_CHECKOUT_ORIGIN','VERCEL','VERCEL_ENV']){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k];}await rm(dir,{recursive:true,force:true});}
});
