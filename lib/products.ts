/**
 * VitaalRoute Product Data Access Layer
 *
 * Source of truth: data/products.json (43 products generated from data/products/*.json)
 * Regenerate: npx tsx scripts/generate-product-index.ts
 *
 * Functions:
 *   getAllProducts()       → Product[]
 *   getProduct(slug)       → Product | undefined
 *   getProductsByCategory  → Product[]
 *   getBestsellers()       → Product[]
 *   getRelatedProducts     → Product[]
 *   getAffiliateUrl(id)    → string
 */

import rawProducts from '../data/products.json';
import { SITE_NAME } from './site-config';

export const AFFILIATE_ID = 'susp_2075008';
export const AFFILIATE_BASE_URL = `https://www.amare.com/${AFFILIATE_ID}/nl-nl/`;

// ── Types ──────────────────────────────────────────────────────────────────

export interface Category {
  slug: string;
  nameNL: string;
  descriptionNL: string;
  icon: string;
}

export interface ProductIngredient {
  name: string;
  amount: string;
  form?: string;
}

export interface ProductFAQ {
  q: string;
  a: string;
}

export interface Product {
  // Identity
  slug: string;
  id: string; // alias for slug (backward compat)
  name: string;
  nameNL: string;
  /** Korte productnaam zonder subtitel/variant — voor meta title/description (60/155-tekenlimiet). Valt terug op nameNL. */
  shortNameNL: string;

  // Classification
  category: string;
  taglineNL: string;
  isNew: boolean;
  isBestseller: boolean;
  isPack: boolean;
  priority: number;

  // Description
  descriptionNL: string;

  // Pricing (flat + nested)
  priceRetail: number;
  priceSubscription: number;
  pricing: {
    subscription: number;
    oneTime: number;
    currency: 'EUR';
    savings: number;
    savingsPercent: number;
    /** Looptijd van één doos als dat geen maand is, bv. "15 dagen" */
    period?: string;
  };

  // Images (flat + nested)
  image: string;
  images: {
    primary: string;
    gallery?: string[];
    alt: string;
  };

  // Content
  benefitsNL: string[];
  benefits: string[];
  usageNL: string;
  usage: {
    dosage: string;
    timing: string;
    duration: string;
  };

  ingredientsNL?: ProductIngredient[];
  ingredients?: ProductIngredient[];
  mechanismNL?: string;
  targetAudienceNL?: string;

  // Affiliate
  affiliateUrl: string;
  affiliate: {
    url: string;
    sourceTag: string;
  };

  // SEO
  seoKeywordsNL?: string[];
  tags: string[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };

  // Relations
  synergies?: string[];
  relatedProducts?: string[];
  faqNL?: ProductFAQ[];
  faqs?: ProductFAQ[];

  // Meta
  publishedAt: string;
  updatedAt: string;

  // Voorraad (tijdelijk niet leverbaar bij Amare)
  unavailable?: boolean;

  // Site-zoekfunctie (lib/search.ts). searchPriority: hoger = bovenaan; 0 = geen boost.
  synonyms: string[];
  searchTags: string[];
  searchPriority: number;
}

// ── Categories ─────────────────────────────────────────────────────────────

export const categories: Category[] = [
  {
    slug: 'hersenen',
    nameNL: 'Mentale Fitness',
    descriptionNL:
      'Gut-brain ondersteuning voor focus, stemming en mentale veerkracht.',
    icon: 'Brain',
  },
  {
    slug: 'darmen',
    nameNL: 'Darmen & Digestie',
    descriptionNL:
      'Probiotica, enzymen en superfoods voor een gezonde darmflora.',
    icon: 'Heart',
  },
  {
    slug: 'schoonheid',
    nameNL: 'Schoonheid & Verzorging',
    descriptionNL:
      'Huidverzorging, haarverzorging en collageen van binnenuit.',
    icon: 'Sparkles',
  },
  {
    slug: 'essentials',
    nameNL: 'Dagelijkse Essentials',
    descriptionNL:
      'Vitamines, eiwitten, omega-3 en dagelijkse basisondersteuning.',
    icon: 'Shield',
  },
  {
    slug: 'pakketten',
    nameNL: 'Pakketten & Bundels',
    descriptionNL:
      'Bespaar met onze zorgvuldig samengestelde productbundels.',
    icon: 'Package',
  },
];

// ── Data normalization ──────────────────────────────────────────────────────

interface RawProduct {
  slug: string;
  name: string;
  nameNL: string;
  shortNameNL?: string;
  category: string;
  taglineNL: string;
  isNew?: boolean;
  isBestseller?: boolean;
  isPack?: boolean;
  priority?: number;
  description?: { short: string; long: string };
  pricing?: { subscription: number; oneTime: number; currency: string; savings: number; savingsPercent: number; period?: string };
  images?: { primary: string; gallery?: string[]; alt: string };
  benefits?: string[];
  usage?: { dosage: string; timing: string; duration: string };
  ingredients?: ProductIngredient[];
  mechanismNL?: string;
  targetAudienceNL?: string;
  affiliate?: { url: string; sourceTag: string };
  seoKeywordsNL?: string[];
  tags?: string[];
  seo?: { title: string; description: string; keywords: string[] };
  synergies?: string[];
  relatedProducts?: string[];
  faqs?: ProductFAQ[];
  publishedAt?: string;
  updatedAt?: string;
  unavailable?: boolean;
  synonyms?: string[];
  searchTags?: string[];
  searchPriority?: number;
}

function normalizeProduct(p: RawProduct): Product {
  return {
    slug: p.slug,
    id: p.slug,
    name: p.name,
    nameNL: p.nameNL,
    shortNameNL: p.shortNameNL || p.nameNL,

    category: p.category,
    taglineNL: p.taglineNL,
    isNew: p.isNew ?? false,
    isBestseller: p.isBestseller ?? false,
    isPack: p.isPack ?? false,
    priority: p.priority ?? 99,

    descriptionNL: p.description?.long || p.description?.short || '',

    priceRetail: p.pricing?.oneTime ?? 0,
    priceSubscription: p.pricing?.subscription ?? 0,
    pricing: {
      subscription: p.pricing?.subscription ?? 0,
      oneTime: p.pricing?.oneTime ?? 0,
      currency: 'EUR' as const,
      savings: p.pricing?.savings ?? 0,
      savingsPercent: p.pricing?.savingsPercent ?? 0,
      period: p.pricing?.period,
    },

    image: p.images?.primary || '',
    images: p.images ?? { primary: '', alt: '' },

    benefitsNL: p.benefits ?? [],
    benefits: p.benefits ?? [],
    usageNL: p.usage?.dosage ?? '',
    usage: p.usage ?? { dosage: '', timing: '', duration: '' },

    ingredientsNL: p.ingredients ?? [],
    ingredients: p.ingredients ?? [],
    mechanismNL: p.mechanismNL,
    targetAudienceNL: p.targetAudienceNL,

    affiliateUrl: p.affiliate?.url ?? '',
    affiliate: p.affiliate ?? { url: '', sourceTag: '' },

    seoKeywordsNL: p.seoKeywordsNL ?? p.tags ?? [],
    tags: p.tags ?? [],
    seo: p.seo ?? { title: '', description: '', keywords: [] },

    synergies: p.synergies ?? [],
    relatedProducts: p.relatedProducts ?? [],
    faqNL: p.faqs ?? [],
    faqs: p.faqs ?? [],

    publishedAt: p.publishedAt ?? '',
    updatedAt: p.updatedAt ?? '',
    unavailable: p.unavailable ?? false,

    synonyms: p.synonyms ?? [],
    searchTags: p.searchTags ?? [],
    searchPriority: p.searchPriority ?? 0,
  };
}

// ── Product array ───────────────────────────────────────────────────────────

export const products: Product[] = (rawProducts as RawProduct[])
  .map(normalizeProduct)
  .sort((a, b) => a.priority - b.priority);

// ── Public API ──────────────────────────────────────────────────────────────

export function getAllProducts(): Product[] {
  return products;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** @deprecated use getProduct(slug) instead */
export function getProductById(id: string): Product | undefined {
  return getProduct(id);
}

export function getProductsByCategory(cat: string): Product[] {
  return products
    .filter((p) => p.category === cat)
    .sort((a, b) => a.priority - b.priority);
}

export function getBestsellers(): Product[] {
  return products.filter((p) => p.isBestseller);
}

export function getRelatedProducts(slug: string): Product[] {
  const product = getProduct(slug);
  if (!product?.relatedProducts?.length) return [];
  return product.relatedProducts
    .map((s) => getProduct(s))
    .filter((p): p is Product => !!p);
}

/** True als Amare het product tijdelijk niet levert: CTA's worden dan uitgeschakeld. */
export function isProductUnavailable(productId: string): boolean {
  return getProduct(productId)?.unavailable === true;
}

export function getAffiliateUrl(productId: string): string {
  const p = getProduct(productId);
  if (!p) return AFFILIATE_BASE_URL;
  return p.affiliateUrl || `${AFFILIATE_BASE_URL}${productId}`;
}

/**
 * Product slugs die een DEEP interne productpagina hebben (app/[slug]/page.tsx).
 * Deze pagina's hebben 1000+ woorden handgeschreven content, FAQ schema, en CTA's naar Amare.
 */
const DEEP_PRODUCT_PAGES = new Set([
  'happy-juice-pack',
  'mentabiotics',
  'energy',
  'hl5',
  'restore',
  'sunrise',
  'sunset',
  'edge-plus',
  'nitro-xtreme',
  'triangle-of-wellness-xtreme',
  'magnesium-supplement',
  'omega-3-supplement',
  'vitamine-d-supplement',
]);

/**
 * Retourneert de interne pagina-URL voor elk product:
 * - Deep pages (1000+ woorden) → /[slug] (handgeschreven content)
 * - Overige producten → /producten/[slug] (auto-gegenereerd uit product data)
 *
 * Gebruik deze functie voor ALLE product links op categoriepagina's,
 * product grids, en overal waar producten worden gelinkt.
 */
export function getProductPageUrl(productId: string): string | null {
  if (DEEP_PRODUCT_PAGES.has(productId)) {
    return `/${productId}`;
  }
  // Alle 43 producten hebben een pagina via /producten/[slug]
  return `/producten/${productId}`;
}

/**
 * Controleert of een product een interne pagina heeft (deep of dynamisch).
 * Nu alle 43 producten gedekt: 16 deep + 27 via /producten/[slug].
 */
export function hasInternalPage(productId: string): boolean {
  // Alle producten in de database hebben nu een interne pagina
  return true;
}

// ── SEO meta title/description (60/155-tekenlimiet, CLAUDE.md §13) ─────────

const META_TITLE_MAX = 60;
const META_DESC_MAX = 155;
const BRAND_SUFFIX = ` | ${SITE_NAME}`;

function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + "…";
}

/**
 * Bouwt een product-metatitle die altijd binnen de 60-tekenlimiet blijft,
 * ongeacht hoe lang shortNameNL/taglineNL zijn — geen hardcoded productnamen
 * nodig, werkt voor alle huidige én toekomstige producten.
 */
export function buildProductMetaTitle(shortName: string, tagline: string): string {
  const budget = META_TITLE_MAX - BRAND_SUFFIX.length;
  const candidates = [
    `${shortName} Kopen — ${tagline}`,
    `${shortName} — ${tagline}`,
    `${shortName} Kopen`,
    shortName,
  ];
  const fit = candidates.find((c) => c.length <= budget);
  return (fit ?? truncateAtWord(shortName, budget)) + BRAND_SUFFIX;
}

/**
 * Bouwt een product-metadescription die altijd binnen de 155-tekenlimiet
 * blijft. Val terug op steeds kortere vertrouwenssignalen totdat het past.
 */
export function buildProductMetaDescription(shortName: string, tagline: string): string {
  const base = `${shortName}: ${tagline}.`;
  const longSuffix = " 30 dagen garantie, gratis verzending vanaf €175.";
  const shortSuffix = " 30 dagen garantie.";

  if ((base + longSuffix).length <= META_DESC_MAX) return base + longSuffix;
  if ((base + shortSuffix).length <= META_DESC_MAX) return base + shortSuffix;
  return truncateAtWord(base, META_DESC_MAX - shortSuffix.length) + shortSuffix;
}
