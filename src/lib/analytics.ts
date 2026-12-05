'use client';

/**
 * Privacy-first analytics (SRS §6.1). Events go to Plausible (cookie-less) only
 * when NEXT_PUBLIC_PLAUSIBLE_DOMAIN is configured. Never pass wallet addresses,
 * IPs, or any personal data as props.
 */
type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void;
  }
}

export function track(event: string, props?: Props) {
  try {
    window.plausible?.(event, props ? { props } : undefined);
  } catch {
    /* analytics must never break the page */
  }
}
