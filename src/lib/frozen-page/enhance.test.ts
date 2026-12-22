import { describe, it, expect } from "vitest";
import {
  decodeCfEmail,
  rewriteCfEmails,
  enhanceFrozenHtml,
  FROZEN_ENHANCE_CSS,
  markMainLandmark,
  fixMenuButton,
  openPdfsInNewTab,
  PORTFOLIO_LINK_NAME,
  SELF_HOSTED_FONTS,
} from "./enhance";
import { substitute } from "./substitute";
import template from "./frozen/home.html?raw";
import { existsSync, readFileSync } from "node:fs";

describe("decodeCfEmail", () => {
  it("decodes a real payload from the-pointe's footer", () => {
    expect(decodeCfEmail("7e2a111a1a503a11101b073e1d1c0c1b501d1113")).toBe("Todd.Doney@cbre.com");
  });
});

describe("rewriteCfEmails", () => {
  it("turns email-protection hrefs into mailto: and fills placeholder text", () => {
    const html =
      '<a class="footer0ullia" href="/cdn-cgi/l/email-protection#7e2a111a1a503a11101b073e1d1c0c1b501d1113">' +
      '<span class="__cf_email__" data-cfemail="7e2a111a1a503a11101b073e1d1c0c1b501d1113">[email&#160;protected]</span></a>';
    const out = rewriteCfEmails(html);
    expect(out).toContain('href="mailto:Todd.Doney@cbre.com"');
    expect(out).toContain(">Todd.Doney@cbre.com<");
    expect(out).not.toContain("email&#160;protected");
    expect(out).not.toContain("cdn-cgi");
  });
});

describe("enhanceFrozenHtml + css", () => {
  it("repairs the email links on the way out", () => {
    const html =
      '<a href="/cdn-cgi/l/email-protection#7e2a111a1a503a11101b073e1d1c0c1b501d1113">mail</a>';
    expect(enhanceFrozenHtml(html)).toContain('href="mailto:Todd.Doney@cbre.com"');
  });

  it("ships the reveal + anchor css", () => {
    expect(FROZEN_ENHANCE_CSS).toContain(".rd-fx-wait");
    expect(FROZEN_ENHANCE_CSS).toContain(".rd-fx-run");
    expect(FROZEN_ENHANCE_CSS).toContain("scroll-margin-top");
    expect(FROZEN_ENHANCE_CSS).toContain("prefers-reduced-motion");
  });

  it("re-centers the map plus/minus glyph relatively (both states)", () => {
    expect(FROZEN_ENHANCE_CSS).toContain(".map_icon_plusm:before{top:calc(50% - 7px)");
    expect(FROZEN_ENHANCE_CSS).toContain(
      '.map_icon[data-clicked="1"] .map_icon_plusm:before{top:50%;height:0}',
    );
  });
});

describe("the Pointe's render-time patches, on the committed template", () => {
  // Rendered as production renders it: substitution, then the repairs. With no
  // slot values every image is empty, which is what live shows for the
  // footer's two broken images.
  const page = () =>
    new DOMParser().parseFromString(
      enhanceFrozenHtml(substitute(template, new Map())),
      "text/html",
    );

  it("asks no other host for fonts: live's Google Fonts link is self-hosted", () => {
    // The committed template links Google, as live does; the render must not.
    expect(template).toMatch(/<link\b[^>]*fonts\.googleapis\.com/);
    const links = [...page().querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
    const hrefs = links.map((l) => l.getAttribute("href"));
    expect(hrefs).toContain(SELF_HOSTED_FONTS);
    expect(hrefs.some((h) => /googleapis|gstatic/.test(h ?? ""))).toBe(false);
    expect(links.some((l) => l.hasAttribute("onload"))).toBe(false);
  });

  it("serves every face the self-hosted stylesheet names, from this site", () => {
    const css = readFileSync(`static${SELF_HOSTED_FONTS}`, "utf8");
    const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]!);
    for (const family of ["Scope One", "Montserrat", "Martel"]) expect(css).toContain(family);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) {
      expect(u.startsWith("/fonts/google/")).toBe(true);
      expect(existsSync(`static${u}`)).toBe(true);
    }
  });

  it("names the footer's portfolio link when its logo is empty", () => {
    const link = page().querySelector('footer a[href="https://www.theburbankportfolio.com/"]');
    expect(link?.getAttribute("aria-label")).toBe(PORTFOLIO_LINK_NAME);
  });

  it("leaves the portfolio link's name to its logo once the logo has alt text", () => {
    const html = enhanceFrozenHtml(
      substitute(
        template,
        new Map([
          ["h.i7", { url: "https://images.prismic.io/l.png", alt: "The Burbank Portfolio" }],
        ]),
      ),
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    const link = doc.querySelector('footer a[href="https://www.theburbankportfolio.com/"]');
    expect(link?.hasAttribute("aria-label")).toBe(false);
    expect(link?.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe(
      "The Burbank Portfolio",
    );
  });

  it("links each section by name, and each name lands in its own band (Nicole, 12-22)", () => {
    const slots = new Map([
      ["h.t1", { text: "Vision" }],
      ["h.t2", { text: "Amenities" }],
      ["h.t3", { text: "Burbank" }],
      ["h.t4", { text: "Contact Us" }],
    ]);
    const doc = new DOMParser().parseFromString(
      enhanceFrozenHtml(substitute(template, slots)),
      "text/html",
    );
    const links = [...doc.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
    for (const [text, name, band] of [
      ["Vision", "vision", "page-block-1"],
      ["Amenities", "amenities", "page-block-5"],
      ["Burbank", "burbank", "page-block-8"],
    ] as const) {
      const link = links.find((a) => a.textContent?.trim() === text);
      expect(link?.getAttribute("href"), text).toBe(`#${name}`);
      const targets = doc.querySelectorAll(`[id="${name}"]`);
      expect(targets.length, `#${name}`).toBe(1);
      expect(targets[0]!.closest('[id^="page-block-"]')?.id, `#${name}`).toBe(band);
      // An old link still lands: the band keeps the id the freeze gave it.
      expect(doc.querySelectorAll(`[id="${band}"]`).length, `#${band}`).toBe(1);
    }
    expect(links.filter((a) => /^#page-block-\d+$/.test(a.getAttribute("href")!))).toEqual([]);
    // Contact Us goes to the footer, by name too.
    const contact = links.find((a) => a.textContent?.trim() === "Contact Us");
    expect(contact?.getAttribute("href")).toBe("#contact");
    expect(doc.querySelectorAll('[id="contact"]').length).toBe(1);
    expect(doc.getElementById("contact")?.closest("footer")?.id).toBe("footer0");
  });

  it("links the privacy policy from the footer", () => {
    const links = [...page().querySelectorAll<HTMLAnchorElement>("footer a")];
    expect(links.map((a) => a.getAttribute("href"))).toContain("/privacy");
  });

  it("opens the Burbank Incentives PDF in a new tab (Nicole, 12-22)", () => {
    const pdf = "https://the-pointe-burbank.cdn.prismic.io/x/Burbank-Incentives.pdf";
    const slots = new Map([
      ["s9.i2", { url: pdf }],
      ["s9.t3", { text: "Burbank Incentives" }],
    ]);
    const doc = new DOMParser().parseFromString(
      enhanceFrozenHtml(substitute(template, slots)),
      "text/html",
    );
    const links = [...doc.querySelectorAll("a")].filter(
      (a) => a.textContent?.trim() === "Burbank Incentives",
    );
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute("href")).toBe(pdf);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener");
    }
  });

  it("leaves a link that is not a PDF, or that names its own target, alone", () => {
    for (const link of [
      '<a class="x" href="/privacy">Privacy</a>',
      '<a href="https://x.test/a.pdf.html">x</a>',
      '<a href="https://x.test/a.pdf" target="_self">x</a>',
    ])
      expect(openPdfsInNewTab(link)).toBe(link);
    expect(openPdfsInNewTab('<a href="https://x.test/A.PDF?v=1">x</a>')).toContain(
      'target="_blank" rel="noopener"',
    );
  });

  it("turns the email links into working mailto links", () => {
    const hrefs = [...page().querySelectorAll<HTMLAnchorElement>("footer a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs.filter((h) => h?.startsWith("mailto:"))).toHaveLength(2);
    expect(hrefs.some((h) => h?.includes("/cdn-cgi/"))).toBe(false);
  });
});

describe("the menu toggle", () => {
  it("is named on the committed template", () => {
    expect(template).toMatch(/<input id="navigation0-menuicon" type="checkbox" style/);
    expect(enhanceFrozenHtml(template)).toContain(
      'id="navigation0-menuicon" type="checkbox" aria-label="Menu"',
    );
  });
});

describe("the eyebrow face", () => {
  it("defines ysxc, the family the artifact's eyebrow titles name", () => {
    const style = readFileSync("src/lib/frozen-page/frozen/home.style.css", "utf8");
    const named = new Set(
      [...style.matchAll(/font-family:([^;,}]+)/g)].map((m) => m[1].trim().replace(/"/g, "")),
    );
    expect(named).toContain("ysxc");
    expect(FROZEN_ENHANCE_CSS).toMatch(/@font-face\{font-family:ysxc;[^}]*font-weight:600/);
  });
});

describe("the main landmark", () => {
  it("marks the bands' container on the committed template", () => {
    expect(enhanceFrozenHtml(template)).toContain(
      '<div id="page-content" role="main" tabindex="-1">',
    );
    expect(markMainLandmark("<div>x</div>")).toBe("<div>x</div>");
  });
});

describe("the mobile menu button", () => {
  it("sits where live's served markup puts it", () => {
    expect(template).toContain('style="right: 90px; top: 50%; margin-top: -10px;"');
    const out = enhanceFrozenHtml(template);
    expect(out).toContain('id="navigation0-menu" class="navigation0-menu" style="right: 20px;"');
    expect(fixMenuButton("<div>x</div>")).toBe("<div>x</div>");
  });
});

describe("Blux media padding", () => {
  it("insets every padded image the template carries", () => {
    const css = FROZEN_ENHANCE_CSS;
    const values = [
      ...new Set([...template.matchAll(/data-media-padding="([^"]+)"/g)].map((m) => m[1])),
    ];
    expect(values.length).toBeGreaterThan(0);
    for (const v of values) expect(css, v).toContain(`[data-media-padding="${v}"]::before{inset:`);
  });
});
