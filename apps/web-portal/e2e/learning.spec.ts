import { test, expect, type Page } from "@playwright/test";

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
}

test("real snapshot: browse, read, attempt, consult, reveal", async ({ page }) => {
  const faults: string[] = [];
  page.on("pageerror", e => faults.push(e.message));
  const mobile = page.viewportSize()!.width < 768;
  await page.goto("/");
  await expect(page.getByText("Learning notes", { exact: true })).toBeVisible();
  await expect(page.getByText("20", { exact: true })).toBeVisible();
  await expect(page.getByText("26", { exact: true })).toBeVisible();
  await noOverflow(page);
  await page.getByRole("button", { name: "Explore curriculum" }).click();
  await page.getByRole("textbox", { name: "Search modules" }).fill("1.02");
  await expect(page.getByText("1 module", { exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Search modules" }).clear();
  await page.getByLabel("Available preview only").uncheck();
  await expect(page.getByText("68 modules", { exact: true })).toBeVisible();
  await page.getByLabel("Available preview only").check();
  await page.getByRole("button", { name: "Explore module" }).first().click();
  await expect(page.getByRole("heading", { name: "Java Memory Model and safe publication" })).toBeVisible();
  await page.locator(".lesson-list button").first().click();
  await expect(page.getByRole("heading", { name: "Why it matters" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "When to use it" })).toBeVisible();
  await noOverflow(page);
  await page.getByRole("button", { name: "Back to module" }).click();
  await page.getByRole("button", { name: "Flashcards (12)" }).click();
  await page.locator(".lesson-list button").first().click();
  await expect(page.getByRole("heading", { name: "Active recall" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Reference answer" })).toHaveCount(0);
  await page.getByRole("button", { name: "I've attempted this" }).click();
  await expect(page.getByRole("button", { name: "Reveal answer" })).toBeVisible();
  await page.locator(".related button").first().click();
  await expect(page.getByText("Assisted rehearsal", { exact: true })).toBeVisible();
  await expect(page.locator(".consult-box h3")).toBeVisible();
  await page.getByRole("button", { name: "Return to question" }).click();
  await page.getByRole("button", { name: "Reveal answer" }).click();
  await expect(page.getByRole("heading", { name: "Reference answer" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Expected indicators" })).toBeVisible();
  await noOverflow(page);
  await page.getByRole("button", { name: "Practise again" }).click();
  await expect(page.getByRole("heading", { name: "Reference answer" })).toHaveCount(0);
  if (mobile) await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation").getByRole("button", { name: "System status" }).click();
  await expect(page.getByText("Connected", { exact: true })).toBeVisible();
  await expect(page.getByText("Disabled", { exact: true })).toBeVisible();
  await noOverflow(page);
  expect(faults).toEqual([]);
});

test("API separates answer from prompt and enforces session and card", async ({ request, playwright }) => {
  const catalogue = await (await request.get("/api/v1/preview/catalogue")).json();
  expect(catalogue.modules).toHaveLength(68);
  expect(catalogue.noteCount).toBe(20);
  expect(catalogue.cardCount).toBe(26);
  const module = await (await request.get("/api/v1/preview/modules/1.01")).json();
  const [first, second] = module.cards;
  const path = "/api/v1/preview/cards/" + first.id;
  const response = await request.get(path);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const prompt = await response.json();
  expect(prompt).not.toHaveProperty("recallAnswer");
  expect(prompt).not.toHaveProperty("answerFramework");
  expect(prompt).not.toHaveProperty("expectedIndicators");
  expect((await request.post(path + "/reveal", { data: { attemptId: "wrong" } })).status()).toBe(409);
  expect((await request.post(path + "/attempt", { headers: { Origin: "https://outside.example" } })).status()).toBe(403);
  const attempt = await (await request.post(path + "/attempt")).json();
  expect((await request.post("/api/v1/preview/cards/" + second.id + "/reveal", { data: attempt })).status()).toBe(409);
  const other = await playwright.request.newContext({ baseURL: "http://127.0.0.1:4173" });
  try {
    expect((await other.post(path + "/reveal", { data: attempt })).status()).toBe(409);
  } finally { await other.dispose(); }
  const answer = await request.post(path + "/reveal", { data: attempt });
  expect(answer.ok()).toBeTruthy();
  expect((await answer.json()).expectedIndicators.length).toBeGreaterThan(0);
  expect((await request.get("/api/v1/preview/modules/1.03")).status()).toBe(404);
  expect((await request.get("/api/v1/catalogue")).status()).toBe(404);
});
