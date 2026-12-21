import {test,expect,type Page} from "@playwright/test";
import {createHmac} from "node:crypto";

const api="/api/v1/billing";
const content="/api/v1/preview";
const stories="/api/v1/practice/stories";
const keyId=process.env.EIM_BILLING_WEBHOOK_KEY_ID!;
const secret=process.env.EIM_BILLING_WEBHOOK_SECRET!;
async function login(page:Page,user:"a"|"b"){
  await page.goto("/");
  await page.getByRole("link",{name:"Sign in to continue"}).click();
  await page.locator("#username").fill("learner-"+user);
  await page.locator("#password").fill(process.env["EIM_TEST_PASSWORD_"+user.toUpperCase()]!);
  await page.locator("#kc-login").click();
  await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible({timeout:30000});
}
async function command(page:Page,path:string,data?:unknown,release?:string,method="POST"){
  const csrf=await(await page.request.get("/api/v1/csrf")).json();
  return page.request.fetch(path,{method,headers:{[csrf.headerName]:csrf.token,...(release?{"X-Content-Release":release}:{})},...(data===undefined?{}:{data})});
}
async function status(page:Page){
  const r=await page.request.get(api+"/status");expect(r.ok()).toBeTruthy();expect(r.headers()["cache-control"]).toContain("no-store");
  return r.json();
}
function signed(ref:string,event:string,domain="test",time=Math.floor(Date.now()/1000)){
  const data=JSON.stringify({event,data:{provider:"simulator",domain,reference:ref,delivery:crypto.randomUUID()}});
  const signature=createHmac("sha512",secret).update(time+".").update(data).digest("hex");
  return {data,headers:{"Content-Type":"application/json","Paystack-Signature":`t=${time},v1=${keyId}:${signature}`}};
}
async function simulate(page:Page,reference:string,action:string){
  expect((await command(page,api+"/simulate",{reference,action})).ok()).toBeTruthy();
}
async function verify(page:Page,reference:string){
  const r=await command(page,api+"/reconcile",{reference});expect(r.ok()).toBeTruthy();return r.json();
}
async function notify(page:Page,reference:string,event:string){
  const r=await page.request.post(api+"/webhooks/paystack",signed(reference,event));expect(r.ok()).toBeTruthy();
}
async function noOverflow(page:Page){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
}
test("isolated billing simulator verifies payment, entitlement, replay, cancellation and learner data",async({page,browser})=>{
  test.skip(process.env.EIM_TEST_BILLING_RESTART==="true","Fresh database run");
  expect(keyId).toBeTruthy();expect(secret).toBeTruthy();
  expect((await page.request.get(api+"/status")).status()).toBe(401);
  expect((await page.request.post(api+"/webhooks/paystack",{data:"{}"})).status()).toBe(401);
  await login(page,"a");
  const publications=await(await page.request.get("/api/v1/ops/releases")).json();
  const release=publications.releases.find((r:any)=>r.versionLabel==="dev-practice-2026-12-21");
  const releaseId=release.releaseId;
  expect((await command(page,"/api/v1/ops/releases/"+releaseId+"/publish",{expectedVersion:0,requestKey:crypto.randomUUID(),reason:"Synthetic billing test"})).ok()).toBeTruthy();
  const initial=await status(page);expect(initial.mode).toBe("simulator");expect(initial.state).toBe("NOT_SUBSCRIBED");expect(initial.premium).toBe(false);
  expect((await page.request.get(content+"/catalogue")).status()).toBe(403);
  expect((await page.request.get(content+"/notes/P01-M01-NOTE-001")).status()).toBe(403);
  expect((await page.request.get(content+"/cards/P01-M01-CONCEPT-001")).status()).toBe(403);
  expect((await page.request.get("/api/v1/ops/billing/reconciliation")).status()).toBe(403);
  expect((await page.request.post(api+"/checkout",{data:{offerVersion:initial.offer.version,requestKey:crypto.randomUUID()}})).status()).toBe(403);
  await page.getByRole("navigation").getByRole("button",{name:"Account & billing"}).click();
  await expect(page.getByRole("heading",{name:"Account & billing"})).toBeVisible();
  await expect(page.getByText("Not subscribed",{exact:true})).toBeVisible();
  for(const width of [1280,360,320]){await page.setViewportSize({width,height:900});await noOverflow(page);if(width!==320)await page.screenshot({path:`test-results/billing-offer-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});
  await page.getByRole("button",{name:"Start test checkout"}).click();
  await expect(page.getByRole("heading",{name:"Simulated checkout"})).toBeVisible();
  const failedRef=(await status(page)).checkoutRef;
  await page.getByRole("button",{name:"Simulate failed payment"}).click();
  await expect(page.getByText("Test provider ledger updated.",{exact:false})).toBeVisible();
  expect((await status(page)).state).toBe("PENDING");
  await page.getByRole("button",{name:"Verify simulated result"}).click();
  await expect(page.getByText("Payment failed",{exact:true})).toBeVisible();
  expect((await status(page)).premium).toBe(false);
  const body={offerVersion:initial.offer.version,requestKey:crypto.randomUUID()};
  const [a,b]=await Promise.all([command(page,api+"/checkout",body),command(page,api+"/checkout",body)]);
  expect(a.ok()).toBeTruthy();expect(b.ok()).toBeTruthy();
  const ref=(await a.json()).checkoutRef;
  expect((await b.json()).checkoutRef).toBe(ref);expect(ref).not.toBe(failedRef);
  expect((await command(page,api+"/checkout",{...body,requestKey:crypto.randomUUID()})).status()).toBe(409);
  expect((await command(page,api+"/checkout",{...body,offerVersion:"tampered"})).status()).toBe(422);
  const callback=signed(ref,"charge.success");
  expect((await page.request.post(api+"/webhooks/paystack",{...callback,data:callback.data+" "})).status()).toBe(401);
  expect((await page.request.post(api+"/webhooks/paystack",signed(ref,"charge.success","live"))).status()).toBe(422);
  expect((await page.request.post(api+"/webhooks/paystack",signed(ref,"charge.success","test",Math.floor(Date.now()/1000)-301))).status()).toBe(401);
  // A valid notification with no provider ledger effect cannot grant access.
  expect((await page.request.post(api+"/webhooks/paystack",callback)).ok()).toBeTruthy();
  expect((await status(page)).premium).toBe(false);
  const other=await browser.newContext({viewport:{width:360,height:900}});
  try{
    const p=await other.newPage();await login(p,"b");
    expect((await status(p)).checkoutRef).toBeNull();
    expect((await command(p,api+"/reconcile",{reference:ref})).status()).toBe(404);
    expect((await command(p,api+"/simulate",{reference:ref,action:"success"})).status()).toBe(404);
    expect((await command(p,api+"/cancel",{reference:ref})).status()).toBe(404);
    expect((await p.request.get(content+"/catalogue")).status()).toBe(403);
    // Verify an already elapsed monthly interval does not confer access; a
    // later payment starts a new interval rather than filling the interim gap.
    const q=await(await command(p,api+"/checkout",{offerVersion:initial.offer.version,requestKey:crypto.randomUUID()})).json();
    await simulate(p,q.checkoutRef,"historical-success");
    const expired=await verify(p,q.checkoutRef);expect(expired.state).toBe("EXPIRED");expect(expired.premium).toBe(false);
    expect((await p.request.get(content+"/catalogue")).status()).toBe(403);
    await simulate(p,q.checkoutRef,"renewal");expect((await verify(p,q.checkoutRef)).premium).toBe(true);
    expect((await p.request.get(content+"/catalogue")).ok()).toBeTruthy();
    expect((await status(page)).premium).toBe(false);
  }finally{await other.close();}
  await simulate(page,ref,"success");
  // Success at the provider/callback remains pending until an authoritative read.
  expect((await status(page)).premium).toBe(false);
  expect((await page.request.get(content+"/catalogue")).status()).toBe(403);
  const firstInvoice=signed(ref,"invoice.update");
  const notifications=await Promise.all([page.request.post(api+"/webhooks/paystack",firstInvoice),page.request.post(api+"/webhooks/paystack",firstInvoice)]);
  expect(notifications.every(n=>n.ok())).toBeTruthy();
  const active=await status(page);expect(active.state).toBe("ACTIVE");expect(active.premium).toBe(true);
  expect((await page.request.post(api+"/webhooks/paystack",callback)).ok()).toBeTruthy();
  expect((await verify(page,ref)).paidThrough).toBe(active.paidThrough);
  const catalogue=await(await page.request.get(content+"/catalogue")).json();
  const module=catalogue.modules.find((m:any)=>m.cards>0);
  const lesson=await(await page.request.get(content+"/modules/"+module.id)).json();
  const note=lesson.notes[0].id,card=lesson.cards[0].id;
  const cardPath=content+"/learner/cards/"+card;
  expect((await page.request.get(content+"/notes/"+note)).ok()).toBeTruthy();
  const attempt=await(await command(page,cardPath+"/attempt",undefined,releaseId)).json();
  const revealed=await(await command(page,cardPath+"/reveal",{itemId:attempt.itemId},releaseId)).json();
  expect((await command(page,cardPath+"/review",{itemId:attempt.itemId,version:revealed.item.version,requestKey:crypto.randomUUID(),rating:"Good"},releaseId)).ok()).toBeTruthy();
  expect((await command(page,"/api/v1/study/bookmarks/note/"+note,undefined,releaseId,"PUT")).ok()).toBeTruthy();
  const story={title:"Synthetic billing retention",targetRole:"Senior",situation:"test",task:"",action:"",result:"",evidence:"",reflection:""};
  const saved=await(await command(page,stories,{requestKey:crypto.randomUUID(),draft:story})).json();
  const rehearsal=await command(page,"/api/v1/practice/rehearsals",{requestKey:crypto.randomUUID(),mode:"mock",labPath:null,releaseId});
  expect(rehearsal.ok()).toBeTruthy();
  const rehearsalId=(await rehearsal.json()).session.id;
  await page.reload();
  await page.getByRole("navigation").getByRole("button",{name:"Account & billing"}).click();
  await expect(page.getByText("Active",{exact:true})).toBeVisible();
  for(const width of [1280,360,320]){await page.setViewportSize({width,height:900});await noOverflow(page);if(width!==320)await page.screenshot({path:`test-results/billing-active-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});

  await simulate(page,ref,"renewal");
  await simulate(page,ref,"verification-unavailable");
  const renewalNotification=signed(ref,"invoice.update");
  expect((await page.request.post(api+"/webhooks/paystack",renewalNotification)).status()).toBe(503);
  const uncertain=await status(page);expect(uncertain.reconciliationPending).toBe(true);
  expect(uncertain.paidThrough).toBe(active.paidThrough);expect(uncertain.premium).toBe(true);
  await simulate(page,ref,"verification-restored");
  expect((await page.request.post(api+"/webhooks/paystack",renewalNotification)).ok()).toBeTruthy();
  const renewed=await status(page);expect(Date.parse(renewed.paidThrough)).toBeGreaterThan(Date.parse(active.paidThrough));
  await simulate(page,ref,"renewal-failed");await notify(page,ref,"invoice.payment_failed");
  const pastDue=await status(page);expect(pastDue.state).toBe("PAST_DUE");expect(pastDue.premium).toBe(true);
  // Delayed successful notification must read current provider state and not
  // extend a payment interval or overwrite the subsequent failed renewal.
  await notify(page,ref,"charge.success");
  expect((await status(page)).state).toBe("PAST_DUE");expect((await status(page)).paidThrough).toBe(renewed.paidThrough);
  const cancelled=await(await command(page,api+"/cancel",{reference:ref})).json();
  expect(cancelled.state).toBe("CANCELLED");expect(cancelled.premium).toBe(true);expect(cancelled.paidThrough).toBe(renewed.paidThrough);
  expect((await command(page,api+"/checkout",{...body,requestKey:crypto.randomUUID()})).status()).toBe(409);
  // Keep a premium prompt mounted when a refund arrives. The focus/status
  // check must discard its cached text and switch to personal history only.
  await page.getByRole("navigation").getByRole("button",{name:"Labs & mocks"}).click();
  await page.getByRole("button",{name:"Resume rehearsal"}).click();
  await expect(page.getByRole("heading",{name:"Your prompt"})).toBeVisible();
  await simulate(page,ref,"refund");await simulate(page,ref,"verification-unavailable");
  const refundNotification=signed(ref,"refund.processed");
  expect((await page.request.post(api+"/webhooks/paystack",refundNotification)).status()).toBe(503);
  expect((await status(page)).state).toBe("RECONCILING");expect((await status(page)).premium).toBe(false);
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await expect(page.getByRole("heading",{name:"Saved active rehearsal"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Your prompt"})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Start guided mock"})).toHaveCount(0);
  expect((await page.request.get(content+"/notes/"+note)).status()).toBe(403);
  await simulate(page,ref,"verification-restored");
  expect((await page.request.post(api+"/webhooks/paystack",refundNotification)).ok()).toBeTruthy();
  const revoked=await status(page);expect(revoked.state).toBe("REVOKED");expect(revoked.premium).toBe(false);
  await notify(page,ref,"charge.success");expect((await status(page)).premium).toBe(false);
  expect((await page.request.get(content+"/notes/"+note)).status()).toBe(403);
  expect((await page.request.get(content+"/cards/"+card)).status()).toBe(403);
  expect((await command(page,cardPath+"/attempt",undefined,releaseId)).status()).toBe(403);
  expect((await command(page,cardPath+"/reveal",{itemId:attempt.itemId},releaseId)).status()).toBe(403);
  expect((await command(page,"/api/v1/study/queue",{requestKey:crypto.randomUUID(),mode:"mixed",planVersion:0},releaseId)).status()).toBe(403);
  const oldRehearsal=await(await page.request.get("/api/v1/practice/rehearsals/"+rehearsalId)).json();
  expect(oldRehearsal.current).toBeNull();expect(oldRehearsal.debrief).toEqual([]);
  expect((await command(page,"/api/v1/practice/rehearsals/"+rehearsalId+"/command",{version:0,releaseId,action:"attempt"})).status()).toBe(403);
  expect((await(await page.request.get("/api/v1/progress")).json()).totalReviews).toBe(1);
  expect((await(await page.request.get("/api/v1/progress/insights")).json()).actions).toEqual([]);
  expect((await(await page.request.get("/api/v1/study/bookmarks")).json())[0].label).toBeNull();
  expect((await page.request.get(stories+"/"+saved.id)).ok()).toBeTruthy();
  expect((await(await page.request.get(stories+"/export")).json()).stories).toHaveLength(1);
  expect((await command(page,stories,{requestKey:crypto.randomUUID(),draft:story})).status()).toBe(403);
  await page.reload();
  await expect(page.getByRole("heading",{name:"Continue learning with a subscription"})).toBeVisible();
  await page.getByRole("navigation").getByRole("button",{name:"Interview practice"}).click();
  await expect(page.getByRole("button",{name:story.title})).toBeVisible();
  await expect(page.getByRole("button",{name:"New story"})).toBeDisabled();
});
test("billing facts and revoked private records survive restart",async({page})=>{
  test.skip(process.env.EIM_TEST_BILLING_RESTART!=="true","Same database restart run");
  await login(page,"a");
  const s=await status(page);expect(s.state).toBe("REVOKED");expect(s.premium).toBe(false);
  expect((await page.request.get(content+"/catalogue")).status()).toBe(403);
  expect((await(await page.request.get("/api/v1/progress")).json()).totalReviews).toBe(1);
  expect((await(await page.request.get(stories+"/export")).json()).stories).toHaveLength(1);
  await verify(page,s.checkoutRef);expect((await status(page)).premium).toBe(false);
});
