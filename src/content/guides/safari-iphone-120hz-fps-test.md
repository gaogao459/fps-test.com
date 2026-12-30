---
title: "Safari & iPhone 120Hz FPS Test: Why It Shows 60 FPS and How to Unlock It"
description: "Testing a 120Hz ProMotion iPhone, iPad Pro, or MacBook Pro in Safari and seeing 60 FPS? Learn why Apple caps web animations and how to test 120Hz."
pubDate: "2026-12-30"
category: "Apple & Safari"
readingTime: "3 min read"
relatedTools:
  - name: "FPS Test"
    href: "/"
    desc: "Re-test your browser frame rate after toggling the Safari flag."
  - name: "Refresh Rate Test"
    href: "/refresh-rate-test/"
    desc: "Confirm whether Safari is pacing at 60Hz or 120Hz."
---

If you run an online FPS test on a 120Hz ProMotion iPhone, iPad Pro, or MacBook Pro and see **60 FPS**, your screen is not broken. **Safari intentionally caps `requestAnimationFrame` at 60 FPS by default** to save battery life.

## How to Unlock 120Hz in Safari on iPhone / iPad

1. Open the **Settings** app.
2. Scroll down to **Apps → Safari** (or **Safari** directly on older iOS versions).
3. Tap **Advanced → Feature Flags**.
4. Find **Prefer Page Rendering Updates near 60fps** and toggle it **OFF**.
5. Force-close Safari and reopen [fps-test.com](/).

Note: Make sure **Low Power Mode** is turned off, as iOS drops ProMotion down to 60Hz whenever Low Power Mode is active.

## How to Unlock 120Hz in Safari on macOS

1. Open Safari and go to **Safari → Settings → Advanced**.
2. Check **Show features for web developers**.
3. Open the **Feature Flags** tab in Safari Settings.
4. Uncheck **Prefer Page Rendering Updates near 60fps**.
5. Restart Safari and re-run the [Refresh Rate Test](/refresh-rate-test/).

Alternatively, **Chrome, Edge, and Firefox on macOS** support 120Hz out of the box without changing any flags.
