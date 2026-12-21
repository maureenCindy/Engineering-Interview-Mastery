import {test,expect,type Page} from "@playwright/test";
import {readFile} from "node:fs/promises";
const me="/api/v1/me",billing="/api/v1/billing",stories="/api/v1/practice/stories";
async function login(page:Page,user:"a"|"b",closed=false){
  await page.goto("/");
  await page.getByRole("link",{name:"Sign in to continue"}).click();
  await page.locator("#username").fill("learner-"+user);
  await page.locator("#password").fill(process.env["EIM_TEST_PASSWORD_"+user.toUpperCase()]!);
  await page.locator("#kc-login").click();
  if(closed)await expect(page.getByRole("link",{name:"Sign in to continue"})).toBeVisible({timeout:30000});
  else await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible({timeout:30000});
}
async function command(page:Page,path:string,data:unknown,method="POST",release?:string){
  const csrf=await(await page.request.get("/api/v1/csrf")).json();
  return page.request.fetch(path,{method,headers:{[csrf.headerName]:csrf.token,...(release?{"X-Content-Release":release}:{})},data});
}
async function exportData(page:Page){
  const r=await page.request.get(me+"/export");
  expect(r.ok()).toBeTruthy();expect(r.headers()["cache-control"]).toContain("no-store");
  expect(r.headers()["content-disposition"]).toContain("attachment");
  expect(r.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  const data=await r.json();expect(data.schemaVersion).toBe(1);
  expect(JSON.stringify(data)).not.toMatch(/"issuer"|"subject"|"request_key"|"customer_ref"|"payment_ref"|"subscription_ref"|"answer_framework"|"recall_answer"/);
  return data;
}
const draft={title:"Synthetic account B",targetRole:"Senior",situation:"<img src=x onerror=alert(1)>",task:"test",action:"",result:"",evidence:"",reflection:""};
test("recent-auth export, cross-account isolation, permanent closure and simultaneous sessions",async({page,browser})=>{
  test.skip(process.env.EIM_TEST_RIGHTS_RESTART==="true","Initial rights run follows the billing fixture");
  expect((await page.request.get(me+"/export")).status()).toBe(401);
  const redirect=await page.request.get("/oauth2/authorization/learning",{maxRedirects:0});
  expect(redirect.status()).toBe(302);
  const auth=new URL(redirect.headers().location);
  expect(auth.searchParams.get("prompt")).toBe("login");expect(auth.searchParams.get("max_age")).toBe("0");
  expect(auth.searchParams.get("code_challenge_method")).toBe("S256");expect(auth.searchParams.get("state")).toBeTruthy();expect(auth.searchParams.get("nonce")).toBeTruthy();
  await login(page,"a");
  expect((await(await page.request.get(me+"/rights")).json()).recentAuthentication).toBe(true);
  // Billing fixture A is lapsed, yet the complete account export is available.
  expect((await(await page.request.get(billing+"/status")).json()).premium).toBe(false);
  const a=await exportData(page);
  expect(a.stories).toHaveLength(1);expect(a.reviews).toHaveLength(1);expect(a.rehearsals).toHaveLength(1);
  expect(a.bookmarks).toHaveLength(1);expect(a.paidPeriods.some((p:any)=>p.revoked)).toBe(true);
  await page.getByRole("navigation").getByRole("button",{name:"Account & billing"}).click();
  await expect(page.getByRole("heading",{name:"Privacy & account data"})).toBeVisible();
  for(const width of [1280,360,320]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  }
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download my data"}).click();
  const saved=await download;expect(saved.suggestedFilename()).toBe("eim-account-export.json");
  expect(JSON.parse(await readFile((await saved.path())!,"utf8")).stories).toEqual(a.stories);
  const bContext=await browser.newContext(),staleContext=await browser.newContext();
  try{
    const b=await bContext.newPage();await login(b,"b");
    const stale=await staleContext.newPage();await login(stale,"b");
    const status=await(await b.request.get(billing+"/status")).json();expect(status.premium).toBe(true);
    const storyResult=await command(b,stories,{requestKey:crypto.randomUUID(),draft});
    expect(storyResult.ok()).toBeTruthy();
    const bStory=await storyResult.json();
    await b.getByRole("navigation").getByRole("button",{name:"Interview practice"}).click();
    await expect(b.getByText(draft.title,{exact:true})).toBeVisible();
    await b.getByRole("button",{name:draft.title}).click();
    await expect(b.getByRole("textbox",{name:/Situation/})).toHaveValue(draft.situation);
    expect(await b.locator("img[src=x]").count()).toBe(0);
    const bExport=await exportData(b);
    expect(bExport.stories).toHaveLength(1);expect(bExport.stories[0].situation).toBe(draft.situation);
    expect(bExport.stories[0].title).not.toBe(a.stories[0].title);
    expect((await b.request.get(stories+"/"+a.stories[0].story_id)).status()).toBe(404);
    expect((await page.request.get(stories+"/"+bStory.id)).status()).toBe(404);
    // Oversized authenticated JSON rejected before deserialization.
    expect((await command(b,stories,{requestKey:crypto.randomUUID(),draft:{...draft,situation:"x".repeat(140000)}})).status()).toBe(413);
    // CSRF and explicit confirmation are both required.
    expect((await b.request.delete(me,{data:{confirmation:"CLOSE MY ACCOUNT"}})).status()).toBe(403);
    expect((await command(b,me,{confirmation:"no"},"DELETE")).status()).toBe(422);
    await b.getByRole("navigation").getByRole("button",{name:"Account & billing"}).click();
    await b.getByRole("button",{name:"Close my account"}).click();
    await expect(b.getByRole("button",{name:"Permanently close"})).toBeDisabled();
    await b.getByRole("textbox",{name:"Confirmation"}).fill("CLOSE MY ACCOUNT");
    await b.getByRole("button",{name:"Permanently close"}).click();
    await expect(b.getByText("Your local portal account is closed. Test renewals have stopped.")).toBeVisible();
    const denied=await stale.request.get(stories);expect([401,410]).toContain(denied.status());
    expect((await stale.request.get(me+"/export")).status()).toBe(401);
    await stale.evaluate(()=>window.dispatchEvent(new Event("focus")));
    await expect(stale.getByRole("link",{name:"Sign in to continue"})).toBeVisible();
    expect((await exportData(page)).stories).toEqual(a.stories);
  }finally{await bContext.close();await staleContext.close();}
});
test("closed identity cannot recreate an account after API restart; surviving learner can close",async({page,browser})=>{
  test.skip(process.env.EIM_TEST_RIGHTS_RESTART!=="true","Restart verification");
  await login(page,"a");
  const a=await exportData(page);expect(a.stories).toHaveLength(1);expect(a.reviews).toHaveLength(1);
  const other=await browser.newContext();
  try{
    const b=await other.newPage();await login(b,"b",true);
    expect([401,410]).toContain((await b.request.get(me)).status());
    expect((await b.request.get(stories)).status()).toBe(401);
  }finally{await other.close();}
  const close=await command(page,me,{confirmation:"CLOSE MY ACCOUNT"},"DELETE");
  expect(close.ok()).toBeTruthy();expect((await close.json()).status).toBe("CLOSED");
  expect((await page.request.get(me+"/export")).status()).toBe(401);
});
