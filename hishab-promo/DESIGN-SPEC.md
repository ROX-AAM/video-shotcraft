# hishab — demo promo · design spec

Mode: **autonomous free creation** (user picked "I decide everything" + a fictional product).

## 0. Product brief (fictional)
- **hishab** ("account" in Bangla): a sales & credit book for small neighbourhood shops.
- Audience: shop owners who track sales and customer dues (baki) in paper notebooks.
- Core promise: every sale and every due in one place, found in seconds.
- Must-show features: (F1) a live sales ledger with today's total, where a due gets marked paid; (F2) customer search that finds anyone instantly.
- Format: 1920×1080, 30 fps, 589 frames (19.6 s), English on-screen text (no Bengali font is installed in the render box, so ৳ is written "Tk").
- Data: everything is invented (names, areas, amounts). No real people or phone numbers.

## Requirement → execution decisions
| Need | Decision |
|---|---|
| Demo of the skill, no real product | Build a real HTML page for the fictional app (`product/customers.html`) and capture it (2x full page, empty backplate, 24 card cut-outs, layout.json). Ledger is hand-built UI (allowed outside replication, quality-gated). |
| Short demo | 5 shots, 2 features, 1 breather card. |
| Audio | Local BGM `house-vibez.mp3` (Mixkit free licence) plus Freesound CC0 SFX. Deliver with-BGM and no-BGM versions. |

## 1. Visual direction — "Market-morning paper"
Taken from the product page, so the film has no separate promo skin:
- Fonts: Inter (700 headings with −0.03em tracking, 500/600 UI), JetBrains Mono for kickers.
- Colours: paper `#F5F6F1`, surface `#FFFFFF`, ink `#14201B`/`#55635C`/`#8C978F`, line `#E3E7E0`, accent green `#0E9F6E` (dark `#0B7A55`), due amber `#B86E0B`.
- Radii 14–16, soft green-tinted shadows, no neon/glow; a light stage throughout.
- Motion personality: "friendly" preset (about 26 f entrances, gentle overshoot ≤1.04). The card demos' tuned timings are kept as they are.
- Styleframe skipped: the captured product page is the styleframe, since it fixes the type, colour and density directly.

## 2. Feature → shot mapping
| Feature | Card · style | Source |
|---|---|---|
| Brand open | brand-ink-open | demos/typography/brand-ink-open/BrandInkOpen.tsx |
| F1 ledger + today's total + due → paid | crane-rise-reveal | demos/opening/crane-rise-reveal/CraneRiseReveal.tsx |
| Lead-in to F2 | paper-title-card | demos/typography/paper-title-card/PaperTitleCard.tsx |
| F2 search | type-and-filter | demos/interaction/type-and-filter/TypeAndFilter.tsx |
| Sign-off | logo-shrink-wordmark-lockup (reskinned to the light paper stage + green) | demos/outro/logo-shrink-wordmark-lockup/LogoShrinkWordmarkLockup.tsx |

## 3. Storyboard
| # | Time | Shot | Key motion |
|---|---|---|---|
| 1 | 0–104 | Open: "hishab" letterpress + kicker "THE SALES BOOK FOR SMALL SHOPS" | Crosshair draw, glyph letterpress, 1 s hold, lift out |
| 2 | 104–269 | Ledger: camera at 3× on the tracked row (Rahim Store, Due), then crane rise to the full "Today's sales" ledger; KPI counts to Tk 48,210; the row flips Due → Paid | Crane rise, row sweeps, status flip |
| 3 | 269–324 | Card: "Find any customer / in *seconds*." sub "1,284 customers saved" | Word letterpress, underline |
| 4 | 324–439 | Customers page: 22 f full-view hold, push into search, type "rahim", 23 cards leave, Rahim Store (now Settled, Tk 0 — consistent with shot 2) slides to slot 1, click, push in | Type & filter; FlashCut into 5 |
| 5 | 439–589 | Lockup: green ring collapses to the hishab mark, wordmark slides in, tagline "EVERY SALE. EVERY TAKA." | Shrink and lockup, hold to the end |

Holds: brand ≥30 f (frames 50–97), ledger settle ≈35 f, lockup holds for the final ~1.4 s (card's 132 f + 18 f extra hold).

## Recorded deviations
- **Q8 (outro as energy peak):** a calm lockup was chosen instead of a group-photo launch. The demo has only two features, so there are too few elements for a group photo, and a quiet sign-off suits a friendly small-business brand.
- **Lockup reskin:** the card's neon-on-dark look was moved to the paper stage, with green replacing purple and the glow reduced to a faint halo. The card's tuned timing is unchanged.
- **Search prelude:** a 42 f establishing hold plus push-in was added ahead of the card's tuned 73 f action, so the page registers before typing starts.
- **Impact SFX:** the only CC0 impact candidates returned 403 from Freesound (rate-limited), so the ring brake uses the airy woosh's peak instead.
