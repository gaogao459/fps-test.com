---
title: "What Is 1% Low FPS and Why Does It Matter More Than Average FPS?"
description: "Learn what 1% Low FPS means, how it detects micro-stuttering, and how to interpret your frame time consistency."
pubDate: "2026-12-30"
category: "Performance"
readingTime: "3 min read"
relatedTools:
  - name: "FPS Test"
    href: "/"
    desc: "Measure your live FPS, 1% Low FPS, and stutter count."
  - name: "FPS to ms Calculator"
    href: "/fps-to-ms/"
    desc: "See how frame drops translate into millisecond spikes."
---

**1% Low FPS** is the average frame rate of the **slowest 1% of frames** recorded during a test session.

## Why Average FPS Can Be Misleading

Imagine two systems that both average **120 FPS**:

- **System A**: 120 FPS average, **114 FPS 1% Low** → Feels silky smooth.
- **System B**: 120 FPS average, **42 FPS 1% Low** → Feels jerky and stuttery because every few seconds a frame takes 24 ms+ to render instead of 8.33 ms.

Average FPS hides brief spikes, while **1% Low FPS** exposes them immediately.

## What Is a Good 1% Low FPS?

As a general rule of thumb for smooth browser or gaming performance:

- **Within 10–15% of Average FPS**: Excellent frame pacing.
- **More than 30% below Average FPS**: Noticeable micro-stutters; check background apps, thermal throttling, or browser extensions.

Run a **30s Stability Test** on our [FPS Test](/) homepage to get a reliable 1% Low reading.
