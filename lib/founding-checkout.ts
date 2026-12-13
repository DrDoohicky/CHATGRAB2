import {createHash, randomUUID} from 'node:crypto';
import express from 'express';
import Stripe from 'stripe';
import {HttpsProxyAgent} from 'https-proxy-agent';

const OFFER = 'chatgrab-founding-v1';
const COOKIE = 'chatgrab_checkout';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export {verifiedTestPayment} from './founding-offer.js';
import {verifiedTestPayment} from './founding-offer.js';
import {localTestLedger} from './founding-test-ledger.js';
import {readTestAccess} from './founding-test-access.js';

// No live-mode fallback. This release exercises Stripe without granting a paid license.
export function createFoundingRouter() {
  const router = express.Router();
  const configuration = () => {
    const key = process.env.STRIPE_SECRET_KEY || '';
    const origin = process.env.FOUNDING_CHECKOUT_ORIGIN || (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : '');
    if (process.env.VERCEL_ENV === 'production' || process.env.FOUNDING_CHECKOUT_MODE !== 'test' || !key.startsWith('sk_test_')) return null;
    try {
      const url = new URL(origin);
      if (url.origin !== origin || (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === '127.0.0.1'))) return null;
    } catch { return null; }
    const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
    return {stripe: new Stripe(key, {maxNetworkRetries: 1, timeout: 15000, ...(proxy ? {httpAgent: new HttpsProxyAgent(proxy)} : {})}), origin};
  };
  router.use((_req, res, next) => {res.setHeader('Cache-Control', 'no-store'); next();});
  router.get('/status', (_req, res) => res.json({available: !!configuration(), mode: 'test', amount: 1900, currency: 'usd', livePayments: false, testEntitlementsAvailable:!!localTestLedger()}));
  router.post('/prepare',(req,res)=>{
    const config=configuration();if(!config)return res.status(503).json({error:'Test checkout is unavailable.'});
    if(req.headers.origin!==config.origin)return res.status(403).json({error:'Open the staging page.'});
    if(req.body?.acceptTest!==true)return res.status(400).json({error:'Confirm this is a test checkout.'});
    const prior=(req.headers.cookie||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
    const attempt=prior&&/^[a-f0-9-]{36}$/.test(prior)?prior:randomUUID();
    res.cookie(COOKIE,attempt,{httpOnly:true,secure:config.origin.startsWith('https:'),sameSite:'lax',path:'/api/founding',maxAge:86400000});
    return res.json({ready:true,mode:'test',membershipActivated:false});
  });
  router.post('/checkout', async (req, res) => {
    const config = configuration();
    if (!config) return res.status(503).json({error: 'Stripe test checkout is not configured. Live payments are unavailable.'});
    if (req.headers.origin !== config.origin) return res.status(403).json({error: 'Open checkout from the staging page.'});
    if (req.body?.acceptTest !== true) return res.status(400).json({error: 'Confirm this is a test checkout.'});
    const cookieHeader = req.headers.cookie || '';
    const previous = cookieHeader.split(';').map(c => c.trim()).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
    if(!previous||! /^[a-f0-9-]{36}$/.test(previous))return res.status(409).json({error:'Prepare this test checkout before retrying.'});
    const attempt=previous;
    res.cookie(COOKIE, attempt, {httpOnly:true,secure:config.origin.startsWith('https:'),sameSite:'lax',path:'/api/founding',maxAge:86400000});
    try {
      const session = await config.stripe.checkout.sessions.create({
        mode: 'payment', allowed_payment_method_types: ['card'],
        line_items: [{price_data: {currency: 'usd', unit_amount: 1900, product_data: {name: 'ChatGrab Founding Member — TEST ONLY', description: 'Staging verification only. No actual membership, reservation or license.'}}, quantity: 1}],
        metadata: {offer: OFFER, browser: digest(attempt)},
        success_url: config.origin + '/founding/test/?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: config.origin + '/founding/test/?canceled=1',
      }, {idempotencyKey: 'founding-test-' + attempt});
      if (session.livemode || !session.url?.startsWith('https://checkout.stripe.com/')) throw new Error('Unexpected checkout mode');
      res.cookie(COOKIE, attempt, {httpOnly: true, secure: config.origin.startsWith('https:'), sameSite: 'lax', path: '/api/founding', maxAge: 86400000});
      return res.json({url: session.url, mode: 'test'});
    } catch { return res.status(502).json({error: 'Stripe test checkout could not start. Retry safely; no live charge is possible.'}); }
  });
  router.get('/receipt', async (req, res) => {
    const config = configuration();
    if (!config) return res.status(503).json({error: 'Test checkout is unavailable.'});
    const id = req.query.session_id;
    const attempt = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
    if (typeof id !== 'string' || !/^cs_test_[A-Za-z0-9]+$/.test(id) || !attempt) return res.status(400).json({error: 'A test checkout from this browser is required.'});
    try {
      const session = await config.stripe.checkout.sessions.retrieve(id);
      if (session.metadata?.browser !== digest(attempt)) return res.status(403).json({error: 'This checkout belongs to a different browser.'});
      const verified=verifiedTestPayment(session);const ledger=localTestLedger();const testEntitlement=verified&&ledger?await ledger.grant(session):null;
      const providerTestAccess=await readTestAccess(config.stripe,session);
      return res.json({verified, mode:'test',paymentStatus:session.payment_status,membershipActivated:false,testEntitlement:providerTestAccess,localAuditEntitlement:testEntitlement,providerTestAccess,fulfillment:ledger?'LOCAL_TEST_FILES_ONLY':'NO_CUSTOMER_LICENSE_DELIVERY'});
    } catch { return res.status(502).json({error: 'Payment could not be verified. A redirect is not proof of payment. Retry verification.'}); }
  });
  router.get('/entitlement',async(req,res)=>{
    const config=configuration(),ledger=localTestLedger();if(!config||!ledger)return res.status(503).json({error:'Durable local test entitlement storage is not configured. No membership is activated.'});
    const id=req.query.session_id,attempt=(req.headers.cookie||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
    if(typeof id!=='string'||!/^cs_test_[A-Za-z0-9]+$/.test(id)||!attempt)return res.status(400).json({error:'An owned test checkout is required.'});
    try{const entitlement=await ledger.read(id,digest(attempt));if(!entitlement)return res.status(403).json({error:'No owned test entitlement was found.'});return res.json({entitlement,membershipActivated:false});}catch{return res.status(503).json({error:'Test entitlement could not be read safely. No access is inferred.'});}
  });
  router.get('/test-benefit',async(req,res)=>{
    const config=configuration();if(!config)return res.status(503).json({error:'Test access is unavailable.'});
    const id=req.query.session_id,attempt=(req.headers.cookie||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
    if(typeof id!=='string'||!/^cs_test_[A-Za-z0-9]+$/.test(id)||!attempt)return res.status(400).json({error:'An owned test checkout is required.'});
    try{const session=await config.stripe.checkout.sessions.retrieve(id);if(session.metadata?.browser!==digest(attempt))return res.status(403).json({error:'This test checkout belongs to a different browser.'});
      const access=await readTestAccess(config.stripe,session);if(access.status!=='test-active')return res.status(403).json({error:'Active test payment access is required.',testAccess:access});
      res.setHeader('Content-Disposition','attachment; filename="chatgrab-test-access.txt"');res.type('text/plain');return res.send('CHATGRAB STAGING TEST BENEFIT\n$19 USD test payment verified by the server.\nThis proves test-only access. It is not a founding-member license or a real membership.\n');
    }catch{return res.status(502).json({error:'Provider-backed test access could not be verified. No access is inferred.'});}
  });
  return router;
}

export async function foundingWebhook(req: express.Request, res: express.Response) {
  res.setHeader('Cache-Control', 'no-store');
  const signature = req.headers['stripe-signature'];
  const key = process.env.STRIPE_SECRET_KEY || '';
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (process.env.VERCEL_ENV==='production' || process.env.FOUNDING_CHECKOUT_MODE !== 'test' || !key.startsWith('sk_test_') || !secret) return res.status(503).json({error: 'Test webhook is not configured.'});
  if (typeof signature !== 'string' || !Buffer.isBuffer(req.body)) return res.status(400).json({error: 'Signed raw webhook required.'});
  let event:Stripe.Event;
  try { event=new Stripe(key).webhooks.constructEvent(req.body,signature,secret); }
  catch {return res.status(400).json({error:'Webhook signature could not be verified.'});}
  if(event.livemode)return res.status(400).json({error:'Live events are not accepted.'});
  try {
    const ledger=localTestLedger();
    if(ledger&&event.type==='checkout.session.completed'&&verifiedTestPayment(event.data.object as Stripe.Checkout.Session))await ledger.grant(event.data.object as Stripe.Checkout.Session);
    if(ledger&&event.type==='charge.refunded')await ledger.refund(event);
    return res.json({received:true,mode:'test',membershipActivated:false,fulfillment:ledger?'LOCAL_TEST_FILES_ONLY':'NOT_CONFIGURED'});
  }catch{return res.status(503).json({error:'Signed test event could not be persisted. Retry is safe; no membership activation is inferred.'});}
}
