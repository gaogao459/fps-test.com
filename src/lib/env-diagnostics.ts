import type { FpsSnapshot } from './fps-engine';

export interface DiagnosticAlert {
  id: string;
  severity: 'info' | 'warn';
  title: string;
  message: string;
  linkHref?: string;
  linkLabel?: string;
}

export interface EnvironmentInfo {
  browser: string;
  os: string;
  isSafari: boolean;
  isIOS: boolean;
  devicePixelRatio: number;
  screenRes: string;
}

export function detectEnvironment(): EnvironmentInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      browser: 'Unknown',
      os: 'Unknown',
      isSafari: false,
      isIOS: false,
      devicePixelRatio: 1,
      screenRes: 'Unknown',
    };
  }

  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari =
    (/^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua) || isIOS) &&
    !/edg/i.test(ua);

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (isSafari) browser = 'Safari';

  let os = 'Desktop';
  if (isIOS) os = 'iOS / iPadOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  const dpr = window.devicePixelRatio || 1;
  const screenRes = `${window.screen.width}×${window.screen.height} (@${dpr}x)`;

  return { browser, os, isSafari, isIOS, devicePixelRatio: dpr, screenRes };
}

export function evaluateDiagnostics(
  snapshot: FpsSnapshot,
  env: EnvironmentInfo
): DiagnosticAlert | null {
  if (snapshot.totalFrames < 45 || snapshot.status === 'paused') {
    return null;
  }

  // 1. Safari / iOS 60fps cap detection
  if ((env.isSafari || env.isIOS) && snapshot.liveFps >= 55 && snapshot.liveFps <= 63) {
    return {
      id: 'safari-60-cap',
      severity: 'warn',
      title: 'Safari 60 FPS Cap Detected (ProMotion / 120Hz Devices)',
      message:
        'Safari limits web animations to 60 FPS by default even on 120Hz iPhones, iPads, and MacBooks. To test 120Hz, disable "Prefer Page Rendering Updates near 60fps" in Safari Feature Flags.',
      linkHref: '/guides/safari-iphone-120hz-fps-test/',
      linkLabel: 'How to unlock 120Hz in Safari →',
    };
  }

  // 2. Desktop stuck at 60Hz hint
  if (
    !env.isIOS &&
    env.os !== 'Android' &&
    snapshot.estimatedHz === 60 &&
    snapshot.status === 'stable'
  ) {
    return {
      id: 'desktop-60hz',
      severity: 'info',
      title: 'Running at 60 Hz? Using a 120Hz / 144Hz Monitor?',
      message:
        'If your monitor supports a higher refresh rate, check Windows/macOS Display Settings, your DisplayPort/HDMI cable, or browser hardware acceleration.',
      linkHref: '/guides/why-is-my-monitor-stuck-at-60hz/',
      linkLabel: 'Fix monitor stuck at 60Hz →',
    };
  }

  // 3. Noticeable stutter / instability
  if (snapshot.stutterCount >= 5 || snapshot.jitterMs > 4.0) {
    return {
      id: 'stutter-detected',
      severity: 'warn',
      title: 'Frame Pacing Instability Detected',
      message:
        'Your browser experienced frame time spikes. Close heavy background tabs, disable battery saver mode, or verify that browser Hardware Acceleration is enabled.',
      linkHref: '/guides/browser-fps-capped-at-60/',
      linkLabel: 'Troubleshoot browser FPS drops →',
    };
  }

  return null;
}
