import type Stripe from 'stripe';
import {verifiedTestPayment} from './founding-offer.js';
export function testAccessFromRecords(session:Stripe.Checkout.Session,charge:Stripe.Charge|null){
 const base={testOnly:true,membershipActivated:false,basis:'SERVER_READ_STRIPE_TEST_RECORDS'};
 if(!verifiedTestPayment(session))return {...base,status:'not-paid'};
 if(!charge||charge.livemode!==false||charge.currency!=='usd'||charge.amount!==1900||charge.paid!==true)return {...base,status:'test-hold'};
 if(charge.refunded||charge.amount_refunded>=1900)return {...base,status:'test-revoked'};
 if(charge.amount_refunded>0)return {...base,status:'test-refund-review'};
 return {...base,status:'test-active'};
}
export async function readTestAccess(stripe:Stripe,session:Stripe.Checkout.Session){
 if(!verifiedTestPayment(session))return testAccessFromRecords(session,null);
 const id=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
 if(!id)return testAccessFromRecords(session,null);
 const pi=await stripe.paymentIntents.retrieve(id);if(pi.livemode)return testAccessFromRecords(session,null);
 const chargeId=typeof pi.latest_charge==='string'?pi.latest_charge:pi.latest_charge?.id;
 if(!chargeId)return testAccessFromRecords(session,null);
 const charge=await stripe.charges.retrieve(chargeId);
 const linked=typeof charge.payment_intent==='string'?charge.payment_intent:charge.payment_intent?.id;
 return testAccessFromRecords(session,linked===id?charge:null);
}
