# DealVerdict — Black Friday 2026

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/irwan11795/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/irwan11795/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

**DealVerdict** is a Black Friday deal finder that tells shoppers the truth: 41 Black Friday 2026 deals, each found and price-checked by hand on 28 Nov 2026, 05:50 WIB, across Amazon, Best Buy, Walmart, Target and Hulu — with an honest verdict on every deal.

## What it does

- **41 real deals** — every deal carries its product, store, sale price, usual price, discount, a link to the product at its store, when the price was checked, and the deals source the price was read in.
- **Honest verdicts** — NEW LOW (lowest price on record, 6 deals), STRONG DEAL (a real large cut, 31 deals), ROUTINE SALE (a small cut we refuse to dress up, 4 deals). Each verdict comes with a one-line reason.
- **Search and filters that work** — live search, category, store, minimum discount and verdict filters, plus sorting by biggest discount, biggest saving, lowest price or new lows first.
- **Same product, every store's price** — the compare page lines up the stores selling the same product (AirPods Pro 3, Switch 2 bundle, Dyson V9, Kindle Paperwhite) and marks the cheapest.
- **Deal pages** — every deal has its own page with the verdict reasoning, the cross-store table and the full price-check record.
- **Phone layout** — the board reflows cleanly at 390 px wide.

## How it was built

The site is plain static files under `app/` — no build step, no network requests, system fonts only. The deals are data in `app/data.js`; `app/filters.js` holds the search/filter/sort logic; `app/views.js` renders the list, detail and compare pages; `app/main.js` is the hash router. `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Run it

```sh
node main.ts            # writes the hand-in to /output (or $MAKEFUN_OUTPUT_DIR)
```

Serve `app/` with any static server to open the site, for example `python3 -m http.server` inside `app/`.

## License

MIT — see [LICENSE](LICENSE).
