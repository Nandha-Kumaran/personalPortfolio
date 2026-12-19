// @ts-check
const { test, expect } = require("@playwright/test");
const { createHash } = require("crypto");

// Words that must never appear on the site, stored as SHA-256 so the list itself stays private.
// To add one: node -e 'console.log(require("crypto").createHash("sha256").update("word").digest("hex"))'
const PRIVATE_WORDS = [
  { length: 5, sha256: "954d457a7a9d956481b90e6b30a4bc101ec6120d4e63866b761be906ea13c7d1" },
  { length: 7, sha256: "401b26777c4093b2ce3a8543b2c7613386bd88364560eeb41fee5be89e0c3d54" },
  { length: 7, sha256: "5b5c6b9261817b605304ee4c4dc7980c36a6fec675f98cec8434e96914335498" },
];

/** Returns the private words found in `text`, also inside longer tokens such as URLs or emails. */
function privateWordsIn(text, words = PRIVATE_WORDS) {
  const found = new Set();
  const tokens = new Set(text.toLowerCase().match(/[a-z0-9]+/g) || []);
  for (const token of tokens) {
    for (const { length, sha256 } of words) {
      for (let i = 0; i + length <= token.length; i++) {
        const part = token.slice(i, i + length);
        if (createHash("sha256").update(part).digest("hex") === sha256) found.add(part);
      }
    }
  }
  return [...found];
}

test.describe("portfolio", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("reads Nandha Kumar, Senior Software Engineer @ Wipro, with a working LinkedIn link", async ({ page }) => {
    await expect(page).toHaveTitle("Nandha Kumar · Senior Software Engineer @ Wipro");
    await expect(page.locator(".hero-name")).toHaveText("Nandha Kumar");
    await expect(page.locator(".hero-title")).toHaveText("Senior Software Engineer @ Wipro");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/^Nandha Kumar\s+Senior Software Engineer\s+@\s*Wipro$/);
    const linkedin = page.locator('.hero [data-link="linkedin"]');
    await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/nandhasurya/");
  });

  test("links to GitHub next to LinkedIn, in the hero and the contact block", async ({ page }) => {
    for (const where of [".hero", ".contact"]) {
      const github = page.locator(`${where} [data-link="github"]`);
      await expect(github).toHaveAttribute("href", "https://github.com/Nandha-Kumaran");
      // Placed right after the LinkedIn link.
      expect(await github.evaluate((el) => el.previousElementSibling.getAttribute("data-link"))).toBe("linkedin");
    }
  });

  test("experience is counted from January 2023 at Wipro", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 19));
    await page.goto("/");
    await expect(page.locator("#glance")).toContainText("3 years 11 months");
    await page.clock.setFixedTime(new Date(2027, 0, 2));
    await page.reload();
    await expect(page.locator("#glance")).toContainText("4 years");
    await expect(page.locator("#glance")).not.toContainText("month");
  });

  test("without JavaScript the experience still reads correctly", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const noJs = await context.newPage();
    await noJs.goto("http://localhost:4173/");
    await expect(noJs.locator("#glance")).toContainText("Since January 2023");
    await context.close();
  });

  test("renders every fact group from the master profile", async ({ page }) => {
    const p = await page.evaluate(() => ({
      projects: window.PROFILE.projects.map((x) => x.id),
      timeline: window.PROFILE.experience.length + window.PROFILE.education.length,
      skills: window.PROFILE.skills.length,
      achievements: window.PROFILE.achievements.length,
      glance: window.PROFILE.person.glance.length,
      roles: window.PROFILE.person.roles.length,
    }));
    for (const id of p.projects) await expect(page.locator(`#project-${id}`)).toBeAttached();
    await expect(page.locator("#timeline > li")).toHaveCount(p.timeline);
    await expect(page.locator(".skill-group")).toHaveCount(p.skills);
    await expect(page.locator(".achievement")).toHaveCount(p.achievements);
    await expect(page.locator("#glance > div")).toHaveCount(p.glance);
    await expect(page.locator("#roles > li")).toHaveCount(p.roles);
    await expect(page.locator("body")).not.toContainText("{experience");
  });

  test("links that aren't filled in are hidden, never shown as dead buttons", async ({ page }) => {
    const links = await page.evaluate(() => window.PROFILE.person.links);
    for (const [key, url] of Object.entries(links)) {
      if (!url) await expect(page.locator(`[data-link="${key}"]`)).toHaveCount(0);
    }
    for (const a of await page.locator("a").all()) await expect(a).toHaveAttribute("href", /.+/);
  });

  test("has no horizontal scroll", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("stays short", async ({ page }, testInfo) => {
    // About 5 screens on a laptop and 9 on a phone, achievements included.
    const limit = testInfo.project.name === "mobile" ? 8000 : 4800;
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThanOrEqual(limit);
  });

  test("both colour versions apply: light, and charcoal", async ({ page }) => {
    const backgrounds = new Set();
    for (const palette of ["light", "dark"]) {
      await page.evaluate((p) => document.documentElement.setAttribute("data-palette", p), palette);
      backgrounds.add(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()));
    }
    expect(backgrounds.size).toBe(2);
  });

  test("footer shows the local time in India", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-05T18:12:00Z"));
    await page.goto("/");
    await expect(page.locator("#clock")).toHaveText("Local time in India · 11:42 PM IST");
  });

  test("tools ticker lists each tool once for screen readers", async ({ page }) => {
    const visible = page.locator("#ticker ul:not([aria-hidden]) li");
    await expect(visible.first()).toHaveText("Playwright");
    const names = await visible.allTextContents();
    expect(new Set(names).size).toBe(names.length);
  });

  test("experience maths", async ({ page }) => {
    const r = await page.evaluate(() => {
      const E = window.Experience;
      const dec2026 = new Date(2026, 11, 5);
      return {
        months: E.monthsSince("2022-09", dec2026),
        long: E.long(51), exact: E.long(48), singular: E.long(13), young: E.long(0),
        missing: E.monthsSince("", dec2026), future: E.monthsSince("2030-01", dec2026), bad: E.monthsSince("2022-13", dec2026),
      };
    });
    expect(r).toEqual({
      months: 51, long: "4 years 3 months", exact: "4 years", singular: "1 year 1 month", young: "Under a month",
      missing: null, future: null, bad: null,
    });
  });

  test("experience updates itself as the months pass", async ({ page }) => {
    // Serve the profile with a known start month, then load the page on two different dates.
    await page.route("**/data/profile.js", async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/start: "[^"]*"/, 'start: "2022-09"');
      await route.fulfill({ response: res, body });
    });
    await page.clock.setFixedTime(new Date(2026, 11, 5));
    await page.goto("/");
    await expect(page.locator("#glance")).toContainText("4 years 3 months");
    await page.clock.setFixedTime(new Date(2027, 5, 5));
    await page.reload();
    await expect(page.locator("#glance")).toContainText("4 years 9 months");
  });

  test("achievements lead with the regression result, drawn to scale", async ({ page }) => {
    const featured = page.locator(".achievement.is-featured");
    await expect(featured).toContainText("Helped cut regression time nearly in half");
    await expect(featured.getByRole("img")).toHaveAccessibleName(
      "Approximate regression execution time: about 15 days before, 8 days after, about 47% less."
    );
    // Wait for the cards to slide in and the bars to finish growing, then compare their lengths: 8 of 15 days.
    await featured.scrollIntoViewIfNeeded();
    await expect(page.locator("#achievements .shelf")).not.toHaveClass(/reveal/, { timeout: 8000 });
    const [before, after] = await featured.locator(".bar").evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().width));
    expect(after / before).toBeCloseTo(8 / 15, 2);
    // Every other card points to its project (or the role) further down.
    for (const href of await page.locator(".ach-link").evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
      await expect(page.locator(href)).toBeAttached();
    }
  });

  test("the achievements shelf scrolls sideways with its arrow buttons", async ({ page }) => {
    const track = page.locator("#achievement-grid");
    const prev = page.getByRole("button", { name: "Previous achievements" });
    const next = page.getByRole("button", { name: "Next achievements" });
    await track.scrollIntoViewIfNeeded();
    await expect(prev).toBeDisabled();
    await next.click();
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await expect(prev).toBeEnabled();
    await track.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
    await expect(next).toBeDisabled();
    // The last card can be reached in full.
    const [last, box] = await Promise.all([
      page.locator(".achievement").last().evaluate((el) => el.getBoundingClientRect().right),
      track.evaluate((el) => el.getBoundingClientRect().right),
    ]);
    expect(last).toBeLessThanOrEqual(box);
  });

  test("the contact block always has one solid button", async ({ page }) => {
    // Until an email is set, LinkedIn takes the place of the "Email me" button.
    await expect(page.locator(".contact .cta-row .btn:not(.btn-ghost)")).toHaveCount(1);
  });

  test("awards and certifications appear only once they're filled in", async ({ page }) => {
    await expect(page.locator("#recognition")).toHaveCount(0);
    await page.route("**/data/profile.js", async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace("awards: [],", 'awards: [{ title: "Example award", by: "Example team", year: "2025" }],');
      await route.fulfill({ response: res, body });
    });
    await page.reload();
    await expect(page.locator(".recog")).toHaveCount(1);
    await expect(page.locator(".recog")).toContainText("Example award");
    await expect(page.locator(".recog")).toContainText("Example team · 2025");
  });

  test("scrolling through reveals every block and keeps headings readable", async ({ page }) => {
    // Headlines are split into words for the animation; assistive tech still gets the plain sentence.
    await expect(page.getByRole("heading", { level: 2, name: "Achievements. What I've delivered.", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "AI does the repetitive work. Engineers make the calls.", exact: true })).toBeVisible();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 300) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(60);
    }
    await expect(page.locator(".reveal:not(.in)")).toHaveCount(0);
  });

  test("the nav underlines the section in view", async ({ page }) => {
    await page.evaluate(() => document.getElementById("skills").scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(page.locator('.nav-links a[href="#skills"]')).toHaveAttribute("aria-current", "true");
    await expect(page.locator(".nav")).toHaveClass(/is-scrolled/);
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });
    test("everything is shown at once, without animation", async ({ page }) => {
      await expect(page.locator(".reveal")).toHaveCount(0);
      await expect(page.locator("h2 .words")).toHaveCount(0);
      await expect(page.locator(".hero-name")).toHaveCSS("animation-name", "none");
    });
  });

  test("page and links never contain a private word", async ({ page }) => {
    expect(privateWordsIn(await page.content())).toEqual([]);
  });

  test("llms.txt is served and never contains a private word", async ({ request }) => {
    const res = await request.get("/llms.txt");
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body).toContain("Nandha Kumar");
    expect(privateWordsIn(body)).toEqual([]);
  });

  test("the private-word check catches a word inside URLs and emails", async () => {
    // Guards the guard with a harmless canary word, so a broken check can't pass silently.
    const canary = [{ length: 6, sha256: createHash("sha256").update("canary").digest("hex") }];
    expect(privateWordsIn('<a href="https://canary-app.dev">Canary</a>', canary)).toEqual(["canary"]);
    expect(privateWordsIn("mail: hellocanaryteam@example.com", canary)).toEqual(["canary"]);
    expect(privateWordsIn("nothing to see here", canary)).toEqual([]);
    expect(PRIVATE_WORDS.every((w) => /^[0-9a-f]{64}$/.test(w.sha256) && w.length > 0)).toBe(true);
  });

  // Release gate: run with RELEASE=1 before going public. Fails until the
  // recruiter email, the CV and the career start month are filled in.
  test("ready to publish (release gate)", async ({ page, request }) => {
    test.skip(!process.env.RELEASE, "Set RELEASE=1 to enforce before launch");
    const person = await page.evaluate(() => window.PROFILE.person);
    expect(person.links.email, "links.email in data/profile.js").toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(person.links.resume, "links.resume in data/profile.js").toBeTruthy();
    expect((await request.get("/" + person.links.resume)).ok(), "CV file is missing").toBeTruthy();
    expect(person.career.start, "career.start in data/profile.js").toMatch(/^\d{4}-\d{2}$/);
  });
});
