import { Capacitor } from '@capacitor/core';

/**
 * Returns true only when running inside the packaged native Capacitor app
 * (Android or iOS). Safely returns false on web browsers, mobile Chrome,
 * ad landing pages, desktop/laptop browsers, and SSR environments.
 */
export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}
