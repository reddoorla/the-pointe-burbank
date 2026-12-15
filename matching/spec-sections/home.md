## home

`/` on the live site against `/` on the local build, which serves live's own
captured markup as a frozen page (`src/lib/frozen-page/frozen/home.html`, every
text and image bound to a slot of the published Prismic `frozen_page` `home`).
Written 2026-12-15 from the capture (`matching/spec/capture/pages/index.html`,
minified: stylesheet and `<body>` line 5, markup lines 9 (header to the map
tabs) and 18 (the property list to the footer); a citation is the line plus
the selector or the element id) and the template (`home.html` line 5 to the
map tabs, line 14 after them; its stylesheet `home.style.css:15` holds the
same 192 rules as the capture's line 5). Every y and height below was read on
2026-12-15 by a settled Playwright probe at 1440, 900, 834 and 390 wide (900
tall viewport), after a slow top-to-bottom scroll and a wait, on the local
build first as a control and then on live (100px steps every 400ms on live:
31 of 31 visible photos loaded). Live and local agree to the pixel on every
band at every width except the footer (section 15).

### Section census

The coverage denominator. 16 live bands (`page-block-0` to `page-block-15`,
none missing) plus the header and footer, cut by 15 anchors into 16 regions.
Each anchor is a text that opens its band on both pages, is unique on the page
in document order (case-insensitive `startsWith`; where a later text repeats
it, the first match is the band's, as noted), and carries no comma. Each was
resolved on both pages at 1440, 900 and 390 to the same element: the band's
own `<section>`/`<div>` (its text starts with the anchor), except region 13
(the tabs' row) and region 15 (see the note).

| #   | region                                                                                     | live id(s)                                   | anchor                                                                                                                                                                | y at 1440 (ref) |
| --- | ------------------------------------------------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 0   | `top`: header + band 0, the hero photo, wordmark and `BURBANK`                             | `navigation0`, `page-block-0`                | (none; above the first anchor. `BURBANK` cannot anchor: `Burbank offers…` and `Burbank Incentives` also start with it)                                                | 0               |
| 1   | band 1, "A Monument Of Excellence", from its eyebrow                                       | `page-block-1`                               | `THE POINTE` (first in document order; band 14's first property name repeats it. Band 0 has text, so unlike the Tower the eyebrow cut lands on the band, not at 100)  | 1000            |
| 2   | band 2, "Distinguished Design"                                                             | `page-block-2`                               | `THE SPACE`                                                                                                                                                           | 2305            |
| 3   | band 3 (the stats panel) and band 4 (the full-bleed photo, which has no text, merged here) | `page-block-3`, `page-block-4`               | `480` (the stat reads `480,000 SF of Class A office space`; its comma rules out the whole line)                                                                       | 2671            |
| 4   | band 5, "Premium Amenities"                                                                | `page-block-5`                               | `ON-SITE LUXURIES`                                                                                                                                                    | 4598            |
| 5   | band 6, the three amenity rows                                                             | `page-block-6`                               | `Renew and recover`                                                                                                                                                   | 5184            |
| 6   | band 7, "An Impeccably Lush Haven"                                                         | `page-block-7`                               | `THE OUTDOORS`                                                                                                                                                        | 7072            |
| 7   | band 8, the three-slide photo slider                                                       | `page-block-8`                               | `A PLACE TO SIT AND BREATHE` (slide 1's caption; slides 2 and 3 are hidden, by opacity on live and `display:none` locally, and come after it)                         | 7557            |
| 8   | band 9, "a property within" and the Burbank Portfolio wordmark                             | `page-block-9`                               | `A PROPERTY WITHIN` (first in document order; the footer's `A Property Within` repeats it)                                                                            | 8278            |
| 9   | band 10, the film and "presented by"                                                       | `page-block-10`                              | `PRESENTED BY` (the film has no text, so the band's own text starts with it and the cut lands at the band top, above the film, on both pages)                         | 8803            |
| 10  | band 11, "A City Full Of Possibilities" and the Burbank Incentives link                    | `page-block-11`                              | `LOCAL AMENITIES`                                                                                                                                                     | 9841            |
| 11  | band 12, the three Burbank rows                                                            | `page-block-12`                              | `Be part of the community`                                                                                                                                            | 10472           |
| 12  | band 13, "Everything Within Reach", and band 14's map                                      | `page-block-13`, `#burbank_map`              | `THE LOCATION`                                                                                                                                                        | 12239           |
| 13  | band 14's four tabs and the property list (the map stays in region 12)                     | `page-block-14` tabs, `page-block-14-item-0` | `The Burbank Portfolio` (the first tab; resolves to the tabs' row `div`, since the map before it has text on both pages: Google's controls live, MapLibre's locally)  | 13365           |
| 14  | band 15, "Come Be A Part Of It."                                                           | `page-block-15`                              | `Come Be A Part Of It.`                                                                                                                                               | 13957           |
| 15  | footer                                                                                     | `footer0`                                    | `Leasing Team` (resolves to `footer#footer0`; if `<footer>` is not among the elements the cut considers, it lands on `#footer0h` at 14607 on both pages, same markup) | 14557           |

### Type ladder (every text class the page uses, `pages/index.html:5`)

55 text elements carry a `textN` class, the same 55 on both pages.

| class     | family / weight                  | size / line-height | ≤700px | other                                           | uses |
| --------- | -------------------------------- | ------------------ | ------ | ----------------------------------------------- | ---- |
| `.text13` | `ysxc` (Montserrat SemiBold) 600 | 20/60              | 20/60  | uppercase, ls 1.5px, m 0                        | 1    |
| `.text5`  | Montserrat 500                   | 15/26              | 15/26  | uppercase, ls 1.5px, m 10px 0                   | 22   |
| `.text11` | Martel 200                       | 50/80              | 40/60  | capitalize, ls 0, m 0                           | 4    |
| `.text12` | Martel 200                       | 80/120             | 48/70  | capitalize, ls 0, m 0                           | 3    |
| `.text14` | Martel 200                       | 22/38              | 22/38  | no transform, ls 0, m 0                         | 6    |
| `.text1`  | Montserrat 300                   | 18/36              | 18/30  | with `.margin-20r` (margin-right 20%, 0 `≤800`) | 5    |
| `.text8`  | Montserrat 400                   | 18/28              | 18/28  | m 10px 0                                        | 14   |

Rules: `.text13{…}`, `.text5{…}`, `.text11,.text12{…capitalize}`,
`.text11,.text12,.text14{font-family:Martel;margin:0;font-weight:200;letter-spacing:0}`,
`.text11`/`.text12`/`.text14` sizes, `.page0,.text1{…Montserrat;font-weight:300}`,
`.text1{line-height:36px}`, `.text8{…}`, and in `@media (max-width:700px)`
`.text1{font-size:18px;line-height:30px}`, `.text11{font-size:40px;line-height:60px}`,
`.text12{font-size:48px;line-height:70px}` (all `pages/index.html:5`,
`home.style.css:15`). Every size above was read back as computed at 1440, 900
and 390 on live. Google Fonts loads Montserrat 300/400/500, Martel 200 and
Scope One (`pages/index.html:19`); no rule uses Scope One.

Page colour `#053a6c` (`.page0,a`), page ground `#edeff4` (`<body>` inline,
`pages/index.html:5`); header ground `#fff`, nav links `#4b4b6e`
(`.navigation0`, `.navigation0ullia`). Containers:
`.blocks0container{max-width:1280px;margin:0 auto;padding:120px 4%}`, `≤700`
`padding:80px 4%`; `.blocks2container{max-width:1280px;margin:0 auto;padding:40px 0}`,
`≤700` `20px 0`. Grids: `.grid-2` 50% (100% `≤600`); `.grid-2-r60`/`-r40`,
`-r70`/`-r30`, `-r20`/`-r80` (100% `≤700`); `.grid-4` 25% (33.33% `≤1200`, 50%
`≤900`, 100% `≤600`); `.grid-1-s40` (`margin:0 40px 40px 0`, last row 0
`≥600`) (all `pages/index.html:5`).

### Heights (live = local, px, 900 tall viewport)

| band                 | 1440  | 900   | 834   | 390   |
| -------------------- | ----- | ----- | ----- | ----- |
| header `navigation0` | 100   | 100   | 100   | 100   |
| 0 hero               | 900   | 900   | 900   | 900   |
| 1                    | 1305  | 1196  | 1170  | 1603  |
| 2                    | 366   | 366   | 366   | 226   |
| 3                    | 1127  | 876   | 831   | 1880  |
| 4 photo              | 800   | 800   | 800   | 800   |
| 5                    | 587   | 623   | 623   | 485   |
| 6                    | 1889  | 1378  | 1286  | 1504  |
| 7                    | 486   | 486   | 486   | 386   |
| 8 slider             | 721   | 721   | 721   | 721   |
| 9                    | 524   | 548   | 546   | 436   |
| 10                   | 1039  | 849   | 815   | 571   |
| 11                   | 632   | 748   | 748   | 598   |
| 12                   | 1767  | 1189  | 1111  | 1380  |
| 13                   | 486   | 486   | 486   | 386   |
| 14 (map 600)         | 1234  | 1654  | 1654  | 2300  |
| 15                   | 600   | 600   | 600   | 600   |
| footer, live         | 596   | 596   | 596   | 682   |
| footer, local        | 623   | 623   | 623   | 709   |
| document, live       | 15153 | 14113 | 13835 | 15554 |

### 0. `top`: header and band 0

- Header `nav#navigation0` (`pages/index.html:9`), white, `padding:10px 0`,
  inner `max-width:1280px`, 100 tall at every width; inline
  `position:absolute; top:0`, so band 0 starts at y 100 under it. Logo
  `9b074e72…png` 200 wide (ratio 12.2105%); links `Vision`, `Amenities`,
  `Burbank`, `Contact Us` (`.navigation0ullia`, Montserrat 300). `≤800` the
  hamburger (`.navigation0-menu{display:inline-block}`).
- Band 0 `#page-block-0` `.blocks2`, photo `a37733d6-09cc-4c0c-be9f-e220770f2397.jpg`
  `cover`, `right center`, inline `min-height:100vh`; centred content
  (`valignmiddle`, container `padding:0 4%`): wordmark `b035b800…png` 600 wide
  (ratio 11.9192%; `data-media-padding="0 20px 0 20px"`, so drawn 560 wide, 319 at 390) and `div.text13` `Burbank`, inline `padding:10px 0 0; color:#fff`.
  `≤600` live swaps the photo for `d773b6b0-9be8-43b7-9d04-7ac656f3b2c9.jpg`
  (`data-swaps-600-media`).
- Measured: 900 at every width (`100vh`).

### 1. Band 1, "A Monument Of Excellence"

- `#page-block-1`, ground `a732d1e4…png` `right bottom`, `auto`
  (`pages/index.html:9`); `.blocks0container` (120px 4%); `cagrid`
  `data-spacing="50"`, two cells.
- Left `grid-2-r60` `#page-block-1-item-0`, container inline
  `max-width:920px; padding:80px 4% 0`: `h1.text5` `The Pointe` and rule
  `ec0c6ec6…png` 50 wide (ratio 18.9781%); `h4.text11` `a monument<br>of excellence`
  in `padding:20px 0 30px`; `.text1.margin-20r` body; then the building
  drawing `e15eb8af…png` 1334 wide (ratio 78.1109%) in `padding:100px 0 0`.
- Right `grid-2-r40` `#page-block-1-item-1`, `padding:100px 4% 0`: drawing
  `0c78a3e9…png` 779 wide (ratio 166.496%).
- Measured: left cell 1065 / 956 / 930 / 793, right cell 814 / 607 / 570 / 650
  (stacked at 390).

### 2. Band 2, "Distinguished Design"

- `#page-block-2` `.blocks2`, centred: `h2.text5` `the space`, `div.text12`
  `distinguished<br>design` (`pages/index.html:9`).
- Measured: 366 at 1440/900/834, 226 at 390.

### 3. Bands 3 and 4, the stats and the photo

- `#page-block-3` `.blocks0container` (120px 4%), `cagridFlexHeight` `grid-2`
  (`pages/index.html:9`). Left `#page-block-3-item-0`: drawing `511a1d2e…png`
  971 wide (ratio 118.95%), then `43983b42…png` 1645 wide (ratio 32.462%) in
  `padding:0 4% 20px`. Right `#page-block-3-item-1-item-0` white,
  `padding:100px 4% 80px`, four `grid-1-s40` rows, each a `grid-2-r20` icon
  (`449cb545` 200 wide, `56ceaf76` 200, `39999486` 210, `1083733e` 123; ratios
  67.9167 / 67.9167 / 68.1818 / 100%; the LEED badge `1083733e` has
  `data-media-padding="0 0 40px 0"`, drawn 108×68 in its 108×108 box at 1280,
  76×36 at 900, 123×83 at 390) and a `grid-2-r80` `h5.text5.pd_0-0-0-8px`:
  `480,000 SF of<br>Class A office space`, `Premier 14-Story<br>Office Tower`,
  `9.35 Acres in the<br>Media District`, `LEED Gold Certified<br>Energy Star Certified`.
- Measured: cells 887 / 636 / 591 tall (`cagridFlexHeight`); band 1127 / 876 /
  831 / 1880 (at 390 stacked: 554 + 1166).
- Band 4 `div#page-block-4` (a `div`, not a `section`): photo
  `8fc9d04c…png` inline `min-height:800px; background-size:cover; background-position:center center`,
  no text. `≤600` live swaps it for `7de92bb7-f4d8-4464-9317-5a8b0965ffed.jpg`
  (`data-swaps-600-media`). 800 at every width.

### 4. Band 5, "Premium Amenities"

- `#page-block-5` `.blocks0container` (120px 4%), one `grid-2-r60` cell,
  container inline `max-width:920px; padding:0`: `h4.text5` `on-site luxuries`
  and rule `ec0c6ec6…png`; `h4.text11` `premium<br>amenities` in
  `padding:20px 0 30px`; `.text1.margin-20r` body (`pages/index.html:9`).
- Measured: 587 at 1440, 623 at 900 and 834, 485 at 390.

### 5. Band 6, the amenity rows

- `#page-block-6`, container inline `padding:0 4%`, three `grid-1` rows, each a
  `cagrid` of `grid-2-r70` photo (`middle`) and `grid-2-r30` `.text14`
  (`pages/index.html:9`):
  - row 0 `padding:20px 0`: photo `7c52c8df…png` `cover` (ratio 75%); text
    `padding:8% 0 30px 4%`, `Renew and recover … state-of-the-art <a class="links">FIT Health Club</a> with …`
    (link to `https://www.tbpfit.com/`);
  - row 1 inline `border-top:1px solid #fff`, `max-width:none`: text first
    (`padding:8% 6% 40px 4%`), `Enjoy exclusive access…`; photo `2c05f47c…png`
    (ratio 75%);
  - row 2: photo `6fefaae2…jpg` `contain` (ratio 66.6579%); text
    `padding:8% 0 30px 4%`, `Head to the MRKT…`.
- Measured: rows 652 / 653 / 584 at 1440; band 1889 / 1378 / 1286 / 1504.

### 6. Band 7, "An Impeccably Lush Haven"

- `#page-block-7` `.blocks2`, ground `3852eddf…png` `right top`, `auto`;
  container inline `padding:100px 4%`; `h2.text5` `the outdoors`, `div.text12`
  `an impeccably<br>lush haven` (`pages/index.html:9`).
- Measured: 486 at 1440/900/834, 386 at 390.

### 7. Band 8, the slider

- `#page-block-8`, container inline `max-width:none; padding:0`; `.caslider`
  of three `grid-1` slides, each `.blocks2` with a photo inline
  `min-height:80vh` `cover` (`aefbd53c…jpg`, `cb6f38b7…jpg`, `88737f87…jpg`)
  and a white caption box `padding:15px 30px` with `h5.text5`: `a place to sit and breathe`,
  `a calm escape right outside your door`, `a building with a view`
  (`pages/index.html:9`).
- Slider config (`pages/index.html:19`): `transition:"Fade"`, `speed:500`,
  `autoplay:0` (no autoplay), `dots:"disable"`, `arrows:"Overlay"`. Arrows
  `#page-block-8-left/right`, 32x32 (`.icon-arrows`), inline `left/right:4px; top:50%`,
  visible at every width (measured 1440 and 390).
- Measured: 721 at every width (slide 720). Live keeps the hidden slides in
  flow as `inline-block` at `opacity:0`; local hides them with
  `display:none`. Same height and the same visible frame.

### 8. Band 9, "a property within"

- `#page-block-9`, ground `673cb1d4…png` `left bottom`, `auto`;
  `.blocks0container` (120px 4%); one `grid-2-r60` cell (`pages/index.html:9`):
  `h4.text5` `a property within` inline `color:#000`; rule `bf56be7d…png` 40
  wide (ratio 17.5%); wordmark `b640649d…png` 996 wide (ratio 6.1245%) in
  `padding:40px 4% 30px 0`; `.text1.margin-20r` body inline `color:#000`.
- The rule `bf56be7d` and the wordmark `b640649d` are the Tower's account's
  files (`26c9ecb9-…`). The rule answers 403/500 on both Blux hosts, so live
  shows nothing there; the wordmark loads.
- Measured: 524 / 548 / 546 / 436.

### 9. Band 10, the film and "presented by"

- `#page-block-10` `.blocks0container` (120px 4%) (`pages/index.html:9`).
- `#page-block-10-item-0`: `<video controls playsinline>` `c023afe4…mp4`,
  100% wide, ratio 56.25%, no poster.
- `#page-block-10-item-1` inline `padding:20px 0 0`, `grid-2`: left empty;
  right `h4.text5` `presented by`, then logos `cfc17af2…png` (worthe) 120 wide
  (ratio 26.009%) in `padding:10px 40px 6px 0` and `966adedb…png`
  (Blackstone) 160 wide (ratio 39.576%) in `padding:10px 40px 0 0`.
- Measured: film 659 / 470 / 436 / 206; presented-by 139 / 139 / 139 / 206;
  band 1039 / 849 / 815 / 571.

### 10. Band 11, "A City Full Of Possibilities"

- `#page-block-11`, ground `6dd54dfc…png` `left top`, `cover`;
  `.blocks0container` (120px 4%); one `grid-2-r60` cell (`pages/index.html:9`):
  `h4.text5` `local amenities` and rule `ec0c6ec6…png`; `h4.text11`
  `a city full of possibilities` in `padding:20px 0 30px 0%`;
  `.text1.margin-20r` body; `.text1.buttons` `padding:40px 0 0` holding
  `a.buttons2` `Burbank Incentives` (Montserrat 300 18px, bottom border
  `1px solid #053a6c`, `padding:6px 0`) to the PDF `1b5b96c1-16fb-4d8b-8cb0-f71938af22c0.pdf`
  (Blux's CDN on live; Prismic's on the local build).
- Measured: 632 at 1440, 748 at 900 and 834, 598 at 390.

### 11. Band 12, the Burbank rows

- `#page-block-12`, container inline `max-width:none; padding:0 4%`, three
  `grid-1` rows, each `padding:20px 4%`, a `grid-2-r30` `.text14` beside a
  `grid-2-r70` photo, ratio 66.6667% (`pages/index.html:9`):
  - row 0: text `Be part of the community…` (`padding:8% 6% 30px 4%`), photo
    `126045fb…jpg`;
  - row 1 inline `border-top:1px solid #fff`: photo `da8e7a33…jpg`, then
    text `Fly, surf, ski…` (`padding:8% 0 30px 4%`);
  - row 2 same border: text `Day or night…` (`padding:8% 6% 40px 4%`), photo
    `122c1f54…jpg` in `.block-ratio-66_67` (an empty slider inside it, config
    `autoplay:"3000"`).
- Measured: rows 588 / 589 / 589 at 1440; band 1767 / 1189 / 1111 / 1380.

### 12. Band 13 and the map

- `#page-block-13` `.blocks2`, container inline `padding:100px 4%`;
  `h2.text5` `the location`, `div.text12` `everything<br>within reach`
  (`pages/index.html:9`). 486 at 1440/900/834, 386 at 390.
- `#page-block-14`, container inline `padding:0 4% 80px`; `#custom-element0`
  holds `#burbank_map` inline `height:600px` (`pages/index.html:9`), 600 at
  every width. Live draws a Google map from 8 KML layers (`pages/index.html:16`);
  the rebuild's MapLibre map is an intended difference, as on the Tower.

### 13. Band 14's tabs and property list

- Tabs: a `div` inline `margin-top:40px; font-size:0` with four `.map_icon`
  (`The Burbank Portfolio`, `Studio And Offices`, `Retail And Dining`,
  `Hotel And Services`): `width:25%; font-size:14px; uppercase; background-color:#919FAD; color:#fff; padding:8px`,
  active `background-color:#fff; color:#4b4b6e`; 50% `≤990`, 100% `≤500`
  (`pages/index.html:5`, markup lines 10-15).
- The `cagrid` under them holds four panels; the script
  (`custom_bdb7da85…`, `pages/index.html:18`) hides all four and shows the
  active tab's, clicking tab 0 after 200ms. Panel 0 `#page-block-14-item-0`
  (white, `padding:20px 0`) is the property list: seven `grid-4` cells
  (`padding:20px 4%`), each `h4.text5` name, `.text8` address, `.text8.buttons`
  `a.links` `Visit Website` (`pages/index.html:18`). Panels 1-3 are grids of
  legend images (7, 8 and 5 `grid-2` cells, ratios about 23.7%), 0 tall until
  their tab is clicked.
- Measured: list 479 at 1440 (4 + 3), 861 at 900 and 834 (2 + 2 + 2 + 1), 1435
  at 390; band 14 total 1234 / 1654 / 1654 / 2300.

### 14. Band 15, "Come Be A Part Of It."

- `#page-block-15` inline `min-height:600px`, `valignmiddle`; `h2.text11`
  `Come Be A Part Of It.` (`pages/index.html:18`). 600 at every width.
  `#custom-element1` binds the `Contact Us` nav link to the footer.

### 15. Footer

- `footer#footer0` `padding:50px 4%`, `.footer0ul` `max-width:1280px`, two
  `grid-2` lists (`pages/index.html:18`; `.footer0ullia` Montserrat 300 16px,
  `letter-spacing:.5px`, `color:#000`, `padding:4px 10px`). Left: logo
  `9b074e72…png` 150 wide in `padding:0 0 50px`. Right: `Leasing Team`; rule
  `bf56be7d…png` 40 wide in `padding:10px`; `Todd Doney`, `213.613.3330`
  (its `href` is `tel:213.593.1360`, carried as written), `Todd.Doney@cbre.com`,
  `Lic. 00852254`; an empty item; `Doug Marlow`, `818.502.6707`,
  `Doug.Marlow@cbre.com`, `Lic. 00950434`; a `padding:50px` spacer;
  `A Property Within` and the Burbank Portfolio logo `f4d5a5fe…png` 300 wide
  (ratio 6.08622%) linking `https://www.theburbankportfolio.com/`.
- `bf56be7d` and `f4d5a5fe` are the two images no Blux host serves (manifest
  `failed`), so live shows neither.
- Measured: 596 at 1440/900/834 and 682 at 390 on live; the local build adds
  a `Privacy` link (the starter's `/privacy`, a done-when of the brief), 27px
  taller: 623 / 709.

### Interaction inventory (8)

1. Mobile menu (hamburger, `≤800`).
2. Nav hash links `/#1`, `/#5`, `/#8` (scroll to `#page-block-1`, `-5`, `-8`;
   measured at 1440 the band top lands 100px down, under the header, on both
   pages) and `Contact Us` `/#11` (scrolls to `footer0` through
   `custom_57e1b14f…`, `pages/index.html:18`; both pages end at the bottom of
   the document). The local build bakes the targets into the `href`s.
3. Slider arrows (previous, next; every width; Fade 500ms; no autoplay).
4. Arrow hover `scale(1.1)` (`.ef-h-grow-s:hover`, `pages/index.html:5`).
5. The film's native controls.
6. Map tabs (four; `.map_icon[data-clicked="1"]`), each showing its panel and
   its KML layers.
7. The `Burbank Incentives` PDF link.
8. Outbound links: `FIT Health Club`, seven `Visit Website`, the footer's
   `tel:`/`mailto:` links and the Burbank Portfolio logo.

### Animation census

Blux `blockEffects`, once, when the box comes into view; 1s, or 1.25s for
`slow`, `delay1` 1s; `cubic-bezier(.2,.55,.88,.95)` (`.block-effects`,
`pages/index.html:5`; effects from each element's `data-reveal-effect`,
`pages/index.html:9` and `18`): header `fadeInDownShort` slow delay1; band 0
content `slideInUpShort` slow; band 1 heading `fadeIn`, drawing and right cell
`fadeInUpShort`; band 2 `slideInUpShort` slow; band 3 `fadeInUpShort`; band 5
heading `fadeIn`; band 7 `slideInUpShort` slow; band 8 each slide
`slideInUpShort` slow and its caption `fadeInUpShort`; band 9 wordmark
`fadeIn`; band 11 heading `fadeIn`; band 12 each row's text `fadeInUpShort`;
band 13 `slideInUpShort` slow; band 15 `fadeIn` slow. Bands 4, 6, 10, 14 and
the footer have none. The frozen page shows every band in its final frame
(`.block-effects{opacity:1!important;transform:none!important;animation:none!important}`,
`home.style.css:16`).
