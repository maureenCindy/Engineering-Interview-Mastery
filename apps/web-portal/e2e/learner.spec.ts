import {test,expect,type Page} from "@playwright/test";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
const withPractice=process.env.EIM_TEST_WITH_PRACTICE==="true";
const firstVersion=withPractice?"dev-practice-2026-12-21":"dev-2026-12-19";
const secondVersion=withPractice?"dev-practice-2026-12-21-b":"dev-2026-12-19-b";
const practice="/api/v1/practice/rehearsals";
const insightsPath="/api/v1/progress/insights";
async function insights(page:Page) {
  const r=await page.request.get(insightsPath);
  expect(r.ok()).toBeTruthy();expect(r.headers()["cache-control"]).toContain("no-store");
  return r.json();
}
const group=(report:any,card:string,path:string|null=null)=>report.rehearsals.find((x:any)=>x.cardId===card&&x.labPath===path);
const status=(g:any,id:string)=>g.criteria.find((x:any)=>x.id===id).status;

async function rehearsal(page:Page,id:string) {return (await page.request.get(practice+"/"+id)).json();}
async function rehearsalAction(page:Page,d:any,action:string,observations?:Record<string,string>) {
  return command(page,practice+"/"+d.session.id+"/command",{version:d.session.version,releaseId:d.session.releaseId,action,...(observations?{observations}:{})});
}

async function login(page:Page, user:"a"|"b") {
  await page.goto("/");
  await page.getByRole("link",{name:"Sign in to continue"}).click();
  await page.locator("#username").fill("learner-"+user);
  await page.locator("#password").fill(process.env["EIM_TEST_PASSWORD_"+user.toUpperCase()]!);
  await page.locator("#kc-login").click();
  await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible({timeout:30000});
}
async function command(page:Page,path:string,body?:unknown,releaseId?:string,queueId?:string,method="POST") {
  const csrf = await (await page.request.get("/api/v1/csrf")).json();
  return page.request.fetch(path,{method,headers:{[csrf.headerName]:csrf.token,...(releaseId?{"X-Content-Release":releaseId}:{}),...(queueId?{"X-Study-Queue":queueId}:{})},...(body===undefined?{}:{data:body})});
}
async function noOverflow(page:Page) {
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
}
test("real OIDC, database publication, review isolation, rollback, revoke and responsive progress",async({page,browser})=>{
  test.skip(process.env.EIM_TEST_RESTART_ONLY==="true","Fresh installation scenario");
  expect((await page.request.get("/api/v1/me")).status()).toBe(401);
  expect((await page.request.get("/api/v1/preview/catalogue")).status()).toBe(401);
  expect((await page.request.get(practice)).status()).toBe(401);
  expect((await page.request.get(insightsPath)).status()).toBe(401);
  await login(page,"a");
  const billing=await(await page.request.get("/api/v1/billing/status")).json();
  expect(billing.mode).toBe("disabled");expect(billing.state).toBe("PREVIEW");expect(billing.premium).toBe(true);
  expect((await command(page,"/api/v1/billing/checkout",{offerVersion:"sandbox-monthly-v1",requestKey:crypto.randomUUID()})).status()).toBe(404);
  expect((await command(page,"/api/v1/billing/simulate",{reference:"unknown",action:"success"})).status()).toBe(404);
  expect((await page.request.get("/api/v1/preview/catalogue")).status()).toBe(404);
  const absent=await insights(page);expect(absent.releaseId).toBeNull();expect(absent.actions).toEqual([]);expect(absent.rehearsals).toEqual([]);
  const ops="/api/v1/ops/releases";
  const staged=await(await page.request.get(ops)).json();
  expect(staged.publication.version).toBe(0);
  expect(staged.releases).toHaveLength(2);
  const first=staged.releases.find((r:{versionLabel:string})=>r.versionLabel===firstVersion);
  const secondRelease=staged.releases.find((r:{versionLabel:string})=>r.versionLabel===secondVersion);
  const releaseId=first.releaseId;
  expect((await(await page.request.get(ops+"/"+releaseId+"/preview")).json()).practiceCompanionCount).toBe(withPractice?6:0);
  expect((await(await page.request.get(ops+"/"+secondRelease.releaseId+"/preview")).json()).practiceCompanionCount).toBe(0);
  await page.getByRole("navigation").getByRole("button",{name:"Publishing"}).click();
  await expect(page.getByRole("heading",{name:"Publishing",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Preview",exact:true}).first().click();
  await expect(page.getByText("20 learning notes · 26 flashcards")).toBeVisible();
  for (const width of [1280,360,320]) {await page.setViewportSize({width,height:800});await noOverflow(page);if(width!==320) await page.screenshot({path:`test-results/publishing-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});
  const firstRow=page.locator(".release-row").filter({has:page.getByRole("heading",{name:firstVersion,exact:true})});
  await firstRow.getByRole("button",{name:"Publish",exact:true}).click();
  await page.getByLabel("Reason for change").fill("Development test: initial snapshot");
  await page.getByRole("button",{name:"Confirm publish"}).click();
  await expect.poll(async()=> (await(await page.request.get(ops)).json()).publication.releaseId).toBe(releaseId);
  await page.getByRole("navigation").getByRole("button",{name:"Overview"}).click();
  await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible();
  const activeCatalogue=await(await page.request.get("/api/v1/preview/catalogue")).json();
  expect(activeCatalogue.releaseVersion).toBe(firstVersion);
  const original=await (await page.request.get("/api/v1/progress")).json();
  expect(original.reviewed).toBe(0);
  const initialInsights=await insights(page);
  expect(initialInsights.modules.reduce((n:number,m:any)=>n+m.newCards,0)).toBe(26);
  expect(initialInsights.unavailableModules).toBe(activeCatalogue.modules.filter((m:any)=>m.availability==="unavailable").length);
  expect(initialInsights.practiceAvailable).toBe(withPractice);
  expect(initialInsights.rehearsals.flatMap((g:any)=>g.criteria).every((c:any)=>c.status==="not-practised"&&c.criterion===null)).toBeTruthy();
  expect((await page.request.get("/api/v1/me/plan")).ok()).toBeTruthy();
  const plan={pace:1,scope:"selected",moduleIds:["1.01"],version:0};
  expect((await command(page,"/api/v1/me/plan",plan,releaseId,undefined,"PUT")).ok()).toBeTruthy();
  expect((await command(page,"/api/v1/me/plan",plan,releaseId,undefined,"PUT")).status()).toBe(409);
  expect((await command(page,"/api/v1/me/plan",{...plan,version:1,moduleIds:["unknown"]},releaseId,undefined,"PUT")).status()).toBe(422);
  expect((await command(page,"/api/v1/study/queue",{mode:"due",planVersion:1,requestKey:crypto.randomUUID()},releaseId)).status()).toBe(422);
  // Profile version and actual learner target.
  await page.getByRole("button",{name:"My progress"}).last().click();
  await page.getByLabel("Target role").selectOption("Staff");
  await page.getByRole("button",{name:"Save target"}).click();
  await expect.poll(async()=> (await (await page.request.get("/api/v1/me")).json()).targetRole).toBe("Staff");
  const selectedInsights=await insights(page);
  expect(selectedInsights.role).toBe("Staff");expect(selectedInsights.studyPlan.moduleIds).toEqual(["1.01"]);
  expect(selectedInsights.actions.every((a:any)=>a.moduleId==="1.01"&&a.notes.length>0)).toBeTruthy();
  // The richer release includes exact companions; legacy releases stay unchanged.
  let completedLabId:string|undefined;
  if(withPractice){
    const listing=await(await page.request.get(practice)).json();
    expect(listing.available).toBe(true);expect(listing.sessions).toEqual([]);
    expect(JSON.stringify(listing)).not.toContain("LostUpdate.java");
    await page.getByRole("navigation").getByRole("button",{name:"Labs & mocks"}).click();
    await expect(page.getByRole("heading",{name:"Practical exercise"})).toBeVisible();
    for(const width of [1280,360,320]){await page.setViewportSize({width,height:900});await noOverflow(page);if(width!==320)await page.screenshot({path:`test-results/rehearsal-library-${width}.png`,fullPage:true});}
    await page.setViewportSize({width:1280,height:900});
    await page.getByRole("button",{name:"Start practical"}).click();
    await expect(page.getByRole("heading",{name:"Your prompt"})).toBeVisible();
    let d=await(await page.request.get(practice)).json();
    const id=d.sessions[0].id; completedLabId=id;
    d=await rehearsal(page,id);
    expect(d.session.targetRole).toBe("Staff");expect(d.current.phase).toBe("PROMPT");
    expect(d.current.reference).toBeNull();expect(d.current.materials.map((x:any)=>x.id)).toEqual(["candidate","starter"]);expect(d.debrief).toEqual([]);
    expect((await rehearsalAction(page,d,"finish",{})).status()).toBe(409);
    expect((await page.request.post(practice+"/"+id+"/command",{data:{version:d.session.version,releaseId,action:"attempt"}})).status()).toBe(403);
    await page.getByRole("button",{name:"Pause timer"}).click();
    await expect(page.getByRole("button",{name:"Resume timer"})).toBeVisible();
    const paused=await rehearsal(page,id);expect(paused.current.running).toBe(false);
    expect((await rehearsalAction(page,d,"pause")).status()).toBe(409);
    await page.reload();
    await page.getByRole("navigation").getByRole("button",{name:"Labs & mocks"}).click();
    await page.getByRole("button",{name:"Resume rehearsal"}).click();
    await expect(page.getByRole("button",{name:"Resume timer"})).toBeVisible();
    expect((await rehearsal(page,id)).current.elapsedMillis).toBe(paused.current.elapsedMillis);
    await page.getByRole("button",{name:"Resume timer"}).click();
    await expect(page.getByRole("button",{name:"Pause timer"})).toBeVisible();
    await page.waitForTimeout(100);
    await page.getByRole("button",{name:"Record attempt & review"}).click();
    await expect(page.getByRole("heading",{name:"Reference answer"})).toBeVisible();
    d=await rehearsal(page,id);
    expect(d.current.elapsedMillis).toBeGreaterThanOrEqual(paused.current.elapsedMillis);
    expect(d.current.materials.map((x:any)=>x.id)).toEqual(["reference-guide","reference-code"]);
    expect(d.current.reference.expectedIndicators.map((x:any)=>x.id)).toEqual(["I01","I02","I03","I04","I05","I06","I07"]);
    expect((await rehearsalAction(page,d,"finish",{I99:"self-observed"})).status()).toBe(422);
    await page.getByText("LostUpdate.java",{exact:true}).click();
    const download=page.waitForEvent("download");await page.getByRole("button",{name:"Download Java source"}).click();
    const file=await download;expect(file.suggestedFilename()).toBe("LostUpdate.java");
    expect(createHash("sha256").update(await readFile((await file.path())!)).digest("hex")).toBe(d.current.materials[1].sha256);
    await page.locator("#criterion-I01").selectOption("needs-practice");
    for(const width of [1280,360,320]){await page.setViewportSize({width,height:900});await noOverflow(page);if(width!==320){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`test-results/rehearsal-lab-${width}.png`,fullPage:true});}}
    await page.setViewportSize({width:1280,height:900});
    await page.getByRole("button",{name:"Finish rehearsal"}).click();
    await expect(page.getByRole("heading",{name:"Rehearsal summary"})).toBeVisible();
    d=await rehearsal(page,id);expect(d.session.status).toBe("COMPLETE");expect(d.items[0].observations.I01).toBe("needs-practice");expect(d.items[0].observations.I02).toBe("not-observed");
    expect(d.debrief.map((x:any)=>x.id)).toEqual(["reference-guide","reference-code"]);
    const labInsights=await insights(page);
    const lost=group(labInsights,"P01-M01-VERIFY-002","lost-update");
    const unsafe=group(labInsights,"P01-M01-VERIFY-002","unsafe-publication");
    expect(status(lost,"I01")).toBe("needs-practice");expect(status(lost,"I02")).toBe("not-observed");
    expect(status(lost,"I07")).toBe("not-observed");expect(lost.criteria.some((c:any)=>c.id==="I08")).toBeFalsy();
    expect(status(unsafe,"I01")).toBe("not-practised");
    expect(labInsights.actions.some((a:any)=>a.reason==="rehearsal-gap"&&a.labPath==="lost-update")).toBeTruthy();
    await page.getByRole("button",{name:"Return to practice library"}).click();

    // Guided four-step loop: one skip must not fabricate evidence or reveal its answer.
    const start={requestKey:crypto.randomUUID(),mode:"mock",labPath:null,releaseId};
    const [a,b]=await Promise.all([command(page,practice,start),command(page,practice,start)]);
    expect(a.ok()).toBeTruthy();expect(b.ok()).toBeTruthy();
    let mock=await a.json();expect((await b.json()).session.id).toBe(mock.session.id);
    expect((await command(page,practice,{...start,requestKey:crypto.randomUUID()})).status()).toBe(409);
    expect(mock.current.cardId).toBe("P01-M01-CONCEPT-001");expect(mock.current.reference).toBeNull();
    await page.reload();await page.getByRole("navigation").getByRole("button",{name:"Labs & mocks"}).click();
    await page.getByRole("button",{name:"Resume rehearsal"}).click();
    await page.getByRole("button",{name:"Record attempt & review"}).click();
    await expect(page.getByRole("heading",{name:"Self-review criteria"})).toBeVisible();
    await page.getByRole("button",{name:"Save review & next step"}).click();
    await expect(page.getByRole("heading",{name:"Your prompt"})).toBeVisible();
    await page.getByRole("button",{name:"Skip without reviewing"}).click();
    await expect(page.getByText(/read-mostly routing configuration/)).toBeVisible();
    mock=await rehearsal(page,mock.session.id);
    expect(mock.current.followUps).toHaveLength(1);
    expect(mock.current.followUps[0]).toContain("Three services");
    expect(mock.items[1].phase).toBe("SKIPPED");expect(mock.items[1].observations).toEqual({});
    await page.getByRole("button",{name:"Record attempt & review"}).click();
    await expect(page.getByRole("heading",{name:"Self-review criteria"})).toBeVisible();
    mock=await rehearsal(page,mock.session.id);
    expect(mock.current.reference.expectedIndicators.map((i:any)=>i.id)).toEqual(["I01","I02","I03","I05"]);
    await page.getByRole("button",{name:"Save review & next step"}).click();
    await expect(page.getByText(/Tell me about a time you influenced multiple teams/)).toBeVisible();
    expect((await rehearsal(page,mock.session.id)).current.materials).toEqual([]);
    await page.getByRole("button",{name:"Record attempt & review"}).click();
    await expect(page.getByText("Authentic STAR companion",{exact:true})).toBeVisible();
    await page.getByRole("button",{name:"Finish rehearsal"}).click();
    await expect(page.getByRole("heading",{name:"Rehearsal summary"})).toBeVisible();
    mock=await rehearsal(page,mock.session.id);expect(mock.session.status).toBe("COMPLETE");expect(mock.debrief).toEqual([]);

    expect(group(await insights(page),"P01-M01-IMPLEMENT-002").criteria.every((c:any)=>c.status==="not-practised")).toBeTruthy();
    // Complete every step via the same command contract; only then expose full guide.
    const nextStart={...start,requestKey:crypto.randomUUID()};
    const next=await command(page,practice,nextStart);expect(next.ok()).toBeTruthy();
    let all=await next.json();
    while(all.current){
      const attempt=await rehearsalAction(page,all,"attempt");expect(attempt.ok()).toBeTruthy();all=await attempt.json();
      const obs=Object.fromEntries((all.current.reference?.expectedIndicators??[]).map((i:any)=>[i.id,all.current.cardId==="P01-M01-CONCEPT-001"&&i.id==="I01"?"self-observed":"not-observed"]));
      const finish=await rehearsalAction(page,all,"finish",obs);expect(finish.ok()).toBeTruthy();all=await finish.json();
    }
    expect(all.session.status).toBe("COMPLETE");expect(all.debrief.map((x:any)=>x.id)).toEqual(["interviewer"]);
    expect((await(await page.request.get("/api/v1/progress")).json()).totalReviews).toBe(0);
    const afterMock=await insights(page);
    expect(status(group(afterMock,"P01-M01-CONCEPT-001"),"I01")).toBe("self-observed");
    expect(status(group(afterMock,"P01-M01-IMPLEMENT-002"),"I01")).toBe("not-observed");
    const roleBefore=await(await page.request.get("/api/v1/me")).json();
    const principal=await command(page,"/api/v1/me/profile",{targetRole:"Principal",version:roleBefore.version},undefined,undefined,"PATCH");
    expect(principal.ok()).toBeTruthy();
    const principalReport=await insights(page);
    expect(principalReport.role).toBe("Principal");
    expect(principalReport.rehearsals.flatMap((g:any)=>g.criteria).every((c:any)=>c.status==="not-practised"&&c.criterion===null)).toBeTruthy();
    expect(group(principalReport,"P01-M01-DESIGN-001").criteria.map((c:any)=>c.id)).toEqual(["I01","I02","I04","I05"]);
    expect((await command(page,"/api/v1/me/profile",{targetRole:"Staff",version:(await principal.json()).version},undefined,undefined,"PATCH")).ok()).toBeTruthy();
    await page.getByRole("navigation").getByRole("button",{name:"Overview"}).click();
  } else expect((await(await page.request.get(practice)).json()).available).toBe(false);
  // STAR stories use synthetic text only; access is independent of publication.
  const storiesPath="/api/v1/practice/stories";
  await page.getByRole("navigation").getByRole("button",{name:"Interview practice"}).click();
  await page.getByRole("button",{name:"Create a story"}).click();
  await page.getByLabel("Story title").fill("Synthetic incident exercise");
  await page.getByLabel("Situation",{exact:true}).fill("Synthetic service had a correctness defect.");
  await page.getByLabel("Task",{exact:true}).fill("Synthetic responsibility: investigate.");
  await page.getByLabel("Action",{exact:true}).fill("Reproduce and verify.");
  await page.getByLabel("Result",{exact:true}).fill("No real outcome or metric.");
  await page.getByLabel("Evidence",{exact:true}).fill("<script>synthetic escaped text</script>");
  await page.getByLabel("Reflection",{exact:true}).fill("Consider a stronger test.");
  await expect(page.getByText(/Unsaved changes/)).toBeVisible();
  await page.getByRole("button",{name:"Save story"}).click();
  await expect(page.getByText("Story saved privately.",{exact:true})).toBeVisible();
  const storyList=await(await page.request.get(storiesPath)).json();
  expect(storyList).toHaveLength(1);
  expect(storyList[0].targetRole).toBe("Staff");
  expect(storyList[0]).not.toHaveProperty("draft");
  const storyId=storyList[0].id;
  const created=await(await page.request.get(storiesPath+"/"+storyId)).json();
  expect(created.draft.evidence).toBe("<script>synthetic escaped text</script>");
  expect((await page.request.get(storiesPath+"/"+storyId)).headers()["cache-control"]).toContain("no-store");
  expect((await page.request.post(storiesPath,{data:{requestKey:crypto.randomUUID(),draft:created.draft}})).status()).toBe(403);
  await page.getByLabel("Reflection",{exact:true}).fill("Add a deterministic regression.");
  await page.getByRole("button",{name:"Save story"}).click();
  await expect.poll(async()=> (await(await page.request.get(storiesPath+"/"+storyId)).json()).version).toBe(2);
  expect((await command(page,storiesPath+"/"+storyId,{version:1,draft:created.draft},undefined,undefined,"PUT")).status()).toBe(409);
  expect((await command(page,storiesPath,{requestKey:crypto.randomUUID(),draft:{...created.draft,title:"x".repeat(121)}})).status()).toBe(422);
  const disposable={requestKey:crypto.randomUUID(),draft:{...created.draft,title:"Disposable synthetic story"}};
  const [d1,d2]=await Promise.all([command(page,storiesPath,disposable),command(page,storiesPath,disposable)]);
  expect(d1.ok()).toBeTruthy();expect(d2.ok()).toBeTruthy();expect(await d1.json()).toEqual(await d2.json());
  expect((await command(page,storiesPath+"/"+disposable.requestKey+"?version=1",undefined,undefined,undefined,"DELETE")).ok()).toBeTruthy();
  expect((await page.request.get(storiesPath+"/"+disposable.requestKey)).status()).toBe(404);
  expect((await command(page,storiesPath,disposable)).status()).toBe(409);
  const exportData=await(await page.request.get(storiesPath+"/export")).json();
  expect(exportData.stories).toHaveLength(1);expect(exportData.stories[0].id).toBe(storyId);
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Export saved stories"}).click();
  expect((await download).suggestedFilename()).toBe("my-star-stories.json");
  for(const width of [1280,360,320]) {await page.setViewportSize({width,height:800});await noOverflow(page);if(width!==320)await page.screenshot({path:`test-results/star-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});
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
  await page.getByRole("button",{name:"Bookmark",exact:true}).click();
  await expect(page.getByRole("button",{name:"Bookmarked",exact:true})).toBeVisible();
  const note=catalogue.notes[0];
  const notePath="/api/v1/study/bookmarks/note/"+note.id;
  expect((await command(page,notePath,undefined,releaseId,undefined,"PUT")).ok()).toBeTruthy();
  expect((await command(page,notePath,undefined,releaseId,undefined,"PUT")).ok()).toBeTruthy();
  expect(await(await page.request.get("/api/v1/study/bookmarks")).json()).toHaveLength(2);
  await page.getByRole("button",{name:"I've attempted this"}).click();
  await expect(page.getByRole("button",{name:"Reveal answer"})).toBeVisible();
  const item=(await(await page.request.get(path+"/state",{headers:{"X-Content-Release":releaseId}})).json()).item;
  await page.locator(".related button").first().click();
  await expect(page.getByText("Assisted rehearsal",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Return to question"}).click();
  const assisted=(await(await page.request.get(path+"/state",{headers:{"X-Content-Release":releaseId}})).json()).item;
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
    expect((await otherPage.request.get(ops)).status()).toBe(403);
    expect((await command(otherPage,ops+"/"+first.releaseId+"/revoke",{expectedVersion:1,requestKey:crypto.randomUUID(),reason:"Unauthorized"})).status()).toBe(403);
    await expect(otherPage.getByRole("button",{name:"Publishing",exact:true})).toHaveCount(0);
    expect((await(await otherPage.request.get("/api/v1/progress")).json()).reviewed).toBe(0);
    const isolated=await insights(otherPage);
    expect(isolated.modules.every((m:any)=>m.reviewed===0&&m.assisted===0)).toBeTruthy();
    expect(isolated.rehearsals.flatMap((g:any)=>g.criteria).every((c:any)=>c.status==="not-practised"&&c.criterion===null)).toBeTruthy();
    expect(await(await otherPage.request.get("/api/v1/study/bookmarks")).json()).toEqual([]);
    if(completedLabId){
      expect((await(await otherPage.request.get(practice)).json()).sessions).toEqual([]);
      expect((await otherPage.request.get(practice+"/"+completedLabId)).status()).toBe(404);
      expect((await command(otherPage,practice+"/"+completedLabId+"/command",{version:0,releaseId,action:"attempt"})).status()).toBe(404);
    }
    expect(await(await otherPage.request.get(storiesPath)).json()).toEqual([]);
    expect((await(await otherPage.request.get(storiesPath+"/export")).json()).stories).toEqual([]);
    expect((await otherPage.request.get(storiesPath+"/"+storyId)).status()).toBe(404);
    expect((await command(otherPage,storiesPath+"/"+storyId,{version:2,draft:created.draft},undefined,undefined,"PUT")).status()).toBe(404);
    expect((await command(otherPage,storiesPath+"/"+storyId+"?version=2",undefined,undefined,undefined,"DELETE")).status()).toBe(404);
    expect((await(await otherPage.request.get("/api/v1/me/plan")).json()).version).toBe(0);
    expect((await command(otherPage,path+"/reveal",{itemId:item.itemId},releaseId)).status()).toBe(404);
    expect((await command(otherPage,path+"/review",{itemId:item.itemId,version:assisted.version,requestKey:crypto.randomUUID(),rating:"Easy"},releaseId)).status()).toBe(404);
    await noOverflow(otherPage);
  } finally { await other.close(); }
  await page.getByRole("button",{name:"Reveal answer"}).click();
  await expect(page.getByRole("heading",{name:"Reference answer"})).toBeVisible();
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(0);
  const revealed=(await(await page.request.get(path+"/state",{headers:{"X-Content-Release":releaseId}})).json()).item;
  const wrong={itemId:revealed.itemId,version:revealed.version-1,requestKey:crypto.randomUUID(),rating:"Easy"};
  expect((await command(page,path+"/review",wrong,releaseId)).status()).toBe(409);
  await page.getByRole("button",{name:/Easy/}).click();
  await expect(page.getByRole("heading",{name:"Review saved"})).toBeVisible();
  const progress=await(await page.request.get("/api/v1/progress")).json();
  expect(progress.reviewed).toBe(1);
  expect(progress.assistedReviews).toBe(1);
  expect(progress.unaidedReviews).toBe(0);
  expect(progress.totalReviews).toBe(1);

  // Second card: durable plan-scoped queue, review replay and one atomic cursor advance.
  await page.getByRole("navigation").getByRole("button",{name:"My study"}).click();
  await expect(page.getByRole("heading",{name:"My learning plan"})).toBeVisible();
  await expect(page.getByText("Choose modules",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Review only"})).toBeDisabled();
  await expect(page.getByRole("heading",{name:"Bookmarks"})).toBeVisible();
  for(const width of [1280,360,320]) {await page.setViewportSize({width,height:800});await noOverflow(page);if(width!==320)await page.screenshot({path:`test-results/study-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});
  const start={mode:"mixed",planVersion:1,requestKey:crypto.randomUUID()};
  const [q1,q2]=await Promise.all([command(page,"/api/v1/study/queue",start,releaseId),command(page,"/api/v1/study/queue",start,releaseId)]);
  expect(q1.ok()).toBeTruthy();expect(q2.ok()).toBeTruthy();
  const q=await q1.json();expect(await q2.json()).toEqual(q);expect(q.size).toBe(1);expect(q.targetRole).toBe("Staff");
  expect(q.current.moduleId).toBe("1.01");expect(q.current.reason).toBe("new");expect(q.current.cardId).not.toBe(card.id);
  expect((await command(page,"/api/v1/study/queue",{...start,requestKey:crypto.randomUUID()},releaseId)).status()).toBe(409);
  expect((await command(page,path+"/attempt",undefined,releaseId,q.id)).status()).toBe(409);
  await page.reload();
  await page.getByRole("navigation").getByRole("button",{name:"My study"}).click();
  await page.getByRole("button",{name:"Resume session"}).click();
  await expect(page.getByRole("heading",{name:"Active recall"})).toBeVisible();
  await page.getByRole("button",{name:"I've attempted this"}).click();
  await expect(page.getByRole("button",{name:"Reveal answer"})).toBeVisible();
  const path2="/api/v1/preview/learner/cards/"+q.current.cardId;
  const headers={"X-Content-Release":releaseId,"X-Study-Queue":q.id};
  const second=(await(await page.request.get(path2+"/state",{headers})).json()).item;
  expect(second.attempted).toBe(true);
  expect((await(await page.request.get(path2+"/state",{headers:{"X-Content-Release":releaseId}})).json()).item).toBeNull();
  const foreign=await browser.newContext();
  try{
    const b=await foreign.newPage();await login(b,"b");
    expect((await command(b,path2+"/reveal",{itemId:second.itemId},releaseId,q.id)).status()).toBe(404);
    expect((await command(b,"/api/v1/study/queue/"+q.id+"/abandon",{version:q.version})).status()).toBe(404);
  }finally{await foreign.close();}
  const result=await(await command(page,path2+"/reveal",{itemId:second.itemId},releaseId,q.id)).json();
  const review={itemId:second.itemId,version:result.item.version,requestKey:crypto.randomUUID(),rating:"Good"};
  const [r1,r2]=await Promise.all([command(page,path2+"/review",review,releaseId,q.id),command(page,path2+"/review",review,releaseId,q.id)]);
  expect(r1.ok()).toBeTruthy();expect(r2.ok()).toBeTruthy();
  expect(await r1.json()).toEqual(await r2.json());
  expect((await command(page,path2+"/review",{...review,rating:"Easy"},releaseId,q.id)).status()).toBe(409);
  expect((await command(page,path2+"/review",review,releaseId)).status()).toBe(409);
  const finished=(await(await page.request.get("/api/v1/study/queue")).json()).queue;
  expect(finished.status).toBe("COMPLETE");expect(finished.cursor).toBe(1);
  expect((await(await command(page,"/api/v1/study/queue",start,releaseId)).json()).status).toBe("COMPLETE");
  const final=await(await page.request.get("/api/v1/progress")).json();
  expect(final.reviewed).toBe(2);expect(final.totalReviews).toBe(2);expect(final.unaidedReviews).toBe(1);
  await page.getByRole("navigation").getByRole("button",{name:"My progress"}).click();
  await expect(page.getByRole("heading",{name:"My progress"})).toBeVisible();
  await expect(page.getByText("2/26",{exact:true})).toBeVisible();
  const report=await insights(page);
  expect(report.modules.reduce((n:number,m:any)=>n+m.reviewed,0)).toBe(2);
  expect(report.modules.reduce((n:number,m:any)=>n+m.assisted,0)).toBe(1);
  expect(report.actions.some((a:any)=>a.reason==="assisted")).toBeTruthy();
  await expect(page.getByRole("heading",{name:"What to work on next"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Staff rehearsal observations"})).toBeVisible();
  if(report.actions.length>3){
    await expect(page.locator(".insight-action")).toHaveCount(3);
    await page.getByRole("button",{name:"Show all "+report.actions.length+" suggestions"}).click();
    await expect(page.locator(".insight-action")).toHaveCount(report.actions.length);
    await page.getByRole("button",{name:"Show fewer suggestions"}).click();
    await expect(page.locator(".insight-action")).toHaveCount(3);
  }
  if(withPractice){
    const lostGroup=page.locator(".insight-criterion-group").filter({hasText:"Practical · Lost update"});
    await lostGroup.locator("summary").click();
    await expect(lostGroup.getByText("Needs practice",{exact:true})).toBeVisible();
    const unsafeGroup=page.locator(".insight-criterion-group").filter({hasText:"Practical · Unsafe publication"});
    await unsafeGroup.locator("summary").click();
    await expect(unsafeGroup.getByText("Not practised",{exact:true}).first()).toBeVisible();
    await unsafeGroup.getByRole("button",{name:"Practise again"}).click();
    await expect(page.getByRole("combobox",{name:"Exercise path"})).toContainText("Unsafe publication");
    await page.getByRole("navigation").getByRole("button",{name:"My progress"}).click();
    await expect(page.getByRole("heading",{name:"What to work on next"})).toBeVisible();
  }
  await page.getByRole("button",{name:"Read related note"}).first().click();
  await expect(page.locator(".note-reader")).toBeVisible();
  await page.getByRole("navigation").getByRole("button",{name:"My progress"}).click();
  await expect(page.getByRole("heading",{name:"What to work on next"})).toBeVisible();
  for (const width of [1280,360,320]){await page.setViewportSize({width,height:800});await noOverflow(page); if(width !== 320) await page.screenshot({path:`test-results/learner-progress-${width}.png`,fullPage:true});}
  // A second publication uses exactly the same approved-for-testing draft bytes,
  // not a fabricated new card revision. Original study history survives.
  const unfinished=await(await command(page,path+"/attempt",undefined,releaseId)).json();
  expect(unfinished.attempted).toBe(true);
  // Exercise creating and ending a session through the learner-facing controls.
  await page.setViewportSize({width:1280,height:900});
  await page.getByRole("navigation").getByRole("button",{name:"My study"}).click();
  await page.getByRole("button",{name:"Start study session"}).click();
  await expect(page.getByRole("heading",{name:"Active recall"})).toBeVisible();
  await page.getByRole("button",{name:"Back to my study"}).click();
  await page.getByRole("button",{name:"End session"}).click();
  await expect.poll(async()=> (await(await page.request.get("/api/v1/study/queue")).json()).queue.status).toBe("ABANDONED");
  const interrupted=await(await command(page,"/api/v1/study/queue",{mode:"mixed",planVersion:1,requestKey:crypto.randomUUID()},releaseId)).json();
  const interruptedPath="/api/v1/preview/learner/cards/"+interrupted.current.cardId;
  expect((await command(page,interruptedPath+"/attempt",undefined,releaseId,interrupted.id)).ok()).toBeTruthy();
  let interruptedRehearsal:any;
  if(withPractice) {
    const r=await command(page,practice,{requestKey:crypto.randomUUID(),mode:"lab",labPath:"unsafe-publication",releaseId});
    expect(r.ok()).toBeTruthy();interruptedRehearsal=await r.json();
    expect(interruptedRehearsal.current.running).toBe(true);
  }
  const publish={expectedVersion:1,requestKey:crypto.randomUUID(),reason:"Exercise atomic pointer switch"};
  const endpoint=ops+"/"+secondRelease.releaseId+"/publish";
  const [p1,p2]=await Promise.all([command(page,endpoint,publish),command(page,endpoint,publish)]);
  expect(p1.ok()).toBeTruthy();expect(p2.ok()).toBeTruthy();expect(await p1.json()).toEqual(await p2.json());
  expect((await command(page,endpoint,{...publish,reason:"Different reason"})).status()).toBe(409);
  expect((await command(page,path+"/attempt",undefined,releaseId)).status()).toBe(409);
  expect((await(await page.request.get("/api/v1/study/queue")).json()).queue.status).toBe("INVALIDATED");
  expect((await command(page,interruptedPath+"/attempt",undefined,secondRelease.releaseId,interrupted.id)).status()).toBe(409);
  if(withPractice){
    const updated=await rehearsal(page,interruptedRehearsal.session.id);
    expect(updated.session.status).toBe("INVALIDATED");expect(updated.current).toBeNull();expect(updated.debrief).toEqual([]);
    expect((await(await page.request.get(practice)).json()).available).toBe(false);
    expect((await rehearsalAction(page,interruptedRehearsal,"attempt")).status()).toBe(409);
    const oldLab=await rehearsal(page,completedLabId!);expect(oldLab.debrief).toEqual([]);
  }
  const newCard=await(await page.request.get("/api/v1/preview/cards/"+card.id)).json();
  expect(newCard.releaseId).toBe(secondRelease.releaseId);
  expect((await(await page.request.get(path+"/state",{headers:{"X-Content-Release":secondRelease.releaseId}})).json()).item).toBeNull();
  expect((await command(page,path+"/reveal",{itemId:unfinished.itemId},secondRelease.releaseId)).status()).toBe(404);
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(2);
  const replacement=await insights(page);expect(replacement.releaseId).toBe(secondRelease.releaseId);
  expect(replacement.practiceAvailable).toBe(false);expect(replacement.rehearsals).toEqual([]);
  expect(replacement.modules.reduce((n:number,m:any)=>n+m.reviewed,0)).toBe(2);
  expect((await command(page,ops+"/"+first.releaseId+"/rollback",{expectedVersion:1,requestKey:crypto.randomUUID(),reason:"Stale"})).status()).toBe(409);
  const revoke=await command(page,ops+"/"+secondRelease.releaseId+"/revoke",{expectedVersion:2,requestKey:crypto.randomUUID(),reason:"Exercise active revocation"});
  expect(revoke.ok()).toBeTruthy();expect((await revoke.json()).releaseId).toBeNull();
  expect((await page.request.get("/api/v1/preview/cards/"+card.id)).status()).toBe(404);
  const withdrawn=await insights(page);expect(withdrawn.releaseId).toBeNull();expect(withdrawn.modules).toEqual([]);
  expect(withdrawn.rehearsals).toEqual([]);expect(withdrawn.actions).toEqual([]);
  expect((await command(page,path+"/attempt",undefined,secondRelease.releaseId)).status()).toBe(404);
  expect((await page.request.get(storiesPath+"/"+storyId)).ok()).toBeTruthy();
  const hiddenBookmarks=await(await page.request.get("/api/v1/study/bookmarks")).json();
  expect(hiddenBookmarks).toHaveLength(2);expect(hiddenBookmarks.every((v:{label:string|null})=>v.label===null)).toBeTruthy();
  const rollback=await command(page,ops+"/"+first.releaseId+"/rollback",{expectedVersion:3,requestKey:crypto.randomUUID(),reason:"Restore earlier eligible release"});
  expect(rollback.ok()).toBeTruthy();
  expect((await command(page,ops+"/"+secondRelease.releaseId+"/rollback",{expectedVersion:4,requestKey:crypto.randomUUID(),reason:"Revoked target"})).status()).toBe(409);
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(2);
  if(withPractice){
    const r=await command(page,practice,{requestKey:crypto.randomUUID(),mode:"lab",labPath:"unsafe-publication",releaseId});
    expect(r.ok()).toBeTruthy();let resumed=await r.json();
    const attempted=await rehearsalAction(page,resumed,"attempt");expect(attempted.ok()).toBeTruthy();resumed=await attempted.json();
    expect(resumed.current.reference.expectedIndicators.map((x:any)=>x.id)).toEqual(["I01","I02","I03","I04","I05","I07","I09"]);
    // Leave a paused initial prompt for the file-free restart.
    expect((await rehearsalAction(page,resumed,"abandon")).ok()).toBeTruthy();
    const fresh=await command(page,practice,{requestKey:crypto.randomUUID(),mode:"mock",labPath:null,releaseId});
    expect(fresh.ok()).toBeTruthy();const freshDetail=await fresh.json();
    expect((await rehearsalAction(page,freshDetail,"pause")).ok()).toBeTruthy();
  }
  await page.getByRole("button",{name:"Sign out"}).click();
  await expect(page.getByRole("link",{name:"Sign in to continue"})).toBeVisible();
  expect((await page.request.get("/api/v1/progress")).status()).toBe(401);
});


test("published catalogue and review history remain readable after a file-free restart",async({page})=>{
  test.skip(process.env.EIM_TEST_RESTART_ONLY!=="true","Run against the same database after stopping and restarting without bundle paths");
  await login(page,"a");
  const cat=await(await page.request.get("/api/v1/preview/catalogue")).json();
  expect(cat.releaseVersion).toBe(firstVersion);
  expect(cat.noteCount).toBe(20);expect(cat.cardCount).toBe(26);
  const plan=await(await page.request.get("/api/v1/me/plan")).json();
  expect(plan).toEqual({pace:1,scope:"selected",moduleIds:["1.01"],version:1});
  expect(await(await page.request.get("/api/v1/study/bookmarks")).json()).toHaveLength(2);
  expect((await(await page.request.get("/api/v1/study/queue")).json()).queue.status).toBe("INVALIDATED");
  const items=await(await page.request.get("/api/v1/practice/stories")).json();
  expect(items).toHaveLength(1);expect(items[0].version).toBe(2);
  await page.getByRole("navigation").getByRole("button",{name:"Interview practice"}).click();
  await page.getByRole("button",{name:/Synthetic incident exercise/}).click();
  await expect(page.getByLabel("Reflection",{exact:true})).toHaveValue("Add a deterministic regression.");
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:"Delete story"}).click();
  await expect(page.getByText("Story deleted.",{exact:true})).toBeVisible();
  expect((await(await page.request.get("/api/v1/practice/stories/export")).json()).stories).toEqual([]);
  expect((await page.request.get("/api/v1/practice/stories/"+items[0].id)).status()).toBe(404);
  if(withPractice){
    const lib=await(await page.request.get(practice)).json();expect(lib.available).toBe(true);
    const active=lib.sessions.find((x:any)=>x.status==="ACTIVE");
    expect(active.mode).toBe("mock");
    const saved=await rehearsal(page,active.id);expect(saved.current.running).toBe(false);expect(saved.current.reference).toBeNull();
    expect(lib.sessions.some((x:any)=>x.status==="INVALIDATED")).toBeTruthy();
    const complete=lib.sessions.find((x:any)=>x.mode==="lab"&&x.status==="COMPLETE");
    expect((await rehearsal(page,complete.id)).debrief.map((x:any)=>x.id)).toEqual(["reference-guide","reference-code"]);
    await page.getByRole("navigation").getByRole("button",{name:"Labs & mocks"}).click();
    await page.getByRole("button",{name:"Resume rehearsal"}).click();
    await expect(page.getByRole("button",{name:"Resume timer"})).toBeVisible();
    page.once("dialog",d=>d.accept());
    await page.getByRole("button",{name:"End rehearsal"}).click();
    await expect(page.getByRole("heading",{name:"Saved rehearsal"})).toBeVisible();
    expect((await rehearsal(page,active.id)).session.status).toBe("ABANDONED");
  }
  const progress=await(await page.request.get("/api/v1/progress")).json();
  expect(progress.totalReviews).toBe(2);expect(progress.reviewed).toBe(2);
  const persisted=await insights(page);
  expect(persisted.modules.reduce((n:number,m:any)=>n+m.reviewed,0)).toBe(2);
  if(withPractice){
    expect(status(group(persisted,"P01-M01-VERIFY-002","lost-update"),"I01")).toBe("needs-practice");
    expect(status(group(persisted,"P01-M01-VERIFY-002","unsafe-publication"),"I01")).toBe("not-practised");
    expect(status(group(persisted,"P01-M01-CONCEPT-001"),"I01")).toBe("self-observed");
  }
  const ops=await(await page.request.get("/api/v1/ops/releases")).json();
  expect(ops.publication.version).toBe(4);
  expect(ops.releases.filter((r:{revoked:boolean})=>r.revoked)).toHaveLength(1);
  await expect(page.getByText(new RegExp("Release "+firstVersion))).toBeVisible();
});

// This probe runs after the restart scenario has deliberately deleted the story
// and ended the active rehearsal. It must not mutate a restored snapshot.
test("post-lifecycle recovery preserves progress and does not resurrect deleted stories",async({page})=>{
  test.skip(process.env.EIM_TEST_RESTORED_ONLY!=="true","Run against a disposable restored database after the restart scenario");
  await login(page,"a");
  const cat=await(await page.request.get("/api/v1/preview/catalogue")).json();
  expect(cat.releaseVersion).toBe(firstVersion);
  expect(cat.noteCount).toBe(20);expect(cat.cardCount).toBe(26);
  expect(await(await page.request.get("/api/v1/me/plan")).json()).toEqual({pace:1,scope:"selected",moduleIds:["1.01"],version:1});
  expect(await(await page.request.get("/api/v1/study/bookmarks")).json()).toHaveLength(2);
  expect((await(await page.request.get("/api/v1/study/queue")).json()).queue.status).toBe("INVALIDATED");
  expect(await(await page.request.get("/api/v1/practice/stories")).json()).toEqual([]);
  expect((await(await page.request.get("/api/v1/practice/stories/export")).json()).stories).toEqual([]);
  const progress=await(await page.request.get("/api/v1/progress")).json();
  expect(progress.totalReviews).toBe(2);expect(progress.reviewed).toBe(2);
  const persisted=await insights(page);
  expect(persisted.modules.reduce((n:number,m:any)=>n+m.reviewed,0)).toBe(2);
  if(withPractice){
    const lib=await(await page.request.get(practice)).json();
    expect(lib.available).toBe(true);
    expect(lib.sessions.some((x:any)=>x.mode==="mock"&&x.status==="ABANDONED")).toBeTruthy();
    expect(lib.sessions.some((x:any)=>x.status==="ACTIVE")).toBeFalsy();
    expect(lib.sessions.some((x:any)=>x.status==="INVALIDATED")).toBeTruthy();
    const complete=lib.sessions.find((x:any)=>x.mode==="lab"&&x.status==="COMPLETE");
    expect((await rehearsal(page,complete.id)).debrief.map((x:any)=>x.id)).toEqual(["reference-guide","reference-code"]);
    expect(status(group(persisted,"P01-M01-VERIFY-002","lost-update"),"I01")).toBe("needs-practice");
  }
  const ops=await(await page.request.get("/api/v1/ops/releases")).json();
  expect(ops.publication.version).toBe(4);
  expect(ops.releases.filter((r:{revoked:boolean})=>r.revoked)).toHaveLength(1);
});
