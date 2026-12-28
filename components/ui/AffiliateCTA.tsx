"use client";

import { ArrowRight } from "lucide-react";
import { getAffiliateUrl, isProductUnavailable } from "@/lib/products";
import { storeAffiliateVisit } from "@/lib/affiliate";
import { initiateCheckout } from "@/lib/meta-pixel";
import { affiliateClick } from "@/lib/analytics";

type Variant = "primary" | "secondary" | "urgency";

interface Props {
  label: string;
  product: string;
  /** Optioneel: vaste bestemming (bv. Amare shop-all) in plaats van de productlink. */
  urlOverride?: string;
  variant?: Variant;
  className?: string;
}

const styles: Record<Variant, string> = {
  primary:
    "bg-[var(--color-accent)] text-white hover:opacity-90",
  secondary:
    "bg-transparent text-[var(--color-primary)] border-2 border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white",
  urgency:
    "bg-[var(--color-primary)] text-white hover:opacity-90 shadow-lg",
};

export default function AffiliateCTA({
  label,
  product,
  urlOverride,
  variant = "primary",
  className = "",
}: Props) {
  const url = urlOverride ?? getAffiliateUrl(product);
  const unavailable = !urlOverride && isProductUnavailable(product);

  const handleClick = () => {
    storeAffiliateVisit();
    affiliateClick(url, label);
    // Meta Pixel: track affiliate outbound as InitiateCheckout
    initiateCheckout(product, product);
    // Server-side mirror (CAPI) — survives ad blockers / Safari ITP
    fetch("/api/capi-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: "InitiateCheckout",
        event_source_url: window.location.href,
        custom_data: { content_name: product, content_ids: [product], currency: "EUR" },
      }),
      keepalive: true,
    }).catch(() => {});
    window.open(url, "_blank", "noopener noreferrer");
  };

  if (unavailable) {
    return (
      <span
        aria-disabled="true"
        className={`inline-flex items-center justify-center rounded-full font-bold font-nunito text-sm px-6 py-3 bg-[var(--color-border)] text-[var(--color-text-muted)] cursor-not-allowed ${className}`}
      >
        Tijdelijk niet leverbaar
      </span>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all font-nunito text-sm px-6 py-3 ${styles[variant]} ${className}`}
    >
      {label}
      <ArrowRight size={16} />
    </button>
  );
}
