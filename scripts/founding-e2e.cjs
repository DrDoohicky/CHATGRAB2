const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.BASE_URL||'http://127.0.0.1:3003';
const origin=new URL(base).origin;
const output=process.env.EVIDENCE_DIR||'evidence/founding';
fs.mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox',...(process.env.CHROMIUM_CA_SPKI?['--ignore-certificate-errors-spki-list='+process.env.CHROMIUM_CA_SPKI]:[])]});
 try {
  const auth=process.env.VERCEL_OIDC_TOKEN?{'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}:{};
  const ctx=await browser.newContext();
  // Scope the preview identity to this deployment; never send it to Stripe.
  await ctx.route('**/*',async route=>{const request=route.request();await route.continue({headers:{...request.headers(),...(new URL(request.url()).origin===origin?auth:{})}})});
  const page=await ctx.newPage();
  await page.goto(base+'/founding/test/');
  await page.getByText('Stripe test checkout is available.',{exact:false}).waitFor();
  for(const width of [1440,390]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:output+'/staging-'+width+'.png',fullPage:true});}
  let lostSessionPath;
  if(process.env.PROVIDER_CASE==='lost-response'){
    await page.route('**/api/founding/checkout',async route=>{
      if(lostSessionPath)return route.continue();
      const response=await route.fetch();const body=await response.json();
      assert(response.ok());lostSessionPath=new URL(body.url).pathname;await route.abort('failed');
    });
  }
  await page.locator('#confirm').check();await page.locator('#checkout').click();
  if(process.env.PROVIDER_CASE==='lost-response'){
    await page.locator('#checkout:not([disabled])').waitFor();assert(lostSessionPath);
    await page.locator('#checkout').click();
  }
  await page.waitForURL('https://checkout.stripe.com/**',{timeout:45000});
  assert(await page.getByText('Sandbox',{exact:true}).count());
  if(process.env.PROVIDER_CASE==='lost-response'){
    assert.equal(new URL(page.url()).pathname,lostSessionPath);
    const data={lostCheckoutResponseRecovery:'PASS',sameProviderSession:'PASS',realMoney:false,membershipActivated:false};
    fs.writeFileSync(output+'/results.json',JSON.stringify(data,null,2));console.log(data);return;
  }
  if(process.env.PROVIDER_CASE==='cancel'){
    const sessionPath=new URL(page.url()).pathname;await page.getByText('Back',{exact:true}).click();
    await page.waitForURL(url=>url.origin===origin,{timeout:20000});await page.getByText('Test checkout canceled. No membership was activated. You can retry.',{exact:true}).waitFor();
    await page.locator('#confirm').check();await page.locator('#checkout').click();await page.waitForURL('https://checkout.stripe.com/**',{timeout:45000});
    assert.equal(new URL(page.url()).pathname,sessionPath);const data={actualProviderCancel:'PASS',sameBrowserRetry:'PASS',sameSessionIdempotency:'PASS',realMoney:false,membershipActivated:false};fs.writeFileSync(output+'/results.json',JSON.stringify(data,null,2));console.log(data);return;
  }
  let form;
  for(let attempt=0;attempt<30&&!form;attempt++){
    for(const frame of page.frames())if(await frame.locator('#linkAuthentication-emailInput').count()){form=frame;break;}
    if(!form)await page.waitForTimeout(200);
  }
  if(!form)throw Error('Stripe secure payment frame unavailable; completion is not verified.');
  const card=form.getByText('Card',{exact:true});if(await card.count())await card.first().click();
  await form.locator('#linkAuthentication-emailInput').fill('chatgrab-test@example.com');
  await form.locator('#payment-numberInput').fill(process.env.PROVIDER_CASE==='decline'?'4000000000000002':'4242424242424242');
  await form.locator('#payment-expiryInput').fill('1234');
  await form.locator('#payment-cvcInput').fill('123');
  await form.locator('#payment-nameInput').fill('ChatGrab Staging Test');
  if(await form.locator('#payment-postalCodeInput').count())await form.locator('#payment-postalCodeInput').fill('10001');
  if(await form.locator('#payment-linkOptInInput').count())await form.locator('#payment-linkOptInInput').uncheck();
  await page.screenshot({path:output+'/stripe-hosted.png',fullPage:true});
  await form.getByRole('button',{name:'Pay',exact:true}).click();
  let declineObserved=false;
  if(process.env.PROVIDER_CASE==='decline'){
    try{await form.getByText(/card was declined|card has been declined|insufficient funds/i).first().waitFor({timeout:15000});}catch(error){const observations=[];for(const frame of page.frames()){try{const text=await frame.locator('body').innerText({timeout:1000});if(text.includes('declin')||frame===page.mainFrame())observations.push({host:new URL(frame.url()).hostname,text:text.slice(0,1800).replace(/https?:\/\/\S+/g,'[URL omitted]').replace(/sk_(?:test|live)_[A-Za-z0-9_]+/g,'[REDACTED]')});}catch{}}fs.writeFileSync(output+'/decline-observation.json',JSON.stringify(observations,null,2));await page.screenshot({path:output+'/decline-unverified.png',fullPage:true});throw error;}declineObserved=true;
    await page.screenshot({path:output+'/declined.png',fullPage:true});
    await form.locator('#payment-numberInput').fill('4242424242424242');await form.getByRole('button',{name:'Pay',exact:true}).click();
  }
  await page.waitForURL(url=>url.origin===origin&&url.pathname==='/founding/test/',{timeout:60000});
  await page.getByText('Stripe verified the $19 test payment.',{exact:false}).waitFor({timeout:30000});
  const sessionId=new URL(page.url()).searchParams.get('session_id');
  // Remove the bearer session reference from screenshot and subsequent history.
  await page.evaluate(()=>history.replaceState(null,'','/founding/test/'));
  await page.screenshot({path:output+'/completed.png',fullPage:true});
  const receipt=base+'/api/founding/receipt?session_id='+encodeURIComponent(sessionId);
  const result=await page.evaluate(async url=>(await fetch(url)).json(),receipt);
  assert.equal(result.verified,true);assert.equal(result.membershipActivated,false);if(process.env.EXPECT_LOCAL_ENTITLEMENT==='true')assert.equal(result.localAuditEntitlement?.status,'test-active');
  const other=await browser.newContext();
  await other.route('**/*',async route=>{const request=route.request();await route.continue({headers:{...request.headers(),...(new URL(request.url()).origin===origin?auth:{})}})});
  const otherPage=await other.newPage();await otherPage.goto(base+'/founding/test/');
  assert.equal(await otherPage.evaluate(async url=>(await fetch(url)).status,receipt),400);
  const benefit=base+'/api/founding/test-benefit?session_id='+encodeURIComponent(sessionId);
  const delivered=await page.evaluate(async url=>{const r=await fetch(url);return {status:r.status,text:await r.text()};},benefit);
  assert.equal(delivered.status,200);assert(delivered.text.includes('STAGING TEST BENEFIT'));
  assert.equal(await otherPage.evaluate(async url=>(await fetch(url)).status,benefit),400);
  let separateInstance='NOT_RUN',refundRevocation='NOT_RUN';
  if(process.env.SECOND_INSTANCE_BASE_URL){
    const second=await ctx.newPage();await second.goto(process.env.SECOND_INSTANCE_BASE_URL+'/founding/test/?session_id='+encodeURIComponent(sessionId));await second.getByText('Provider-backed test access: test-active.',{exact:false}).waitFor();await second.evaluate(()=>history.replaceState(null,'','/founding/test/'));separateInstance='PASS';await second.close();
  }
  if(process.env.REFUND_TEST_PAYMENT==='true'){
    const key=process.env.STRIPE_SECRET_KEY;if(!key?.startsWith('sk_test_'))throw Error('Only an existing test key may refund this synthetic payment.');
    const Stripe=require('stripe'),{HttpsProxyAgent}=require('https-proxy-agent');const stripe=new Stripe(key,{...(process.env.HTTPS_PROXY?{httpAgent:new HttpsProxyAgent(process.env.HTTPS_PROXY)}:{})});
    const session=await stripe.checkout.sessions.retrieve(sessionId);assert.equal(session.livemode,false);assert.equal(session.amount_total,1900);assert.equal(session.currency,'usd');assert.equal(session.metadata.offer,'chatgrab-founding-v1');assert.equal(typeof session.payment_intent,'string');
    await stripe.refunds.create({payment_intent:session.payment_intent,amount:1900},{idempotencyKey:'chatgrab-staging-refund-'+sessionId});
    let revoked;for(let i=0;i<8;i++){revoked=await page.evaluate(async url=>{const r=await fetch(url);return {status:r.status,body:await r.json()};},benefit);if(revoked.status===403)break;await page.waitForTimeout(500);}
    assert.equal(revoked.status,403);assert.equal(revoked.body.testAccess.status,'test-revoked');refundRevocation='PASS';
  }
  const data={hostedStripeTestPayment:'PASS',serverVerified1900USD:'PASS',repeatVerification:'PASS',crossBrowserReceiptDenied:'PASS',desktopMobile:'PASS',localTestEntitlement:result.localAuditEntitlement?.status||'NOT_CONFIGURED',providerBackedAccess:result.providerTestAccess?.status||'UNVERIFIED',benefitDelivery:'PASS',separateInstance,refundRevocation,declineThenRetry:declineObserved?'PASS':'NOT_RUN',realMoney:false,membershipActivated:false};
  fs.writeFileSync(output+'/results.json',JSON.stringify(data,null,2)+'\n');console.log(data);
 } finally {await browser.close();}
})().catch(e=>{console.error(e.name+': '+e.message.split('\n')[0].replace(/https?:\/\/\S+/g,'[URL omitted]').replace(/sk_(?:test|live)_[A-Za-z0-9_]+/g,'[REDACTED]'));process.exit(1)});
