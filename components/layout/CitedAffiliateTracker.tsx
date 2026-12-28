"use client";

import { useEffect } from "react";
import { affiliateClick } from "@/lib/analytics";

/**
 * Amare affiliate tıklama ölçümü (GA4 + Cited).
 * <button> + window.open kullanan yerler affiliateClick'i kendisi çağırır.
 *
 * Neden global dinleyici: affiliate linkleri 40+ yerde geçiyor (elle yazılmış
 * sayfalar, ürün kartları, makale HTML'i). Her linke tek tek `data-cited-event`
 * eklemek yerine document üzerinde yakalama fazında tek dinleyici kuruyoruz;
 * böylece sonradan eklenen linkler ve dangerouslySetInnerHTML içindeki linkler
 * de ölçülür.
 *
 * Cited olayı: `amare_klik` (GA4: `affiliate_click`)
 *   page   → tıklamanın yapıldığı vitaalroute.nl sayfası
 *   target → amare.com hedef yolu (hangi ürün)
 *   label  → link metni (hangi buton)
 *
 * Amare sipariş e-postası saat damgası + bu olay = birebir atıf.
 */
const AFFILIATE_HOST = "amare.com";

export default function CitedAffiliateTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href*="amare.com"]') as HTMLAnchorElement | null;
      if (!anchor || !anchor.href) return;

      let host = "";
      let path = "";
      try {
        const url = new URL(anchor.href, window.location.href);
        host = url.hostname.replace(/^www\./, "");
        path = url.pathname;
      } catch {
        return;
      }
      if (host !== AFFILIATE_HOST && !host.endsWith(`.${AFFILIATE_HOST}`)) return;

      affiliateClick(anchor.href, anchor.textContent || "");
    };

    // Yakalama fazı: link başka bir katmanda durdurulsa bile olay yazılır.
    // `click` orta tuşu/ctrl+tıklamayı kapsamaz, `auxclick` onları kapsar.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
}
