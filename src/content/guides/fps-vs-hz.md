---
title: "FPS vs Hz: What Is the Difference Between Frame Rate and Refresh Rate?"
description: "Understand how FPS (Frames Per Second) and Hz (Monitor Refresh Rate) work together, and why both matter for smooth gaming and scrolling."
pubDate: "2026-12-30"
category: "Fundamentals"
readingTime: "4 min read"
relatedTools:
  - name: "FPS Test"
    href: "/"
    desc: "Measure your real-time browser FPS."
  - name: "Refresh Rate Test"
    href: "/refresh-rate-test/"
    desc: "Check your display refresh rate in Hz."
  - name: "FPS to ms Calculator"
    href: "/fps-to-ms/"
    desc: "Convert FPS into frame time in milliseconds."
---

**FPS (Frames Per Second)** is how many frames your GPU or software produces each second. **Hz (Hertz)** is how many times per second your display physically updates its pixels.

## How They Work Together

| Metric | Controlled By | What It Means |
|---|---|---|
| **FPS** | GPU, CPU, Game/Browser | How fast new images are rendered |
| **Hz** | Monitor / Phone Panel | Maximum distinct images shown per second |

- **60 FPS on a 60Hz monitor**: Balanced. One new frame every 16.67 ms.
- **144 FPS on a 60Hz monitor**: Your display still only shows 60 complete images per second, though lower frame times can slightly reduce input lag.
- **60 FPS on a 144Hz monitor**: The display refreshes 144 times per second, but repeats frames because the GPU only supplies 60.

## Why Browser FPS Usually Equals Your Monitor Hz

Web browsers synchronize `requestAnimationFrame` with your display's VSync signal. That is why running an online [FPS Test](/) typically outputs a number matching your active [Refresh Rate Test](/refresh-rate-test/)—unless your system is under heavy load or capped by browser settings.
