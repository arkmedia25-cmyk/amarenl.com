/**
 * Google Analytics 4 event helpers voor vitaalroute.nl
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-W57PZEGYM9";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

export function pageview(url: string) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", "page_view", {
      page_path: url,
    });
  }
}

export function trackEvent(
  action: string,
  params?: Record<string, string | number>
) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", action, params);
  }
}

/**
 * Elke doorklik naar Amare: GA4 `affiliate_click` + Cited `amare_klik`.
 * Alleen partnerlinks tellen in GA4; bronlinks naar amare.com zonder partner-ID niet.
 */
export function affiliateClick(url: string, label: string) {
  if (typeof window === "undefined") return;

  let target: URL;
  try {
    target = new URL(url, window.location.href);
  } catch {
    return;
  }
  const path = target.pathname.replace(/\/$/, "");
  const page = window.location.pathname.slice(0, 90);
  const text = label.replace(/\s+/g, " ").trim().slice(0, 60);

  if (path.startsWith("/susp_")) {
    trackEvent("affiliate_click", {
      product_id: path.split("/").pop() || "home",
      link_text: text,
      source_page: page,
    });
  }

  const cited = (window as Window & {
    cited?: { track?: (name: string, props?: Record<string, string>) => void };
  }).cited;
  cited?.track?.("amare_klik", { page, target: target.pathname.slice(0, 90), label: text });
}

export function formSubmit(formType: "newsletter" | "contact" | "exit-popup") {
  trackEvent("form_submit", {
    form_type: formType,
    event_category: "conversion",
  });
}

export function popupView() {
  trackEvent("popup_view", {
    popup_type: "exit-intent",
    event_category: "engagement",
  });
}

export function ctaClick(label: string, location: string) {
  trackEvent("cta_click", {
    cta_label: label,
    cta_location: location,
    event_category: "engagement",
  });
}

/** Track blog article views for content performance */
export function articleView(slug: string, title: string, category: string) {
  trackEvent("article_view", {
    article_slug: slug,
    article_title: title,
    article_category: category,
    event_category: "content",
  });
}

/** Track affiliate outbound clicks (Amare.com redirects) */
export function affiliateConversion(productId: string, productName: string, clickLocation: string) {
  trackEvent("affiliate_conversion", {
    product_id: productId,
    product_name: productName,
    click_location: clickLocation,
    event_category: "conversion",
    event_label: productName,
  });
}

/** Track how far users scroll on content pages */
export function scrollDepth(depth: 25 | 50 | 75 | 100, slug: string) {
  trackEvent("scroll_depth", {
    scroll_depth: depth,
    article_slug: slug,
    event_category: "engagement",
  });
}

/** Track external outbound links */
export function outboundLink(url: string, label: string) {
  trackEvent("outbound_link", {
    outbound_url: url,
    link_label: label,
    event_category: "navigation",
  });
}

/** Track lead magnet downloads (Gut-Brain Gids, Supplementen Wijzer, etc.) */
export function leadMagnetDownload(magnetName: string, source: string) {
  trackEvent("lead_magnet_download", {
    magnet_name: magnetName,
    traffic_source: source,
    event_category: "conversion",
    event_label: magnetName,
  });
}

/** Track email subscribe completions */
export function emailSubscribe(source: string) {
  trackEvent("email_subscribe", {
    subscribe_source: source,
    event_category: "conversion",
  });
}
