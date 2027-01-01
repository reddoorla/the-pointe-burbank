import { createClient } from "@prismicio/client";
import { expect, test, type Locator, type Page } from "@playwright/test";

// The frozen home page's repairs to live's layout, checked as rendered
// (src/lib/frozen-page/enhance.ts FROZEN_ENHANCE_CSS; matching/LEDGER.md has
// each one's measurement against live). Each assertion is the visible outcome,
// not the rule's text, so a rule that is present but outranked still fails.
//
// The tests that hold live's own numbers (an offset, a weight, a colour) are
// untagged: they were written to match live, and a design change may move them.

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/");
}

test("the starter's base styles stay off the frozen page", async ({ page }) => {
  await open(page, 1280);
  const got = await page.evaluate(() => {
    const html = getComputedStyle(document.documentElement);
    const link = document.querySelector("#page-content a")!;
    return {
      gutter: html.scrollbarGutter,
      lineHeight: html.lineHeight,
      // Tailwind's preflight sets `a{text-decoration:inherit}`; live's links
      // keep the browser's underline.
      underline: getComputedStyle(link).textDecorationLine,
    };
  });
  expect(got).toEqual({ gutter: "auto", lineHeight: "normal", underline: "underline" });
});

/** Resize, then wait two frames: right after `setViewportSize`, a measurement
 *  can read a layout part-way through the change (a 320px column at 344px wide
 *  was read on 12-15), which a visitor never sees. */
async function resize(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
}

/** How far `selector`'s text runs past its column or the screen, in px. */
const overrun = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)!;
    const r = document.createRange();
    r.selectNodeContents(el);
    const text = r.getBoundingClientRect();
    const col = el.closest(".block-content")!.getBoundingClientRect();
    return Math.max(text.right - col.right, text.right - document.documentElement.clientWidth);
  }, selector);

test(
  '"distinguished" fits a phone screen from 320px, and the page never scrolls sideways',
  { tag: "@smoke" },
  async ({ page }) => {
    // Live, 12-15: 16px of sideways scroll at 320, down to 1px at 335.
    await open(page, 320);
    for (let w = 320; w <= 400; w += 5) {
      await resize(page, w);
      expect(await overrun(page, "#page-block-2 .block-subtitle"), `at ${w}px`).toBeLessThanOrEqual(
        0,
      );
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sideways, `sideways scroll at ${w}px`).toBe(0);
    }
  },
);

test(
  '"entertainment." stays inside its column from 700 to 780px',
  { tag: "@smoke" },
  async ({ page }) => {
    // Live, 12-15: 7px past its column at 701, down to 1px at 726.
    await open(page, 780);
    for (let w = 700; w <= 780; w += 2) {
      await resize(page, w);
      expect(
        await overrun(page, "#page-block-12-item-0-item-0 .text14"),
        `at ${w}px`,
      ).toBeLessThanOrEqual(0);
    }
  },
);

test(
  "the gallery's arrows show at every width, as live's overlay arrows do",
  { tag: "@smoke" },
  async ({ page }) => {
    for (const width of [390, 900, 1280]) {
      await open(page, width);
      const shown = await page.evaluate(() =>
        ["#page-block-8-left", "#page-block-8-right"].map(
          (s) => getComputedStyle(document.querySelector(s)!).display !== "none",
        ),
      );
      expect(shown, `${width}px`).toEqual([true, true]);
    }
  },
);

test(
  "the mobile menu opens, its links are easy to tap, and it closes again",
  { tag: "@smoke" },
  async ({ page }) => {
    await open(page, 390);
    const links = page.locator(".navigation0h-d .navigation0ullia");
    const button = page.locator('label[for="navigation0-menuicon"]');
    await expect(links.first()).not.toBeInViewport();
    await button.click();
    // The close button stays with the header, not adrift over the page.
    await expect
      .poll(() => button.evaluate((el) => el.getBoundingClientRect().bottom / window.innerHeight))
      .toBeLessThan(0.25);
    await expect(links).not.toHaveCount(0);
    for (const link of await links.all()) {
      await expect(link).toBeInViewport();
      // 24px each way is WCAG 2.5.8's floor for a target, whatever the design.
      await expect
        .poll(() =>
          link.evaluate((a) => {
            const { width, height } = a.getBoundingClientRect();
            return Math.min(width, height);
          }),
        )
        .toBeGreaterThanOrEqual(24);
    }
    await button.click();
    await expect(links.first()).not.toBeInViewport();
  },
);

test("the mobile menu opens where live's does, with live's link weight", async ({ page }) => {
  await open(page, 390);
  await page.locator("#navigation0-menuicon").check({ force: true });
  // The menu button moves with a transition, so read it once it settles.
  await expect
    .poll(() =>
      page.evaluate(() => ({
        top: getComputedStyle(document.querySelector(".navigation0-menu")!).top,
        weight: getComputedStyle(document.querySelector(".navigation0h-d .navigation0ullia")!)
          .fontWeight,
      })),
    )
    .toEqual({ top: "40px", weight: "400" });
  // Each link is a full-width row, as live's (359px there).
  for (const link of await page.locator(".navigation0h-d .navigation0ullia").all())
    expect(await link.evaluate((a) => a.getBoundingClientRect().width)).toBeGreaterThan(300);
});

test("the LEED badge and hero wordmark sit inside live's media padding", async ({ page }) => {
  // Live draws a `data-media-padding` image inset by the padding (measured on
  // live, 12-15): badge box and drawn size, and the wordmark's drawn width.
  const live = [
    { width: 1280, badge: { box: [108, 108], art: [108, 68] }, word: 560 },
    { width: 900, badge: { box: [76, 76], art: [76, 36] }, word: 560 },
    { width: 390, badge: { box: [123, 123], art: [123, 83] }, word: 319 },
  ];
  const drawn = (sel: string) =>
    page.locator(sel).evaluate((e) => {
      const box = e.getBoundingClientRect();
      const art = getComputedStyle(e, "::before");
      return {
        box: [Math.round(box.width), Math.round(box.height)],
        art: [Math.round(parseFloat(art.width)), Math.round(parseFloat(art.height))],
        ownImage: getComputedStyle(e).backgroundSize,
      };
    });
  for (const { width, badge, word } of live) {
    await open(page, width);
    expect(await drawn('[data-media-padding="0 0 40px 0"]'), `badge at ${width}`).toEqual({
      ...badge,
      ownImage: "0px 0px",
    });
    expect(
      (await drawn('[data-media-padding="0 20px 0 20px"]')).art[0],
      `wordmark at ${width}`,
    ).toBe(word);
  }
});

// What a visitor could see of a button's focus ring: the outline and shadow
// colours that stand out from white by 3:1 (WCAG 1.4.11), once any transition
// has ended. A white ring alone would vanish on a light ground.
const ring = (button: Locator) =>
  button.evaluate(async (el) => {
    const cs = getComputedStyle(el);
    void cs.outlineColor;
    await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {})));
    const outlined = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
    const colours = [
      ...(outlined ? [cs.outlineColor] : []),
      ...(cs.boxShadow.match(/rgba?\([^)]+\)/g) ?? []),
    ];
    return colours
      .filter((colour) => {
        const [r = 0, g = 0, b = 0, alpha = 1] = colour.match(/[\d.]+/g)!.map(Number);
        const [lr, lg, lb] = [r, g, b].map((v) =>
          v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4,
        ) as [number, number, number];
        return alpha > 0.5 && 1.05 / (0.2126 * lr + 0.7152 * lg + 0.0722 * lb + 0.05) >= 3;
      })
      .join(" ");
  });

test(
  "keyboard focus shows, and the hidden menu toggle is no Tab stop",
  { tag: "@smoke" },
  async ({ page }) => {
    await open(page, 1280);
    expect(
      await page.locator("#navigation0-menuicon").evaluate((e) => getComputedStyle(e).display),
    ).toBe("none");
    const arrow = page.locator("#page-block-8-right");
    const atRest = await ring(arrow);
    await arrow.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(arrow).toBeFocused();
    const focused = await ring(arrow);
    expect(focused).not.toBe("");
    // Compared with the button at rest, so a shadow it always wears does not count.
    expect(focused).not.toBe(atRest);
  },
);

test("the focus outline is 2px solid, in The Pointe's navy", async ({ page }) => {
  await open(page, 1280);
  await page.locator("#page-block-8-right").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  // The template's `transition150` animates the outline in from its initial
  // `medium` black, so read it once it settles.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const e = document.activeElement!;
        const cs = getComputedStyle(e);
        return {
          id: e.id,
          style: cs.outlineStyle,
          width: cs.outlineWidth,
          color: cs.outlineColor,
        };
      }),
    )
    .toEqual({
      id: "page-block-8-right",
      style: "solid",
      width: "2px",
      // The Pointe's navy, #053a6c.
      color: "rgb(5, 58, 108)",
    });
});

test(
  "the gallery with scripts holds the height it has without them (live's)",
  { tag: "@smoke" },
  async ({ browser }) => {
    const height = async (javaScriptEnabled: boolean) => {
      const context = await browser.newContext({
        viewport: { width: 900, height: 900 },
        javaScriptEnabled,
      });
      const page = await context.newPage();
      await page.goto("/");
      // With scripts, read once the carousel has set the track's height.
      if (javaScriptEnabled)
        await page.waitForFunction(
          () =>
            document.querySelector<HTMLElement>("#page-block-8 .caslider")!.style.minHeight !== "",
        );
      const h = await page.evaluate(
        () => document.querySelector("#page-block-8")!.getBoundingClientRect().height,
      );
      await context.close();
      return h;
    };
    expect(Math.abs((await height(true)) - (await height(false)))).toBeLessThan(0.5);
  },
);

test(
  "the gallery steps through its slides and back to the first, at one height",
  { tag: "@smoke" },
  async ({ page }) => {
    const track = page.locator("#page-block-8 .caslider");
    const shown = () =>
      track.evaluate((el) =>
        [...el.children]
          .map((slide, i) => (getComputedStyle(slide).display === "none" ? -1 : i))
          .filter((i) => i >= 0),
      );
    for (const width of [390, 900, 1280]) {
      await open(page, width);
      await expect(track).toHaveAttribute("aria-roledescription", "carousel");
      const n = await track.evaluate((el) => el.children.length);
      expect(n).toBeGreaterThan(1);
      const height = () =>
        page
          .locator("#page-block-8")
          .evaluate((el) => Math.round(el.getBoundingClientRect().height));
      const first = await height();
      for (let i = 0; i < n; i++) {
        await expect.poll(shown, `slide ${i} at ${width}px`).toEqual([i]);
        // Else the page below the gallery jumps on each click.
        expect(Math.abs((await height()) - first), `height at slide ${i}`).toBeLessThanOrEqual(1);
        await page.locator("#page-block-8-right").dispatchEvent("click");
      }
      await expect.poll(shown, `back to the first at ${width}px`).toEqual([0]);
    }
  },
);

test("the closed mobile bar's logo sits where live's does", async ({ page }) => {
  // Live at 390px, 12-15: the logo's left edge at 36px.
  await open(page, 390);
  const left = await page.evaluate(
    () => document.querySelector(".navigation0h-m .ib.img")!.getBoundingClientRect().left,
  );
  expect(Math.round(left)).toBe(36);
});

test(
  "the hero and lobby photos swap to their phone slots' files at 600px and below",
  { tag: "@smoke" },
  async ({ page }) => {
    // Live (`data-swaps-600-media`), at ≤600px and above:
    // hero  (#page-block-0) d773b6b0…jpg (slot h.i2m) / a37733d6…jpg (h.i2);
    // lobby (#page-block-4) 7de92bb7…jpg (h.i4m) / 8fc9d04c…png (h.i4).
    // Prismic names an uploaded asset after its title, not the live file name,
    // so the expected images are the published document's own slot URLs
    // (path only: the query carries imgix parameters). That those slots hold
    // live's files is pinned by seed-frozen-home.test.ts "binds live's two
    // phone-width photos".
    const doc = await createClient("the-pointe-burbank").getByUID("frozen_page", "home");
    const slots = (doc.data as { slots: Array<{ key: string; image?: { url?: string | null } }> })
      .slots;
    const path = (key: string) => {
      const url = slots.find((s) => s.key === key)?.image?.url;
      expect(url, `slot ${key} has an image`).toBeTruthy();
      return new URL(url!).pathname;
    };
    const [hero, heroM, lobby, lobbyM] = ["h.i2", "h.i2m", "h.i4", "h.i4m"].map(path);
    expect(new Set([hero, heroM, lobby, lobbyM]).size).toBe(4);
    const bg = (id: string) =>
      page.evaluate(
        (sel) => decodeURI(getComputedStyle(document.querySelector(sel)!).backgroundImage),
        id,
      );
    await open(page, 390);
    expect(await bg("#page-block-0")).toContain(decodeURI(heroM));
    expect(await bg("#page-block-4")).toContain(decodeURI(lobbyM));
    // One image each, so a phone does not download the desktop photo as well.
    expect(await bg("#page-block-0")).not.toContain(decodeURI(hero));
    expect(await bg("#page-block-4")).not.toContain(decodeURI(lobby));
    await resize(page, 601);
    expect(await bg("#page-block-0")).toContain(decodeURI(hero));
    expect(await bg("#page-block-4")).toContain(decodeURI(lobby));
  },
);

test(
  "the section links name their sections, without scripts",
  { tag: "@smoke" },
  async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    for (const name of ["vision", "amenities", "burbank", "contact"]) {
      await expect(page.locator(`nav a[href="#${name}"]`), name).not.toHaveCount(0);
      await expect(page.locator(`#${name}`), name).toHaveCount(1);
    }
    await expect(page.locator("a[href^='#page-block-']")).toHaveCount(0);
    await context.close();
  },
);

// Untagged: it measures boxes, so it is scaffold tier. Contact Us is left out:
// its target is the footer, and the page can end before that reaches the bar.
test("each section link lands its section clear of the bar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1280, 900, 390]) {
    for (const [name, band] of [
      ["vision", "page-block-1"],
      ["amenities", "page-block-5"],
      ["burbank", "page-block-8"],
    ] as const) {
      await open(page, width);
      await page.locator(`a[href="#${name}"]`).first().dispatchEvent("click");
      await expect
        .poll(
          () =>
            page.evaluate((id) => {
              const top = document.getElementById(id)!.getBoundingClientRect().top;
              const bar = document.querySelector("#navigation0")!.getBoundingClientRect().bottom;
              return top - bar >= -1 && top - bar < 80;
            }, band),
          { message: `#${name} at ${width}px` },
        )
        .toBe(true);
    }
  }
});

// Chromium holds a section in place as the page above it changes; WebKit and
// Firefox do not always. The second case is theirs: the growth comes with the
// load event, with Chromium's own hold switched off.
for (const [when, atLoad] of [
  ["late", false],
  ["as it finishes loading, unheld by the browser", true],
] as const)
  test(
    `a link opened straight to a section lands on it when the page above grows ${when}`,
    { tag: "@smoke" },
    async ({ page }) => {
      // The web fonts rewrap the text above a section after the browser has
      // aimed at it. The growth is made here instead, on the first frame the page
      // has scrolled, so the test needs no font to be slow. The gate asks for
      // reduced motion everywhere; the fault needs motion on. It measures a box
      // and is still @smoke: it compares the page with its own scroll margin, so
      // no change of size can turn it red, and a link that misses is a client's
      // bug. Dropping the glide on purpose does turn it red, at the last step.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.route("**/held-until-started.png", async (route) => {
        // Landed, and the page's own script running: it is what pins the bar.
        await page.waitForFunction(
          () =>
            document.querySelector<HTMLElement>('nav[data-type^="sticky"]')?.style.position ===
            "fixed",
        );
        await route.abort();
      });
      await page.addInitScript((atLoad) => {
        const grow = () => {
          const target = document.getElementById("burbank");
          const above = target?.closest('[id^="page-block-"]')?.previousElementSibling;
          if (!(above instanceof HTMLElement) || window.scrollY === 0)
            return void requestAnimationFrame(grow);
          if (atLoad) document.documentElement.style.overflowAnchor = "none";
          const before = above.offsetHeight;
          above.style.paddingBottom = `${parseFloat(getComputedStyle(above).paddingBottom) + 300}px`;
          document.documentElement.dataset.grew = String(above.offsetHeight - before);
        };
        if (!atLoad) return void requestAnimationFrame(grow);
        window.addEventListener("load", grow);
        // A picture on its way holds the load event back.
        new Image().src = "/held-until-started.png";
      }, atLoad);
      await page.goto("/#burbank");
      await expect
        .poll(() => page.evaluate(() => Number(document.documentElement.dataset.grew ?? 0)))
        .toBeGreaterThan(100);
      // How far the page rests from where the section's own scroll margin puts
      // it, or from the page's end where that comes first.
      const off = () =>
        page.evaluate(() => {
          const target = document.getElementById("burbank")!;
          const wanted =
            target.getBoundingClientRect().top +
            window.scrollY -
            parseFloat(getComputedStyle(target).scrollMarginTop);
          const end = document.documentElement.scrollHeight - window.innerHeight;
          return Math.abs(window.scrollY - Math.min(wanted, end));
        });
      await expect.poll(off).toBeLessThanOrEqual(8);
      // Once the page is in, menu clicks glide, and switching that on moved nothing.
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior))
        .toBe("smooth");
      await expect.poll(off).toBeLessThanOrEqual(8);
    },
  );
