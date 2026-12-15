import { test, expect } from "@playwright/test";
import { sceneDpr, stageMask } from "../src/lib/scenePerformance";
import { locateJourney } from "../src/lib/journey";

test("scene budget starts with one region and keeps adjacent transitions", () => {
  expect(stageMask(0)).toBe(1);
  expect(stageMask(0.66)).toBe(3);
  expect(stageMask(5)).toBe(48);
  expect(sceneDpr(false, false, true)).toBe(0.85);
  expect(sceneDpr(false, true, false)).toBe(0.65);
  expect(sceneDpr(true, false, false)).toEqual([1, 1.5]);
});

test("unequal section heights drive the correct scene and preserve reading time", () => {
  const anchors = [0, 900, 1200, 2250, 4400, 5900];
  expect(locateJourney(2500, anchors)).toEqual({ section: 3, progress: 0.6 });
  expect(locateJourney(4100, anchors).progress).toBeGreaterThan(0.6);
  expect(locateJourney(4400, anchors)).toEqual({ section: 4, progress: 0.8 });
  expect(locateJourney(8000, anchors)).toEqual({ section: 5, progress: 1 });
});

test("desktop navigation follows actual sections and expertise tabs support arrow keys", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.locator(".desktop-nav").getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page.locator(".desktop-nav a[aria-current='location']")).toHaveText("Projects");
  expect(await page.locator("#projects").evaluate((el) => Math.abs(el.getBoundingClientRect().top - 96))).toBeLessThan(4);
  await page.locator(".desktop-nav").getByRole("link", { name: "Expertise" }).click();
  await page.getByRole("tab", { name: "AI Engineering", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Robotics", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(page.getByRole("tabpanel")).toContainText("exact physical simulation");
});

for (const width of [360, 390, 768]) {
  test(`mobile navigation and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/uz");
    // The default Auto tier retains 3D on narrow viewports.
    await expect(page.locator(".quality-menu summary")).toContainText("Avto");
    await expect(page.locator("[data-3d-tier]")).toHaveAttribute("data-3d-tier", /balanced|compact/);
    await expect(page.locator("canvas")).toHaveCount(1);
    await expect(page.locator(".desktop-nav")).toBeHidden();
    await page.locator(".mobile-menu summary").click();
    await page.locator(".mobile-menu nav").getByRole("link", { name: "Loyihalar", exact: true }).click();
    await expect(page.locator(".mobile-menu")).not.toHaveAttribute("open", "");
    await expect(page).toHaveURL(/#projects$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button", { name: /TARS/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const box = await page.getByRole("dialog").boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByRole("button", { name: /TARS/ })).toBeFocused();
  });
}

test("project pages, locale switching, draft filtering and missing slugs", async ({ page, request }) => {
  for (const slug of ["chaqimchi-ai", "robototexnika-talim", "interstellar-portfolio"]) {
    await page.goto(`/en/projects/${slug}`);
    await expect(page.getByRole("heading", { name: "My involvement" })).toBeVisible();
    await page.getByRole("link", { name: "O‘zbekcha" }).click();
    await expect(page).toHaveURL(`/uz/projects/${slug}`);
    await expect(page.getByRole("heading", { name: "Mening hissam" })).toBeVisible();
  }
  expect((await request.get("/uz/projects/missing")).status()).toBe(404);
  expect((await request.get("/uz/blog/birinchi-robot")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/en/projects/chaqimchi-ai");
  expect(sitemap).not.toContain("birinchi-robot");
  await page.goto("/en/blog");
  await expect(page.getByText("No posts yet.")).toBeVisible();
});

test("chat errors retry without duplicating messages and restore focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let calls = 0;
  const payloads: unknown[] = [];
  await page.route("**/api/chat", async (route) => {
    calls++; payloads.push(route.request().postDataJSON());
    await route.fulfill({ status: calls === 1 ? 429 : 200, json: calls === 1 ? { error: "rate_limited" } : { reply: "AI, robotics and physics." } });
  });
  await page.goto("/en");
  await page.getByRole("button", { name: /TARS/ }).click();
  await page.getByRole("textbox", { name: "Message to TARS" }).fill("What do you do?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Too many requests");
  await page.getByRole("button", { name: /Try again/ }).click();
  await expect(page.getByRole("log")).toContainText("AI, robotics and physics.");
  expect(payloads[0]).toEqual(payloads[1]);
  await expect(page.locator(".chat-user")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /TARS/ })).toBeFocused();
});

test("microphone denial leaves text chat available", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", { value: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) });
  });
  await page.goto("/en");
  await page.getByRole("button", { name: /TARS/ }).click();
  await page.getByRole("button", { name: "Start recording" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("permission was denied");
  await expect(page.getByRole("textbox", { name: "Message to TARS" })).toBeEnabled();
});

test("3D compiles, quality persists and context loss keeps content accessible", async ({ page }) => {
  // Software WebGL (SwiftShader) is slow; give the full scene time and pin High quality so the
  // auto performance guard cannot hide the canvas mid-test.
  test.setTimeout(90_000);
  await page.addInitScript(() => { try { if (!localStorage.getItem("endurance-quality-v1")) localStorage.setItem("endurance-quality-v1", "high"); } catch {} });
  await page.setViewportSize({ width: 1024, height: 720 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (/THREE.WebGLProgram|VALIDATE_STATUS|Shader Error|\[models\]/.test(message.text())) errors.push(message.text()); });
  const models = new Map<string, number>();
  page.on("response", (response) => { const match = response.url().match(/\/models\/([\w-]+\.glb)$/); if (match) models.set(match[1], response.status()); });
  await page.goto("/en");
  await expect(page.locator("canvas"), errors.join("\n")).toHaveCount(1, { timeout: 18_000 });
  await page.waitForTimeout(1800);
  for (const section of ["passage", "expertise", "projects", "education", "contact"]) {
    await page.locator(`#${section}`).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1100);
  }
  expect(errors).toEqual([]);
  for (const file of ["endurance.glb", "ranger.glb", "tars.glb", "saturn.glb"]) expect(models.get(file), file).toBe(200);
  await page.locator("canvas").evaluate((el) => el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".scene-notice")).toBeVisible();
  await page.locator(".quality-menu summary").click();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await page.reload();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".quality-menu summary")).toContainText("Light");
});

test("reduced motion keeps each chapter illustrated without a 3D canvas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/uz");
  await expect(page.locator(".quality-menu summary")).toContainText("Avto");
  await expect(page.locator(".cosmic-backdrop")).toHaveAttribute("data-chapter", "gargantua");
  await page.locator(".scroll-cue").click();
  await expect(page).toHaveURL(/#passage$/);
  await expect(page.locator(".cosmic-backdrop")).toHaveAttribute("data-chapter", "passage");
  for (const [id, art] of [["expertise", "miller"], ["projects", "mann"], ["education", "edmunds"], ["contact", "tesseract"]]) {
    await page.locator(`#${id}`).evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    const backdrop = page.locator(".cosmic-backdrop");
    await expect(backdrop).toHaveAttribute("data-chapter", art);
    await expect(backdrop).toHaveCSS("background-image", new RegExp(`/images/world/${art}\\.svg`));
  }
  await expect(page.locator("canvas")).toHaveCount(0);
});
