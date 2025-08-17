// Safe, no-op analytics wrapper you can call from any client component.
export function track(event: string, props: Record<string, any> = {}) {
  if (typeof window === "undefined") return;

  // GA4 (gtag)
  if ((window as any).gtag) {
    (window as any).gtag("event", event, props);
  }

  // GTM (dataLayer)
  if ((window as any).dataLayer) {
    (window as any).dataLayer.push({ event, ...props });
  }

  // Segment / RudderStack
  if ((window as any).analytics?.track) {
    (window as any).analytics.track(event, props);
  }
  if ((window as any).rudderanalytics?.track) {
    (window as any).rudderanalytics.track(event, props);
  }

  // PostHog
  if ((window as any).posthog?.capture) {
    (window as any).posthog.capture(event, props);
  }

  // Meta Pixel (maps event name if needed)
  if ((window as any).fbq) {
    if (event === "add_to_cart") {
      const { value, currency, ...rest } = props;
      (window as any).fbq("track", "AddToCart", { value, currency, ...rest });
    } else {
      (window as any).fbq("trackCustom", event, props);
    }
  }
}
