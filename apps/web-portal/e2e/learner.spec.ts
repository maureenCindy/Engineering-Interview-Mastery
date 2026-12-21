import {test,expect,type Page} from "@playwright/test";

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
  await login(page,"a");
  expect((await page.request.get("/api/v1/preview/catalogue")).status()).toBe(404);
  const ops="/api/v1/ops/releases";
  const staged=await(await page.request.get(ops)).json();
  expect(staged.publication.version).toBe(0);
  expect(staged.releases).toHaveLength(2);
  const first=staged.releases.find((r:{versionLabel:string})=>r.versionLabel==="dev-2026-12-19");
  const secondRelease=staged.releases.find((r:{versionLabel:string})=>r.versionLabel==="dev-2026-12-19-b");
  const releaseId=first.releaseId;
  await page.getByRole("navigation").getByRole("button",{name:"Publishing"}).click();
  await expect(page.getByRole("heading",{name:"Publishing",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Preview",exact:true}).first().click();
  await expect(page.getByText("20 learning notes · 26 flashcards")).toBeVisible();
  for (const width of [1280,360,320]) {await page.setViewportSize({width,height:800});await noOverflow(page);if(width!==320) await page.screenshot({path:`test-results/publishing-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1280,height:900});
  const firstRow=page.locator(".release-row").filter({has:page.getByRole("heading",{name:"dev-2026-12-19",exact:true})});
  await firstRow.getByRole("button",{name:"Publish",exact:true}).click();
  await page.getByLabel("Reason for change").fill("Development test: initial snapshot");
  await page.getByRole("button",{name:"Confirm publish"}).click();
  await expect.poll(async()=> (await(await page.request.get(ops)).json()).publication.releaseId).toBe(releaseId);
  await page.getByRole("navigation").getByRole("button",{name:"Overview"}).click();
  await expect(page.getByRole("heading",{name:/Welcome, /})).toBeVisible();
  const activeCatalogue=await(await page.request.get("/api/v1/preview/catalogue")).json();
  expect(activeCatalogue.releaseVersion).toBe("dev-2026-12-19");
  const original=await (await page.request.get("/api/v1/progress")).json();
  expect(original.reviewed).toBe(0);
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
    expect(await(await otherPage.request.get("/api/v1/study/bookmarks")).json()).toEqual([]);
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
  const publish={expectedVersion:1,requestKey:crypto.randomUUID(),reason:"Exercise atomic pointer switch"};
  const endpoint=ops+"/"+secondRelease.releaseId+"/publish";
  const [p1,p2]=await Promise.all([command(page,endpoint,publish),command(page,endpoint,publish)]);
  expect(p1.ok()).toBeTruthy();expect(p2.ok()).toBeTruthy();expect(await p1.json()).toEqual(await p2.json());
  expect((await command(page,endpoint,{...publish,reason:"Different reason"})).status()).toBe(409);
  expect((await command(page,path+"/attempt",undefined,releaseId)).status()).toBe(409);
  expect((await(await page.request.get("/api/v1/study/queue")).json()).queue.status).toBe("INVALIDATED");
  expect((await command(page,interruptedPath+"/attempt",undefined,secondRelease.releaseId,interrupted.id)).status()).toBe(409);
  const newCard=await(await page.request.get("/api/v1/preview/cards/"+card.id)).json();
  expect(newCard.releaseId).toBe(secondRelease.releaseId);
  expect((await(await page.request.get(path+"/state",{headers:{"X-Content-Release":secondRelease.releaseId}})).json()).item).toBeNull();
  expect((await command(page,path+"/reveal",{itemId:unfinished.itemId},secondRelease.releaseId)).status()).toBe(404);
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(2);
  expect((await command(page,ops+"/"+first.releaseId+"/rollback",{expectedVersion:1,requestKey:crypto.randomUUID(),reason:"Stale"})).status()).toBe(409);
  const revoke=await command(page,ops+"/"+secondRelease.releaseId+"/revoke",{expectedVersion:2,requestKey:crypto.randomUUID(),reason:"Exercise active revocation"});
  expect(revoke.ok()).toBeTruthy();expect((await revoke.json()).releaseId).toBeNull();
  expect((await page.request.get("/api/v1/preview/cards/"+card.id)).status()).toBe(404);
  expect((await command(page,path+"/attempt",undefined,secondRelease.releaseId)).status()).toBe(404);
  expect((await page.request.get(storiesPath+"/"+storyId)).ok()).toBeTruthy();
  const hiddenBookmarks=await(await page.request.get("/api/v1/study/bookmarks")).json();
  expect(hiddenBookmarks).toHaveLength(2);expect(hiddenBookmarks.every((v:{label:string|null})=>v.label===null)).toBeTruthy();
  const rollback=await command(page,ops+"/"+first.releaseId+"/rollback",{expectedVersion:3,requestKey:crypto.randomUUID(),reason:"Restore earlier eligible release"});
  expect(rollback.ok()).toBeTruthy();
  expect((await command(page,ops+"/"+secondRelease.releaseId+"/rollback",{expectedVersion:4,requestKey:crypto.randomUUID(),reason:"Revoked target"})).status()).toBe(409);
  expect((await(await page.request.get("/api/v1/progress")).json()).reviewed).toBe(2);
  await page.getByRole("button",{name:"Sign out"}).click();
  await expect(page.getByRole("link",{name:"Sign in to continue"})).toBeVisible();
  expect((await page.request.get("/api/v1/progress")).status()).toBe(401);
});


test("published catalogue and review history remain readable after a file-free restart",async({page})=>{
  test.skip(process.env.EIM_TEST_RESTART_ONLY!=="true","Run against the same database after stopping and restarting without bundle paths");
  await login(page,"a");
  const cat=await(await page.request.get("/api/v1/preview/catalogue")).json();
  expect(cat.releaseVersion).toBe("dev-2026-12-19");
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
  const progress=await(await page.request.get("/api/v1/progress")).json();
  expect(progress.totalReviews).toBe(2);expect(progress.reviewed).toBe(2);
  const ops=await(await page.request.get("/api/v1/ops/releases")).json();
  expect(ops.publication.version).toBe(4);
  expect(ops.releases.filter((r:{revoked:boolean})=>r.revoked)).toHaveLength(1);
  await expect(page.getByText(/Release dev-2026-12-19/)).toBeVisible();
});
