---
title: Madarij
emoji: "\U0001F3DF"
colorFrom: gray
colorTo: blue
sdk: static
app_file: index.html
pinned: false
---

# المدرجات — Arabic sports scores PWA

A static, installable Arabic (RTL) sports scores app. No build step, no framework, no API key,
no account, no ads, no betting content.

## What it shows

| Sport | Source |
|---|---|
| Football | `soccer/all` — every competition ESPN carries (Premier League, LALIGA, Serie A, Bundesliga, Ligue 1, UCL, UEL, Conference, CAF Champions League, CAF Confederation Cup, Saudi Pro League, and ~40 more per day) |
| Basketball | NBA, NCAA men's |
| Tennis | ATP, WTA (singles and doubles) |
| American football | NFL |
| Ice hockey | NHL |
| Baseball | MLB |

Per day: **yesterday / today / tomorrow** (device local time). Each match shows competition,
both teams, live score and clock, kickoff time, or the final score. Tapping a match opens the
score by period plus a stats comparison.

Data: ESPN's public scoreboard API (`site.api.espn.com/apis/site/v2/sports/...`). No key,
no account, CORS enabled. Match detail uses the `summary` endpoint.

## Files

```
index.html              app shell
app.js                  all logic (no dependencies)
styles.css              styles
manifest.webmanifest    PWA manifest (standalone, RTL, Arabic)
sw.js                   service worker: caches the shell for offline start
icon-192.png            icons
icon-512.png
icon-maskable-512.png
apple-touch-icon.png
```

Total ~160 KB.

## Hosting

Any static host works (Netlify, Cloudflare Pages, GitHub Pages, Surge, an S3 bucket, plain nginx).
Upload the contents so that `index.html` sits at the root of the served directory.

Requirements:
- **HTTPS** — required by browsers for service worker / "add to home screen".
- Correct `Content-Type: application/manifest+json` for `manifest.webmanifest` is nice but not required.

No server code, no environment variables, no build.

## Install on a phone

Open the site in Chrome on Android → menu → **إضافة إلى الشاشة الرئيسية / Add to Home screen**.
It then opens full-screen like a native app. No Play Store, no $25 developer fee.

## Behaviour notes

- Responses are cached in `localStorage` for 45 s and re-fetched on open, on the refresh button,
  on pull-to-refresh, and at most once every 60 s while the app is visible. That keeps request
  volume low; the public ESPN endpoint is not a documented SLA and should not be hammered.
- If the network fails, the last cached response for that sport/day is shown rather than an error.
- Kickoff times render in the **viewer's own timezone**, so a phone in Morocco reads Casablanca
  time and a client abroad reads theirs.
- Team, player and some competition names stay in the source language on purpose. Machine
  translating club names produces wrong names, so only competitions with a known Arabic name are
  translated (`COMP_AR` in `app.js`).

## Renaming the app

The name "المدرجات" is a placeholder. To change it:
1. `index.html` — `<title>`, `.brand-name`, `apple-mobile-web-app-title`
2. `manifest.webmanifest` — `name`, `short_name`
3. `icon-*.png` — replace with your own mark (192, 512, 512 maskable, 180 apple)

## Not included on purpose

- No ad SDK. Add AdSense/AdMob only after the app has traffic; both pay to a bank account.
- No odds, no betting language, no predictions. It is a scores and stats tool.
