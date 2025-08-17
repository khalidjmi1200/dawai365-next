// src/lib/analytics.ts

// Lightweight, safe analytics multiplexer.
// Call track('event_name', { ...props }) from anywhere.

type Dict = Record<string, unknown>;

declare global {
  interface Window {
    gtag?: (cmd: string, eventName: string, params?: Dict) => void;
    fbq?: (cmd: string, eventName: string, params?: Dict) => void;
    mixpanel?: { track?: (eventName: string, params?: Dict) => void };
    dataLayer?: any[];
  }
}

function call<T extends (...args: any[]) => any>(
  fn: T | undefined,
  ...args: Parameters<T>
) {
  try {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore – args are correct for each fn we pass in
    fn?.(...args);
  } catch {
    /* no-op */
  }
}

export function track(event: string, props: Dict = {}) {
  if (typeof window === "undefined") return;

  // GA4 (gtag)
  call(window.gtag, "event", event, props);

  // Facebook Pixel
  call(window.fbq, "trackCustom", event, props);

  // Mixpanel
  call(window.mixpanel?.track?.bind(window.mixpanel), event, props);

  // DataLayer (optional)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...props });
}

export function trackPageView(path: string) {
  track("page_view", { path });
}
