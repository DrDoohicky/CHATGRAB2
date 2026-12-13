import {mkdir,readFile,readdir,writeFile,link,unlink} from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import type Stripe from 'stripe';
import {verifiedTestPayment,FOUNDING_OFFER} from './founding-offer.js';
type Grant={schema:'chatgrab-test-entitlement/1';kind:'grant';id:string;sessionId:string;browserHash:string;paymentIntent:string|null;offer:string;at:string;testOnly:true};
type Refund={schema:'chatgrab-test-entitlement/1';kind:'refund';id:string;paymentIntent:string;amount:number;at:string;testOnly:true};
type Record=Grant|Refund;
const hash=(x:string)=>createHash('sha256').update(x).digest('hex');
// This adapter is deliberately local-only. Vercel's temporary filesystem is not durable fulfillment.
export function localTestLedger(){const dir=process.env.FOUNDING_TEST_LEDGER_DIR;if(!dir||process.env.VERCEL||process.env.VERCEL_ENV==='production'||process.env.FOUNDING_CHECKOUT_MODE!=='test')return null;return new FoundingTestLedger(dir);}
export class FoundingTestLedger{
 constructor(private directory:string){}
 private async append(record:Record){
  await mkdir(this.directory,{recursive:true,mode:0o700});const target=path.join(this.directory,hash(record.id)+'.json');
  const temp=path.join(this.directory,'.'+randomUUID()+'.tmp');const text=JSON.stringify(record);
  await writeFile(temp,text,{mode:0o600,flag:'wx'});
  try{await link(temp,target);}catch(e:any){if(e.code!=='EEXIST')throw e;const old=JSON.parse(await readFile(target,'utf8'));if(JSON.stringify(old)!==text)throw Error('A ledger identity already contains different data. Original retained.');}
  finally{await unlink(temp).catch(()=>{});}
 }
 private async records():Promise<Record[]>{
  let files:string[];try{files=(await readdir(this.directory)).filter(f=>/^[a-f0-9]{64}\.json$/.test(f));}catch(e:any){if(e.code==='ENOENT')return [];throw e;}
  if(files.length>5000)throw Error('Local test ledger requires review before more records are read.');
  return Promise.all(files.map(async file=>{const raw=await readFile(path.join(this.directory,file),'utf8');const r=JSON.parse(raw);if(r?.schema!=='chatgrab-test-entitlement/1'||r.testOnly!==true||!['grant','refund'].includes(r.kind)||typeof r.id!=='string'||hash(r.id)+'.json'!==file)throw Error('Test ledger is corrupt; original preserved.');
if(r.kind==='grant'&&(!/^cs_test_[A-Za-z0-9]+$/.test(r.sessionId||'')||r.id!=='grant:'+r.sessionId||! /^[a-f0-9]{64}$/.test(r.browserHash||'')||r.offer!==FOUNDING_OFFER||!(r.paymentIntent===null||/^pi_[A-Za-z0-9]+$/.test(r.paymentIntent))))throw Error('Test grant is corrupt; original preserved.');
if(r.kind==='refund'&&(!/^refund:evt_[A-Za-z0-9]+$/.test(r.id)||!/^pi_[A-Za-z0-9]+$/.test(r.paymentIntent||'')||!Number.isInteger(r.amount)||r.amount<0))throw Error('Test refund is corrupt; original preserved.');return r;}));
 }
 async grant(session:Stripe.Checkout.Session){
  if(!verifiedTestPayment(session)||!/^cs_test_[A-Za-z0-9]+$/.test(session.id)||! /^[a-f0-9]{64}$/.test(session.metadata?.browser||''))throw Error('A verified browser-bound test payment is required.');
  const prior=(await this.records()).find(r=>r.kind==='grant'&&r.sessionId===session.id) as Grant|undefined;
  const value:Grant={schema:'chatgrab-test-entitlement/1',kind:'grant',id:'grant:'+session.id,sessionId:session.id,browserHash:session.metadata!.browser,paymentIntent:typeof session.payment_intent==='string'?session.payment_intent:null,offer:FOUNDING_OFFER,at:prior?.at||new Date((session.created||0)*1000).toISOString(),testOnly:true};
  await this.append(value);return this.read(session.id,value.browserHash);
 }
 async refund(event:Stripe.Event){
  const charge=event.data.object as Stripe.Charge;
  if(event.livemode||event.type!=='charge.refunded'||charge.livemode!==false||charge.currency!=='usd'||typeof charge.payment_intent!=='string'||!Number.isInteger(charge.amount_refunded)||charge.amount_refunded<0)throw Error('A signed test USD refund is required.');
  const prior=(await this.records()).find(r=>r.id==='refund:'+event.id);
  await this.append({schema:'chatgrab-test-entitlement/1',kind:'refund',id:'refund:'+event.id,paymentIntent:charge.payment_intent,amount:charge.amount_refunded,at:prior?.at||new Date((event.created||0)*1000).toISOString(),testOnly:true});
 }
 async read(sessionId:string,browserHash:string){
  const rows=await this.records();const grant=rows.find(r=>r.kind==='grant'&&r.sessionId===sessionId) as Grant|undefined;
  if(!grant||grant.browserHash!==browserHash)return null;
  const refunded=rows.some(r=>r.kind==='refund'&&r.paymentIntent===grant.paymentIntent&&r.amount>=1900);
  return {schema:grant.schema,status:refunded?'test-revoked':'test-active',offer:grant.offer,testOnly:true,membershipActivated:false,durability:'LOCAL_TEST_FILES_ONLY'};
 }
}
