/**
 * Site-zoekfunctie met synoniemen.
 * Een product matcht als alle zoekwoorden voorkomen in naam, omschrijving, synonyms of searchTags.
 * Volgorde: treffer in naam/synoniem/tag vóór alleen omschrijving (anders komt het cafeïnehoudende
 * Mango-pakket bovenaan bij "watermelon"), daarbinnen searchPriority (hoger eerst),
 * dan de bestaande productvolgorde (priority, lager eerst). Niet-leverbare producten onderaan.
 */
import { getAllProducts, getProductPageUrl, type Product } from "@/lib/products";

export interface SearchResult {
  slug: string;
  name: string;
  url: string;
  image: string;
  price: number;
  unavailable: boolean;
}

/** Kleine letters zonder accenten; ook Turkse tekens (ğ, ş, ı) zodat "bagirsak" werkt. */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
}

function matchScore(product: Product, terms: string[]): number {
  const strong = normalizeSearchText(
    [product.name, product.nameNL, ...product.synonyms, ...product.searchTags].join(" | ")
  );
  if (terms.every((t) => strong.includes(t))) return 2;
  const all = `${strong} ${normalizeSearchText(`${product.taglineNL} ${product.descriptionNL}`)}`;
  return terms.every((t) => all.includes(t)) ? 1 : 0;
}

export function searchProducts(query: string, limit = 8): SearchResult[] {
  const terms = normalizeSearchText(query.slice(0, 80)).split(" ").filter(Boolean);
  if (terms.join("").length < 2) return [];

  return getAllProducts()
    .map((product) => ({ product, score: matchScore(product, terms) }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        Number(a.product.unavailable) - Number(b.product.unavailable) ||
        b.score - a.score ||
        b.product.searchPriority - a.product.searchPriority ||
        a.product.priority - b.product.priority
    )
    .slice(0, limit)
    .map(({ product }) => ({
      slug: product.slug,
      name: product.nameNL,
      // Het Mango-pakket heeft zijn hoofdpagina op /happy-juice-pack
      url:
        product.slug === "happy-juice-pack-amare-edge-mango"
          ? "/happy-juice-pack"
          : getProductPageUrl(product.slug) ?? `/producten/${product.slug}`,
      image: product.image,
      price: product.priceSubscription || product.priceRetail,
      unavailable: Boolean(product.unavailable),
    }));
}
