---
title: "Why Is My Monitor Stuck at 60Hz? (Complete Fix Guide)"
description: "Bought a 120Hz, 144Hz, or 240Hz monitor but only seeing 60Hz? Follow this step-by-step checklist for Windows, macOS, cables, and browsers."
pubDate: "2026-12-30"
category: "Troubleshooting"
readingTime: "4 min read"
relatedTools:
  - name: "Refresh Rate Test"
    href: "/refresh-rate-test/"
    desc: "Verify your active display Hz after changing settings."
  - name: "FPS Test"
    href: "/"
    desc: "Check real-time browser frame pacing and stability."
---

If your 144Hz or 240Hz monitor is still testing at 60Hz, the cause is almost always **an OS setting, a cable bandwidth limit, or a browser frame cap**—not a defective panel.

## 1. Change Your OS Refresh Rate Setting

Windows and macOS often default newly connected monitors to 60Hz.

- **Windows 11 / 10**: Go to **Settings → System → Display → Advanced display**. Under **Choose a refresh rate**, select 120Hz, 144Hz, 165Hz, or 240Hz.
- **macOS**: Go to **System Settings → Displays**, select your external monitor, and change **Refresh Rate** from 60 Hertz to the highest supported rate.

## 2. Check Your DisplayPort or HDMI Cable

High refresh rates at 1440p or 4K require sufficient bandwidth:

- **DisplayPort 1.4** is the most reliable choice for 144Hz–240Hz monitors.
- **Older HDMI 1.4 cables or cheap USB-C hubs** frequently cap 4K or 1440p displays at 60Hz. Plug directly into your GPU or use a certified HDMI 2.1 / DP 1.4 cable.

## 3. Check Monitor On-Screen Display (OSD) Settings

Some monitors require enabling **Overclock**, **DisplayPort 1.4**, or **HDMI 2.1** mode inside the monitor's physical button menu before the OS will expose refresh rates above 60Hz.

## 4. Check Browser & Power Limitations

Even when your desktop runs at 144Hz, a browser can still report 60 FPS if:

- You are using **Safari** on macOS/iOS (capped at 60fps by default).
- **Battery Saver / Low Power Mode** is enabled on your laptop.
- **Hardware Acceleration** is turned off in Chrome or Edge.

After applying these fixes, re-run our [Refresh Rate Test](/refresh-rate-test/) to confirm the new Hz reading.
