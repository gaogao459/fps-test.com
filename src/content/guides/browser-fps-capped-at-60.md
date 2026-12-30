---
title: "Browser FPS Capped at 60? How to Fix Chrome, Edge & Firefox"
description: "Fix browser FPS locked at 60 on high-refresh monitors. Covers hardware acceleration, Windows power plans, GPU drivers, and multi-monitor quirks."
pubDate: "2026-12-30"
category: "Troubleshooting"
readingTime: "3 min read"
relatedTools:
  - name: "FPS Test"
    href: "/"
    desc: "Check live FPS and stutter count in your browser."
  - name: "FPS Comparison"
    href: "/fps-comparison/"
    desc: "Visually verify 60 vs 120/144 FPS smoothness."
---

If your desktop feels smooth at 144Hz but Chrome, Edge, or Firefox is stuck at 60 FPS, check these four common causes.

## 1. Enable Hardware Acceleration

Without GPU compositing, browsers often fall back to a 60Hz software timer.

- **Chrome**: `chrome://settings/system` → Turn ON **Use graphics acceleration when available**, then relaunch.
- **Edge**: `edge://settings/system` → Turn ON **Use hardware acceleration when available**, then restart.
- **Firefox**: Settings → General → Performance → Uncheck *Use recommended performance settings* and enable **Use hardware acceleration when available**.

## 2. Turn Off Battery Saver / Efficiency Mode

Laptops on battery power (Windows Energy Saver, macOS Low Power Mode, or Edge Efficiency Mode) routinely throttle browser frame rates to 60 FPS or even 30 FPS. Plug in your charger and switch to Balanced or Best Performance mode.

## 3. Check Multi-Monitor Mixed Refresh Rates

On older Windows builds or certain GPU driver configurations, playing a video or animation on a secondary 60Hz monitor can occasionally sync the browser compositor down to 60Hz on your primary 144Hz screen. Test with the browser alone on your primary display.

## 4. Verify GPU Control Panel Caps

Check **NVIDIA Control Panel → Manage 3D Settings → Max Frame Rate** or **AMD Adrenalin → Frame Rate Target Control** to ensure you have not set a global 60 FPS cap that applies to your browser executable.
