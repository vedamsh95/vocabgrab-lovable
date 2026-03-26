import { Capacitor } from '@capacitor/core';

/**
 * Centralized platform detection utility.
 * Using this instead of direct Capacitor calls makes it easier to:
 * 1. Mock platform states during testing.
 * 2. Add more granular checks (e.g., ios vs android vs web).
 * 3. Reduce bundle size by conditionally importing native plugins.
 */

export const isNative = Capacitor.isNativePlatform();
export const isWeb = !isNative;
export const platform = Capacitor.getPlatform(); // 'ios', 'android', or 'web'

export const isIOS = platform === 'ios';
export const isAndroid = platform === 'android';

/**
 * Helper to execute different logic based on platform
 */
export function onPlatform<T>(handlers: {
  native?: () => T;
  web?: () => T;
  ios?: () => T;
  android?: () => T;
  default?: () => T;
}): T | undefined {
  if (isIOS && handlers.ios) return handlers.ios();
  if (isAndroid && handlers.android) return handlers.android();
  if (isNative && handlers.native) return handlers.native();
  if (isWeb && handlers.web) return handlers.web();
  return handlers.default?.();
}
