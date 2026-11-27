# black-friday-deal-finder-01 — progress

Site: **DealHunt** — Black Friday deal finder (original name/design).
Status: BUILD COMPLETE, locally verified. NOT submitted — no git init, no GitHub repo, no submit (parent runs the pipeline).

## Deals (all checked 27 Nov 2026, Black Friday)

- **36 deals**, **8 stores** (Amazon, Best Buy, Walmart, Target, Macy's, Ulta, Lenovo, B&H Photo), **9 categories** (Laptops, Phones, TV & Audio, Gaming, Home & Cleaning, Kitchen, Toys, Fashion, Beauty)
- Average discount **45%**; **8 new lows** (IdeaPad Slim 3i 52%, TCL 65" 51%, Sony XM5 58%, Fire TV Stick 4K 67%, Beats Studio Pro 67%, Dyson V9 55%, Resident Evil Requiem 57%, AC Black Flag Resynced 50%); 25 strong, 3 routine (Switch 2 bundle 9%, Tommy Hilfiger coat 76% on a soft Macy's list price, ILIA Multi-Stick 30%)
- Every deal: product, store, sale price, regular price, discount % (recomputed — all match), store search link for the exact product, check date, named source, verdict + evidence. Cross-store "Also at" notes on 4 deals (AirPods Pro 3, Dyson V9, Switch 2 bundle, Dyson Airwrap).
- Sources consulted 27 Nov 2026: Benzinga/TradingView tech roundup, Popular Science, DurostechX, Pete Matheson, 2nd Shift gaming, Polygon gaming (27 Nov), Inksight kitchen (checked 26 Nov), BlackFriday.ltd, Walmart toy deals / DealNews / Passionate Penny Pincher, Cashback Index roundup 26–29 Nov, DealNews beauty, MYAVANA Hair Edit (27 Nov). No deal invented; uncertain items (LEGO Bonsai, Naked3 without a named store) were dropped.

## Files (~/workspace/makefun/black-friday-deal-finder-01/)

- `app/index.html` (4,085 B) — header, stats strip, controls, deal grid, verdict guide, sources footer
- `app/style.css` (6,472 B) — original cream/navy/red design, responsive to phone
- `app/deals.js` (17,367 B) — 36 deals + check metadata
- `app/app.js` (7,859 B) — render + search + category/store/discount filters + 4 sort orders, URL-synced state
- `main.ts` (2,184 B) — own structure, written in 2 messages; copies app/ + screenshots/, writes dossier.json via vendor buildDossier
- `vendor/makefun-frontend.ts` — kit copy, sha256 4c8da1c8…9240 identical to kit starter
- `screenshots/` — 4 real headless-Chromium renders: 1-cover.png 1280×800 131,435 B; 2-filter-50pct.png 1280×800 131,947 B (filter "50% off or more" → 19 deals shown); 3-sort-verdict.png 1280×800 132,395 B ("Best verdict first" → new lows first); 4-phone.png 390×844 74,436 B (scrolled phone view, 2 deal cards visible). All ≤256 KiB, long side ≤1280, short side ≥360.
- `README.md` — 3 make.fun badge lines on top, then description + how to run
- `LICENSE` — MIT, SPDX first line
- `prompt.txt` — "Selesaikan 1persatu"
- Kit stays untouched in `black-friday-deal-finder-01-kit/` (not part of the entry).

## Local verification (27 Nov 2026)

- Served `app/` on localhost:8123; screenshots confirm render + filters + sorts work (min=50 → 19 deals; sort=verdict → new lows first; search/category/store controls all bound).
- No network loads: grep over app/ finds no external URL except store search links used as `<a href>` targets (allowed — links, not loads). No CDN, fonts, service worker, cookie, eval, or new Function.
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0; out/dossier.json (669,295 B) + app/ + screenshots/ produced. Second run byte-identical (same sha256 a03f6aa8…) — deterministic.
- Dossier Totals: first load 4 files, 9,938 bytes gzip-9 (35,783 raw); whole app 4 files, 35,783 bytes.
- No security-flag block encountered. Local HTTP server stopped after screenshots.

## Fix: output dir tidak lagi dihapus (27 Nov 2026, setelah submit DITOLAK server)

- **Penyebab penolakan:** submit pertama ditolak server — `run_completes` fail, program exit code 1 di grader. `main.ts` lama memanggil `freshDir()` = `rmSync(outputDir, {recursive:true, force:true})` lalu `mkdirSync`. Di grader `/output` adalah volume yang di-mount, jadi `rmSync` pada mount point itu sendiri gagal (EBUSY) → exception → exit 1. Lokal lolos karena `out` hanya direktori biasa.
- **Perbaikan (main.ts saja):** `freshDir` diganti `emptyOutput` — `mkdirSync(path, {recursive:true})` bila belum ada, lalu baca isi dengan `readdirSync` dan `rmSync` tiap child (file maupun folder) dengan `recursive+force`. Direktori output itu sendiri tidak pernah dihapus, tapi perilaku "output bersih" tetap terjaga. Perilaku lain tidak berubah: salin `app/` + `screenshots/` dari samping `main.ts`, tulis `dossier.json` via `buildDossier` dari `vendor/makefun-frontend.ts` (vendor tidak diubah), `MAKEFUN_OUTPUT_DIR` tetap fallback ke `/output`. Ditulis dengan struktur/kata sendiri (4 edit di path repo), bukan copy dari starter kit atau entri lain.
- **Hasil uji lokal (27 Nov 2026, Node v24.22.1):**
  1. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0; dijalankan lagi ke `out` yang sama → exit 0 (idempotent).
  2. File stale `out/STALE.txt` + folder stale `out/stale-dir/inner.txt` dibuat lalu run lagi → keduanya hilang, `dossier.json` tetap benar.
  3. `sha256 out/dossier.json` = `a03f6aa899e9007c552abf2749490a79ee244871db4641712037c346b063b69a` — SAMA dengan nilai sebelum perbaikan (app/ + screenshots/ tidak berubah).
  4. Tidak ada security flag yang memblokir selama perbaikan/uji.
- Direktori uji `out/` dihapus setelah verifikasi. Status: SIAP untuk pipeline parent (git init/commit sudah ada di `.git` — parent yang lanjutkan submit; jangan submit ulang tanpa pipeline).

## Open items for parent

- Pipeline steps left to parent: git init, public GitHub repo (afox63375-maker, named by slug) + About branding, usage export, bundle with parent session 18959c29, check, submit, verify.
- Note: store links are each store's search URL for the exact product (e.g. amazon.com/s?k=…, bestbuy.com/site/searchpage.jsp?st=…), not deep product pages — they open the matching product at the store.
