import type Stripe from 'stripe';
export const FOUNDING_OFFER='chatgrab-founding-v1';
export function verifiedTestPayment(session:Stripe.Checkout.Session){return session.livemode===false&&session.mode==='payment'&&session.status==='complete'&&session.payment_status==='paid'&&session.currency==='usd'&&session.amount_total===1900&&session.metadata?.offer===FOUNDING_OFFER;}
