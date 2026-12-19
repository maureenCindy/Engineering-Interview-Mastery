import {test,expect,type Page} from "@playwright/test";

async function login(page:Page, user:"a"|"b") {
  await page.goto("/");
  await page.getByRole("link",{name:"Sign in to continue"}).click();
  await page.locator("#username").fill("learner-"+user);
  await page.locator("#password").fill(process.env["EIM_TEST_PASSWORD_"+user.toUpperCase()]!);
  await page.locator("#kc-login").click();
  await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible({timeout:30000});
}
async function command(page:Page,path:string,body?:unknown) {
  const csrf = await (await page.request.get("/api/v1/csrf")).json();
  return page.request.post(path,{headers:{[csrf.headerName]:csrf.token},...(body===undefined?{}:{data:body})});
}
async function noOverflow(page:Page) {
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
}
test("real OIDC, PostgreSQL, study resume, owner isolation, rating and responsive progress",async({page,browser})=>{
  expect((await page.request.get("/api/v1/me")).status()).toBe(401);
  expect((await page.request.get("/api/v1/preview/catalogue")).status()).toBe(401);
  await login(page,"a");
  const original=await (await page.request.get("/api/v1/progress")).json();
  expect(original.reviewed).toBe(0);
  // Profile version and actual learner target.
  await page.getByRole("button",{name:"My progress"}).last().click();
  await page.getByLabel("Target role").selectOption("Staff");
  await page.getByRole("button",{name:"Save target"}).click();
  await expect.poll(async()=> (await (await page.request.get("/api/v1/me")).json()).targetRole).toBe("Staff");
  await page.getByRole("navigation").getByRole("button",{name:"Overview"}).click();
  await page.getByRole("navigation").getByRole("button",{name:"Curriculum"}).click();
  await page.getByRole("button",{name:"Explore module"}).first().click();
  await page.getByRole("button",{name:"Flashcards (12)"}).click();
  await page.locator(".lesson-list button").first().click();
  await expect(page.getByRole("heading",{name:"Active recall"})).toBeVisible();
  const catalogue = await (await page.request.get("/api/v1/preview/modules/1.01")).json();
  const card = catalogue.cards[0];
  const path="/api/v1/preview/learner/cards/"+card.id;
  expect((await page.request.post(path+"/attempt")).status()).toBe(403);
  expect(JSON.stringify(await (await page.request.get("/api/v1/preview/cards/"+card.id)).json())).not.toContain("recallAnswer");
  await page.getByRole("button",{name:"I've attempted this"}).click();
  await expect(page.getByRole("button",{name:"Reveal answer"})).toBeVisible();
  const item=(await(await page.request.get(path+"/state")).json()).item;
  await page.locator(".related button").first().click();
  await expect(page.getByText("Assisted rehearsal",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Return to question"}).click();
  const assisted=(await(await page.request.get(path+"/state")).json()).item;
  expect(assisted.assisted).toBe(true);
  // Direct reload and fresh browser-local state; resume from durable DB.
  await page.reload();
  await page.getByRole("button",{name:"Resume",exact:true}).click();
  await expect(page.getByRole("button",{name:"Reveal answer"})).toBeVisible();
  await expect(page.getByText("Assisted rehearsal",{exact:true})).toBeVisible();

  const other=await browser.newContext({viewport:{width:360,height:800}});
  try {
    const otherPage=await other.newPage();
    await login(otherPage,"b");
    expect((await(await otherPage.request.get("/api/v1/progress")).json()).reviewed).toBe(0);
    expect((await command(otherPage,path+"/reveal",{itemId:item.itemId})).status()).toBe(404);
    expect((await command(otherPage,path+"/review",{itemId:item.itemId,version:assisted.version,requestKey:crypto.randomUUID(),rating:"Easy"})).status()).toBe(404);
    await noOverflow(otherPage);
  } finally { await other.close(); }
  await page.getByRole("button",{name:"Reveal answer"}).click();
  await expect(page.getByRole("heading",{name:"Reference answer"})).toBeVisible();
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(0);
  const revealed=(await(await page.request.get(path+"/state")).json()).item;
  const wrong={itemId:revealed.itemId,version:revealed.version-1,requestKey:crypto.randomUUID(),rating:"Easy"};
  expect((await command(page,path+"/review",wrong)).status()).toBe(409);
  await page.getByRole("button",{name:/Easy/}).click();
  await expect(page.getByRole("heading",{name:"Review saved"})).toBeVisible();
  const progress=await(await page.request.get("/api/v1/progress")).json();
  expect(progress.reviewed).toBe(1);
  expect(progress.assistedReviews).toBe(1);
  expect(progress.unaidedReviews).toBe(0);
  expect(progress.totalReviews).toBe(1);

  // Second card: concurrency/replay and server interval cap.
  const id2=catalogue.cards[1].id;
  const path2="/api/v1/preview/learner/cards/"+id2;
  const second=await(await command(page,path2+"/attempt")).json();
  const result=await(await command(page,path2+"/reveal",{itemId:second.itemId})).json();
  const review={itemId:second.itemId,version:result.item.version,requestKey:crypto.randomUUID(),rating:"Good"};
  const [r1,r2]=await Promise.all([command(page,path2+"/review",review),command(page,path2+"/review",review)]);
  expect(r1.ok()).toBeTruthy();expect(r2.ok()).toBeTruthy();
  expect(await r1.json()).toEqual(await r2.json());
  expect((await command(page,path2+"/review",{...review,rating:"Easy"})).status()).toBe(409);
  expect((await command(page,path2+"/review",{...review,version:review.version+1})).status()).toBe(409);
  const final=await(await page.request.get("/api/v1/progress")).json();
  expect(final.reviewed).toBe(2);expect(final.totalReviews).toBe(2);expect(final.unaidedReviews).toBe(1);
  await page.getByRole("navigation").getByRole("button",{name:"My progress"}).click();
  await expect(page.getByRole("heading",{name:"My progress"})).toBeVisible();
  await expect(page.getByText("2/26",{exact:true})).toBeVisible();
  for (const width of [1280,360,320]){await page.setViewportSize({width,height:800});await noOverflow(page); if(width !== 320) await page.screenshot({path:`test-results/learner-progress-${width}.png`,fullPage:true});}
  await page.getByRole("button",{name:"Sign out"}).click();
  await expect(page.getByRole("link",{name:"Sign in to continue"})).toBeVisible();
  expect((await page.request.get("/api/v1/progress")).status()).toBe(401);
});
