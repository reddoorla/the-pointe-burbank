# The Pointe: launch handoff

For the operator. Everything below came up while rebuilding thepointeburbank.com from its Blux site, and is the client's, the operator's or Worthe IT's to answer. Nothing here was "fixed" in the rebuild beyond the patches in `matching/LEDGER.md`: the site carries the live copy as written (AUTONOMY stop 6). The questions for the client go through Tim; no agent contacts Worthe.

Preview: https://the-pointe-burbank.netlify.app (production deploy of `main`). Prismic repository: `the-pointe-burbank`.

## What an editor gets in Prismic

The home page `/` is the live page's own markup and stylesheet, frozen, with its words and pictures filled from the **`frozen_page` document `home`** (operator, 12-14, home base `decisions/2026-12-14-2209-p1-145-switch-to-frozen-page.md`). Each entry in its "slots" list is one piece of text or one image, keyed by where it sits (`s2.t3`, `h.i5`). An editor changes text and swaps images; bands cannot be added, removed or reordered.

- **Text is plain.** Bold, italics, links and lists typed into a slot are not shown, and a second paragraph joins the first. A slot left empty keeps its line (it renders as a blank line, as on live).
- **Images:** the alt text is the image field's own; Prismic falls back to the media library's alt when it is empty. Some slots are always decorative, whatever their alt says: the stats panel's three icons and the LEED badge (`s2.i2`–`s2.i5`, each beside its own line of text) and the line patterns behind whole bands (`s0.i0`, `s0.i1`, `s3.i0`, `s5.i0`, `s7.i0`, `s9.i0`, `s9.i1`).
- **The hero and lobby photos each have two slots.** `h.i2` and `h.i4` are the photos above 600px wide; `h.i2m` and `h.i4m` are the ones live shows on phones. Change both of a pair, or phones keep the old picture. The phone slot's alt text is not read out: the block keeps the wide photo's.
- **Two media slots hold links, not images:** `s8.i2` is the film (a self-hosted MP4 in the media library) and `s9.i2` is the Burbank Incentives PDF. Each takes a URL in its "Media URL" field.
- **Not editable in Prismic:** the two email addresses (the page writes both the address and its link from the template), the numbers the two phone links dial (`h.t8` and `h.t12` change only the number shown; see question 1), and every link target. Each is a code edit in `src/lib/frozen-page/frozen/home.html`.
- A Prismic publish rebuilds the site through the Netlify build hook; the change is live a few minutes later.

## Questions for the client

1. **Todd Doney's phone number disagrees with itself.** The footer shows `213.613.3330`, but the link dials `213.593.1360` (the same mismatch as on the Tower's site). The rebuild carries both as they are. Which is right? The shown number is the Prismic slot `h.t8`; the dialled one is in the template, so the answer is a code edit as well as a Prismic one. The second contact, `818.502.6707`, shows and dials the same number.
2. **3,100,000 or 3,200,000 SF?** "A collection of 13 buildings … Explore 3,100,000 SF" here, but the Tower's site says 3,200,000 SF for the same portfolio. One of them is out of date. Carried as written.
3. **The availability figures are a picture.** The stats panel's figures ("TOTAL 480,000 SF", five suites from 8,500 to 37,000 SF) are the image `Pointe.png`, so an editor cannot change a number without a new image, and a search engine cannot read them. Its alt text carries the figures. Are they current?
4. **Four images are named "placeholder".** `pointe-placeholder-1.png` to `-4.png` (a planted courtyard, the tower at dusk, the lobby, a TV studio) and `FIT HC.png` (a treadmill photo) look like stand-ins that never got replaced. Are they the intended photographs?
5. **The privacy policy names Reddoor for now.** `/privacy` gives the legal name **Reddoor Creative**, contact **info@reddoorla.com**, effective 2026-12-15, as the Tower's does (operator's answer for the Tower, home base `decisions/2026-12-13-0059-p1-145-tower-privacy-values.md`), because the live site names no owner and no privacy contact. Worthe should give the legal entity that runs the site and a privacy contact address. Changing them is a one-line edit to `src/lib/site-config.json`.
6. **Does the film need captions?** The film is the same file as the Tower's (byte for byte). It has no captions, on the live site or here. If it has speech, captions are a code change: the frozen page's `<video>` has no captions track and the `frozen_page` type has no captions field.
7. **Alt text for review.** Every image has alt text written from what it shows, in `scripts/seed/alt-text.json` (each marked `clientReview: true`), except the decorative slots above.

## Findings on the live site (for the client's information)

- **The map shows the wrong continent.** Since Google retired KML layers, the live map sits on Google's sample centre off Sydney, with no pins (checked 2026-12-15). The rebuild draws the same eight layers (376 places, the Pointe highlighted) on an open-source map (MapLibre with OpenFreeMap tiles, no key, no Google account).
- **Two images on the live site are broken.** `40px_lines.png` and `TBP-Outline-Web.png`, borrowed from the Tower's Blux account, answer HTTP 403 and 500 from Blux's CDN, so no visitor sees them. The rebuild leaves both empty, as a visitor sees them today.
- **Two words run off their column on live:** "distinguished" scrolls a 320px phone sideways, and "entertainment." overruns its column from 701 to 726px. The rebuild sizes both to fit (`matching/LEDGER.md`).
- **The display face needs no licence.** Blux served "ysxc" from its own Adobe Fonts kit; its name table identifies it as **Montserrat SemiBold**, under the SIL Open Font License. The rebuild self-hosts all its fonts (Scope One, Montserrat, Martel: all OFL), so nothing depends on Blux's kit or Google.
- **The live site's analytics tag is dead.** Its only tag is `UA-67566170-3`, a Universal Analytics property Google shut down in 2024. The rebuild ships no analytics; a GA4 property is a launch decision.

## Known limits of the build

- **Four photo backgrounds that also hold text** (the hero `h.i2`, and the three gallery photos `s6.i0` to `s6.i2`) are named as images with `role="img"` and their alt text. Chromium still reads the text inside them (the "BURBANK" wordmark, the gallery captions). WebKit (Safari, VoiceOver) was not checked, and it may read only the image's name there. The fix is a separate labelled child element, but it would shift the template grids' `nth-child` counts, so it waits for a check in Safari. Review round 1 on PR #5, lens 1.

## DNS for batch 1 (the Tower, the Pointe, the Pinnacle)

Not ours to change. Worthe IT makes these changes in Cloudflare (the zone is on `kara.ns.cloudflare.com` and `nero.ns.cloudflare.com`), asked by the operator through Tim. No agent sends the request.

Read 2026-12-15 (DNS-over-HTTPS): the apex `thepointeburbank.com` has two A records (`54.214.2.207`, `54.214.8.151`, Blux's) and no AAAA, MX or TXT; `www` is a CNAME to `h.blux.com`.

1. Remove the two A records on the apex and the CNAME on `www`.
2. Add:

| Name                          | Type  | Value                            | Proxy                                                 |
| ----------------------------- | ----- | -------------------------------- | ----------------------------------------------------- |
| `thepointeburbank.com` (apex) | A     | `75.2.60.5`                      | DNS only (grey), so Netlify can issue the certificate |
| `www`                         | CNAME | `the-pointe-burbank.netlify.app` | DNS only (grey)                                       |

The apex becomes the primary address and `www` redirects to it (fleet rule). The zone has no mail records today; do not add or remove any other record. Read A, AAAA, MX and TXT before and after, for the launch notes. Blux stays paid and serving until 14 days after the batch with no rollback.
