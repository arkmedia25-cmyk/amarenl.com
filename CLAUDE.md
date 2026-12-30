# CLAUDE.md — amarenl.com
# Amare Affiliate Bridge Site | Next.js 14 | Vercel

> Dit is het projectgeheugen voor Claude Code.
> Lees dit bestand volledig voordat je iets aanpast, aanmaakt of verwijdert.

---

## 1. PROJECTOVERZICHT

**Site:** amarenl.com
**Type:** Affiliate bridge site (geen eigen webshop)
**Doel:** Hollandse bezoekers aantrekken → informeren → vertrouwen opbouwen → doorsturen naar amare.com via affiliate link
**Eigenaar:** Onafhankelijke Amare affiliate partner (Nederland)
**Taal:** Nederlands (NL) — alle content, UI, SEO
**Satış sayfası:** amare.com (externe affiliate link — opent altijd in nieuw tabblad)

### Belangrijke Documenten
- Brand Guidelines: [brand-spec.md](brand-spec.md)
- SEO & Keywords: [keywords-ads.md](keywords-ads.md)
- Affiliate Tracking Systeem: [affiliate-tracking.md](affiliate-tracking.md)
- Core Products: [lib/products.ts](lib/products.ts)

---

## 2. TECHNISCHE STACK

```
Framework:     Next.js 16 (App Router)
Taal:          TypeScript
Styling:       Tailwind CSS
Hosting:       Vercel (automatische CI/CD via GitHub)
DNS:           Namecheap → Vercel
CMS/Blog:      MDX bestanden in /content/blog/
E-mail:        Bestaand mailsysteem (zie sectie 9)
Analytics:     Google Analytics 4
Schema:        JSON-LD (Article, Product, FAQ, BreadcrumbList)
Fonts:         Google Fonts (Cormorant Garamond + Nunito Sans)
Icons:         Lucide React
```

### Mappenstructuur

```
amarenl/
├── app/
│   ├── layout.tsx                  → Root layout (GA4, fonts, meta)
│   ├── page.tsx                    → Homepage
│   ├── blogs/
│   │   └── nieuws/
│   │       ├── page.tsx            → Blog overzichtspagina
│   │       └── [slug]/
│   │           └── page.tsx        → Individuele blogpost
│   ├── collections/
│   │   └── amare-wellness-essentials-2/
│   │       └── page.tsx            → Collectie pagina (SEO behoud)
│   ├── happy-juice-pack/
│   │   └── page.tsx                → Product pagina (SEO behoud)
│   ├── supplementen/
│   │   └── page.tsx
│   ├── gewichtsbeheer/
│   │   └── page.tsx
│   ├── schoonheid/
│   │   └── page.tsx
│   ├── over-ons/
│   │   └── page.tsx
│   ├── contact/
│   │   └── page.tsx
│   └── privacy-beleid/
│       └── page.tsx
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── CampaignBanner.tsx      → Bovenkant pagina, maandelijks update
│   ├── sections/
│   │   ├── HeroSection.tsx
│   │   ├── TrustBar.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── Testimonials.tsx
│   │   ├── BlogPreview.tsx
│   │   ├── NewsletterForm.tsx
│   │   └── GuaranteeBlock.tsx
│   ├── ui/
│   │   ├── AffiliateCTA.tsx        → Herbruikbare CTA knop → amare.com
│   │   ├── ExitPopup.tsx           → Exit-intent popup
│   │   └── SchemaMarkup.tsx        → JSON-LD component
│   └── blog/
│       ├── BlogCard.tsx
│       └── BlogContent.tsx
├── content/
│   └── blog/                       → MDX bestanden voor alle blogposts
│       ├── apotheek-of-groenteboer.mdx
│       ├── altijd-moe-ontdek-hoe-cel-energie-jouw-energieniveau-bepaalt.mdx
│       └── amare-triangle-of-wellness-ervaringen-waarom-balans-voeding-en-vitaliteit-samenkomen.mdx
├── lib/
│   ├── blog.ts                     → MDX lees- en parse functies
│   ├── schema.ts                   → JSON-LD generators
│   └── analytics.ts                → GA4 event helpers
├── public/
│   ├── images/
│   ├── robots.txt
│   └── sitemap.xml                 → Automatisch via next-sitemap
└── styles/
    └── globals.css
```

---

## 3. KRITISCHE SEO-REGELS — NOOIT SCHENDEN

### ⚠️ URL-structuur MOET exact overeenkomen met huidige site
De volgende URL's staan geïndexeerd in Google. Ze MOGEN NIET veranderen:

```
/blogs/nieuws/[slug]          → Blog artikelen (App Router: app/blogs/nieuws/[slug])
/collections/amare-wellness-essentials-2
/happy-juice-pack/
/                             → Homepage
```

### Redirect-regels (vercel.json)
Maak een `vercel.json` aan in de root met redirects voor eventuele varianten:

```json
{
  "redirects": [
    {
      "source": "/blog/:slug",
      "destination": "/blogs/nieuws/:slug",
      "permanent": true
    },
    {
      "source": "/nieuws/:slug",
      "destination": "/blogs/nieuws/:slug",
      "permanent": true
    }
  ]
}
```

### Sitemap
- Gebruik `next-sitemap` package
- Alle blogposts automatisch opnemen
- Prioriteit: homepage=1.0, categoriepagina's=0.8, blog=0.6
- Wijzig sitemap.xml NOOIT handmatig — laat next-sitemap dit doen

### Meta tags
- Elke pagina heeft unieke `title` en `description`
- Title format: `[Paginatitel] | AmareNL`
- Description: max 155 tekens, bevat hoofdzoekwoord
- Open Graph tags op elke pagina
- Canonical URL op elke pagina

---

## 4. MERKIDENTITEIT & KLEUREN

### Kleurenpalet (exact — CSS variabelen)

```css
:root {
  --color-primary:     #6B4C8C;  /* Amare diep paars — hoofdkleur */
  --color-primary-light: #9B7FBE; /* Licht paars — hover, secundair */
  --color-accent:      #C8A951;  /* Goud — CTA knoppen, highlights */
  --color-bg:          #FFFFFF;  /* Wit — hoofdachtergrond */
  --color-bg-soft:     #F9F6FF;  /* Heel licht paars — sectie-achtergronden */
  --color-text:        #2C2C2C;  /* Donkergrijs — hoofdtekst */
  --color-text-muted:  #6B6B6B;  /* Grijs — subtitels, meta */
  --color-success:     #4CAF50;  /* Groen — garantie-iconen */
  --color-border:      #E8E0F0;  /* Licht paars-grijs — randen */
}
```

> ⚠️ Gebruik ALTIJD CSS-variabelen. Schrijf NOOIT hardcoded hex-kleuren in componenten.
> De kleuren moeten overeenkomen met amare.com zodat bezoekers een vloeiende overgang ervaren.

### Typografie

```
Koppen (H1-H3):  Cormorant Garamond — elegant, premium
Bodytekst:       Nunito Sans — leesbaar, vriendelijk
CTA-knoppen:     Nunito Sans Semi-bold, normal case (GEEN hoofdletters)
```

### Visuele stijl
- Schoon, minimalistisch, premium
- Veel witruimte
- Subtiele paarse accenten
- Geen drukke achtergronden
- Productfoto's: lichte, luchtige stijl (conform amare.com)

---

## 5. AFFILIATE LINKS — KRITISCHE REGELS

```
Affiliate basis-URL: https://www.amare.com/2075008/nl-nl/
Affiliate ID: 2075008
```

> Zie [affiliate-tracking.md](affiliate-tracking.md) voor het volledige 3-katmanlı takip sistemi.

### Regels voor affiliate links
- Openen ALTIJD in nieuw tabblad: `target="_blank" rel="nofollow noopener noreferrer"`
- NOOIT `rel="sponsored"` weglaten bij betaalde/affiliate links (Google richtlijn)
- Affiliate disclosure ALTIJD zichtbaar op elke pagina (footer + boven productknoppen)
- Gebruik de `AffiliateCTA` component — schrijf NOOIT raw affiliate links inline
- Alle affiliate links MOETEN `storeAffiliateVisit()` aanroepen bij klik

### AffiliateCTA component gebruik
```tsx
// ✅ Correct
<AffiliateCTA
  label="Bestel bij Amare →"
  product="happy-juice-pack"
  variant="primary"
/>

// ❌ Fout — nooit hardcoded
<a href="https://amare.com/...">Bestel nu</a>
```

### Akıllı Yönlendirme (`/go`)
- `amarenl.com/go` — otomatik Amare'ye yönlendirir
- Sosyal medya, e-posta, bookmark için kullan
- Dosya: `app/go/page.tsx`

---

## 6. PRODUCTEN & CATEGORIEËN

### Productcategorieën (7 hoofdcategorieën)

#### 🧠 Hersenen & Mentale Wellness
| Product | Kernboodschap NL |
|---------|-----------------|
| **FundaMentals Pack®** | Complete gut-brain ondersteuning in één pakket |
| **MentaBiotics®** ⭐ | Probiotica voor stemming, stress en mentale veerkracht |
| **MentaFocus®** | Meer focus en mentale helderheid |
| **MentaSync®** | Optimaliseert gut-brain communicatie |
| **Happy Juice Pack** ⭐ | Meest populair — energie, stemming, focus |
| **Amare EDGE®** | Plantaardig nootropicum voor drive en focus |
| **Sleep+™** | Melatoninevrije slaapformule |

#### 🦠 Darmen & Spijsvertering
| Product | Kernboodschap NL |
|---------|-----------------|
| **Probiotics** | 10 miljard CFU's voor darmgezondheid |
| **Digestive** | Spijsverteringsenzymen, minder opgeblazen gevoel |
| **GBX SuperFood** | Superfoods voor dagelijkse vitaliteit |
| **GBX SeedFiber** | Vezels voor gezonde darmflora |

#### ⚖️ Gewichtsbeheer
| Product | Kernboodschap NL |
|---------|-----------------|
| **GBX Fit** | 's Werelds eerste QUADbiotic vetverbrander |
| **GBX Protein** | Plantaardig eiwit voor spierherstel |
| **Amare EDGE®** | Metabolisme-ondersteuning |

#### ✨ Schoonheid — Huid, Haar & Nagels
| Product | Kernboodschap NL |
|---------|-----------------|
| **NeuCollagen™** 🆕 | 6-dimensioneel collageen — huid, haar, nagels, gewrichten, spieren + cortisol |
| **HL5™** | Gehydrolyseerde collageen peptiden, Berry & Peach smaak |
| **DermaBiotics™ Pack** | Gut-skin axis — serum + collagen spray |
| **Skin to Mind™** 🆕 | Neurowetenschappelijke huidverzorging |

#### 🌿 Dagelijkse Essentials
| Product | Kernboodschap NL |
|---------|-----------------|
| **VitaGBX™** | Complete multivitamine — 50+ voedingsstoffen |
| **OmMega** | Omega-3 voor hart, brein en gewrichten |
| **Energy+** | Natuurlijke energie zonder crash |

#### 👶 Kids & Tieners
| Product | Kernboodschap NL |
|---------|-----------------|
| **Kids FundaMentals®** | Gut-brain voor kinderen |
| **Kids VitaGBX™** | 50+ vitamines, GMO-vrij, suikervrij |
| **Kids Mood+™** | Focus, rust en cognitieve prestatie |

#### 🎁 Pakketten & Bundels
- Happy Juice Pack, FundaMentals Pack®, DermaBiotics Pack, Kids Pack
- Altijd tonen als "beste waarde" — hogere orderwaarde → gratis verzending vanaf €100

### Productprioritering op de site
1. **Happy Juice Pack** — meest populair, eerste positie
2. **NeuCollagen™** — nieuwste product (maart 2026), hero banner
3. **FundaMentals Pack®** — best verkochte pakket
4. **MentaBiotics®** — bestseller enkelvoudig product

---

## 7. PAGINA-SECTIES (Homepage volgorde)

```
1. CampaignBanner      → Bovenaan, maandelijks update, paarse achtergrond
2. Header              → Logo + navigatie + affiliate CTA knop
3. HeroSection         → H1 + subtitel + 2 CTA's + NeuCollagen highlight
4. TrustBar            → 5 vertrouwenssignalen (zie hieronder)
5. GuaranteeBlock      → 30 dagen garantie + €8 korting + gratis verzending
6. ProductGrid         → 7 categorieën, prioriteit boven
7. HowItWorks          → 3-stappen proces
8. Testimonials        → 3-5 klantervaringen
9. BlogPreview         → Laatste 3 artikelen
10. NewsletterForm     → Lead magnet (e-book + €8 korting)
11. Footer             → Links + socials + affiliate disclosure
```

### TrustBar inhoud (5 items)
```
🛡️  30 dagen geld-terug-garantie
🎁  €8 korting op eerste bestelling
🚚  Gratis verzending vanaf €100
🌿  100% natuurlijke ingrediënten
⭐  10.000+ tevreden klanten wereldwijd
```

### CTA-hiërarchie
```
Primaire CTA:    "Bestel bij Amare →"           → affiliate link, nieuw tabblad
Secundaire CTA:  "Ontvang gratis advies"         → opent nieuwsbriefformulier
Urgentie CTA:    "Profiteer nu van €8 korting →" → affiliate link + korting highlight
```

---

## 8. BLOG SYSTEEM

### MDX bestandsstructuur
Alle blogposts staan in `/content/blog/[slug].mdx`

### Verplichte frontmatter per artikel
```yaml
---
title: "Titel van het artikel — max 60 tekens"
date: "YYYY-MM-DD"
category: "hersenen | darmen | gewichtsbeheer | schoonheid | hormonen | essentials | kids | lifestyle"
tags: ["tag1", "tag2", "tag3"]
metaDescription: "Max 155 tekens — bevat hoofdzoekwoord"
slug: "exact-zelfde-als-huidige-url-slug"
affiliateCta: true
schema: "Article"
excerpt: "Korte samenvatting voor blogkaart — 1-2 zinnen"
author: "AmareNL Redactie"
image: "/images/blog/[slug]-cover.jpg"
---
```

### Bestaande geïndexeerde artikelen (SLUG MAG NIET WIJZIGEN)
```
apotheek-of-groenteboer
altijd-moe-ontdek-hoe-cel-energie-jouw-energieniveau-bepaalt
amare-triangle-of-wellness-ervaringen-waarom-balans-voeding-en-vitaliteit-samenkomen
```

### Artikelstructuur (template)
```mdx
## [H2 eerste sectie — bevat zoekwoord]
[150-200 woorden inleiding — zoekwoord in eerste 100 woorden]

## [H2 tweede sectie]
[inhoud]

## [H2 derde sectie]
[inhoud]

## Veelgestelde vragen
**Vraag 1?**
Antwoord in 40-60 woorden — helder en direct.

**Vraag 2?**
Antwoord in 40-60 woorden.

**Vraag 3?**
Antwoord in 40-60 woorden.

<AffiliateCTA label="Bekijk dit product bij Amare →" product="[product-slug]" />

## Conclusie
[Korte samenvatting + zachte aanbeveling]
```

### Artikellengte
- Minimum: 800 woorden
- Doel: 1.200 – 1.800 woorden
- Zoekwoorddichtheid: 1-2%

### Blogcategorieën & onderwerpen (rotatie voor dagelijkse automatie)
```
hersenen      → gut-brain axis, serotonine, focus, slaap, stress
darmen        → probiotica, prebiotica, microbioom, spijsvertering
gewichtsbeheer → QUADbiotic, metabolisme, vetverbranding
schoonheid    → collageen, hyaluronzuur, huid, haar, nagels
hormonen      → cortisol, hormoonbalans, menopauze, vrouwengezondheid
essentials    → omega-3, vitamines, dagelijkse routine
kids          → kinderontwikkeling, focus school, gut-brain kids
```

---

## 9. E-MAIL LEAD SYSTEEM

### Integratiepunten (koppelen aan bestaand mailsysteem)
```
1. ExitPopup component    → /components/ui/ExitPopup.tsx
2. NewsletterForm sectie  → /components/sections/NewsletterForm.tsx
3. Blog inline CTA forms  → In MDX blogposts
4. Contact pagina         → /app/contact/page.tsx
```

### Formuliervelden (minimum)
```
- Voornaam (verplicht)
- E-mailadres (verplicht)
- GDPR checkbox (verplicht): "Ik ga akkoord met het privacybeleid"
```

### API route voor formulierverwerking
```
/app/api/subscribe/route.ts  → POST endpoint
```

Verwerk formulierinzendingen via de bestaande mailservice.
Vraag de eigenaar naar de API-sleutel en sla op in `.env.local`:
```
MAIL_API_KEY=
MAIL_LIST_ID=
MAIL_API_URL=
```

### Segmentatietags (voeg toe bij inschrijving)
```
popup-exit     → Via exit-intent popup
blog-organic   → Via blogpost inline form
homepage-hero  → Via homepage hero CTA
nl-audience    → Alle Nederlandse abonnees (altijd toevoegen)
```

### Double opt-in stroom
```
1. Formulier verzonden → API route aangeroepen
2. Mailservice stuurt bevestigingsmail
3. Klik op bevestigingslink → geactiveerd
4. Welkomstmail + e-book PDF link verzonden
5. Automatische e-mailserie start (7 e-mails)
```

---

## 10. EXIT-INTENT POPUP

**Bestand:** `/components/ui/ExitPopup.tsx`

### Triggerlogica
```typescript
// Desktop: mouse verlaat viewport bovenaan
document.addEventListener('mouseleave', (e) => {
  if (e.clientY < 0) showPopup();
});

// Mobiel: detecteer terug-navigatie intent
// via pageshow + visibilitychange events
```

### Cookie-instelling
```
Naam:     amarenl_popup_shown
Waarde:   true
Duur:     30 dagen
```
→ Toon popup maximaal 1x per sessie, daarna pas na 30 dagen opnieuw.

### Popupinhoud (Nederlands)
```
Titel:    "Wacht! Voordat je gaat... 🎁"
Body:
  ✅ E-book: "7 Stappen naar Mentaal Welzijn" (GRATIS)
  ✅ €8 Korting op je eerste bestelling

Formulier:
  [Voornaam]
  [E-mailadres]
  [Ja, stuur mij het gratis e-book! →]   ← primaire CTA, goudkleurig

Onderin klein:
  "🔒 Geen spam. Je kunt je altijd afmelden."

Sluitknop: X rechtsboven
```

---

## 11. CAMPAGNEBANNER

**Bestand:** `/components/layout/CampaignBanner.tsx`

- Staat bovenaan elke pagina, boven de header
- Achtergrond: gradient van `--color-primary` naar `--color-accent`
- Witte tekst, gecentreerd
- Bevat optioneel een countdown timer
- Maandelijks handmatig updaten (geen CMS koppeling nodig)
- Voorbeeld inhoud:

```
🔥 MEI AANBIEDING — Geldig t/m 31 mei |
Bestel 2 producten en krijg 20% korting! →
[Bekijk aanbieding]
```

---

## 12. SCHEMA MARKUP (JSON-LD)

Gebruik de `SchemaMarkup` component op elke pagina.

### Per paginatype
```typescript
// Homepage
{ "@type": "Organization" } + { "@type": "WebSite" }

// Blogpost
{ "@type": "Article" } + { "@type": "FAQPage" }

// Productpagina
{ "@type": "Product" } + { "@type": "Review" }

// Alle pagina's
{ "@type": "BreadcrumbList" }
```

---

## 13. SEO, GEO & AEO REGELS

### On-page SEO (elke pagina)
- Unieke H1 met hoofdzoekwoord
- Meta title max 60 tekens, format: `[Titel] | AmareNL`
- Meta description max 155 tekens
- URL: kort, schoon, Nederlands (`/supplementen/vitamine-d-belang/`)
- Alt-tekst op alle afbeeldingen (Nederlands)
- Minimaal 2 interne links per blogpost
- Canonical tag op elke pagina

### GEO (zichtbaarheid in AI-zoekmachines)
- Begin elke sectie met een duidelijke definitie: "Wat is [X]?"
- FAQ-blokken op elke pagina (min. 3 vragen)
- Link naar gezaghebbende bronnen: Voedingscentrum, RIVM, PubMed
- E-E-A-T signalen: auteursnaam, datum, bronvermeldingen

### AEO (Featured Snippets & People Also Ask)
- FAQ-antwoorden: 40-60 woorden, direct en informatief
- Gebruik lijsten en tabellen (AI prefereert gestructureerde content)
- HowTo schema voor stap-voor-stap artikelen
- Vraagformaat: "Wat is...", "Hoe werkt...", "Is ... veilig?", "Wat zijn de voordelen van..."

---

## 14. JURIDISCHE VEREISTEN (Nederland / EU)

### Verplichte pagina's
- `/privacy-beleid/` — Volledige privacyverklaring (GDPR)
- Cookiebanner bij eerste bezoek — toestemming vragen voor analytics
- Disclaimer op elke pagina (footer)

### Affiliate disclosure (VERPLICHT — overal zichtbaar)
```
Tekst voor footer:
"Deze website bevat affiliate links. Wij ontvangen een commissie
bij aankoop via onze links, zonder extra kosten voor jou."

Tekst boven productknop:
"* Affiliate link — je betaalt hetzelfde bedrag"
```

### Gezondheidsclaims — STRIKT VERBODEN
```
❌ "Dit geneest..."
❌ "Dit behandelt [ziekte]"
❌ "Klinisch bewezen te genezen"
❌ Absolute medische garanties
✅ "Ondersteunt een gezond gevoel"
✅ "Draagt bij aan..."
✅ "Veel gebruikers ervaren..."
✅ Altijd toevoegen: "* Deze uitspraken zijn niet beoordeeld door de NVWA"
```

Referentie: EU Health Claims Regulation, Keuringsraad NL

---

## 15. OMGEVING & COMMANDO'S

### Lokale ontwikkeling
```bash
npm run dev        → Start op localhost:3000
npm run build      → Productie build
npm run lint       → ESLint controle
npm run type-check → TypeScript controle
npx next-sitemap   → Genereer sitemap.xml
```

### Omgevingsvariabelen (.env.local)
```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_AFFILIATE_BASE_URL=https://www.amare.com/[code]/
MAIL_API_KEY=
MAIL_LIST_ID=
MAIL_API_URL=
NEXT_PUBLIC_SITE_URL=https://amarenl.com
```

> ⚠️ Verwijder NOOIT .env.local
> Commit NOOIT .env.local naar Git (staat in .gitignore)

### Vercel deployment
```
Push naar main branch → automatische deployment via Vercel
Preview branches → automatische preview URL
```

---

## 16. CODEERREGELS

### TypeScript
- Strict mode aan (`"strict": true` in tsconfig)
- Interfaces voor alle props
- Geen `any` types

### Naamgeving
- Componenten: PascalCase (`HeroSection.tsx`)
- Variabelen/functies: camelCase (`affiliateUrl`)
- CSS klassen: Tailwind utilities + CSS variabelen
- Bestanden: kebab-case voor pagina's en content

### Componentregels
- Elk component in eigen bestand
- Geen inline styles — gebruik Tailwind + CSS variabelen
- Alle afbeeldingen via `next/image` (automatische optimalisatie)
- Alle links via `next/link` (client-side navigatie)
- Affiliate links: ALTIJD via `AffiliateCTA` component

### Performance
- Lazy loading voor afbeeldingen (automatisch via `next/image`)
- Dynamische imports voor zware componenten (ExitPopup, etc.)
- Core Web Vitals doel: LCP < 2.5s, CLS < 0.1, FID < 100ms
- Font preloading via `next/font/google`

---

## 17. NIET DOEN

```
❌ URL-structuur van bestaande pagina's wijzigen
❌ Slug van geïndexeerde blogposts aanpassen
❌ .env.local verwijderen of overschrijven
❌ Hardcoded affiliate links (altijd via AffiliateCTA component)
❌ Hardcoded hex-kleuren (altijd CSS variabelen)
❌ Affiliate links zonder rel="nofollow noopener noreferrer"
❌ Affiliate links in hetzelfde tabblad openen
❌ Medische claims of garanties over gezondheidsresultaten
❌ Affiliate disclosure weglaten
❌ node_modules aanpassen
❌ next-sitemap configuratie handmatig overschrijven
❌ Automatisch database migraties uitvoeren
❌ Console.log achterlaten in productie — gebruik logger
```

---

## 18. PRIORITEITSVOLGORDE BIJ OPBOUW

Bouw in deze volgorde:

```
Fase 1 — Fundament
  [x] Next.js 14 project initialiseren (TypeScript + Tailwind)
  [x] CSS variabelen instellen (kleuren, typografie)
  [x] Cormorant Garamond + Nunito Sans via next/font
  [x] Layout: Header + Footer + CampaignBanner
  [x] vercel.json met redirects voor SEO

Fase 2 — SEO Kritisch
  [x] Blogposts in lib/blog.ts (16 artikelen)
  [x] /blogs/nieuws/[slug] pagina
  [x] /blogs/nieuws/ overzichtspagina (accordion)
  [x] /happy-juice-pack/ pagina
  [x] /collections/amare-wellness-essentials-2/ pagina
  [x] next-sitemap configureren
  [x] robots.txt

Fase 3 — Homepage
  [x] HeroSection
  [x] TrustBar
  [x] GuaranteeBlock (30 dagen + €8 + gratis verzending)
  [x] ProductGrid (40 producten, 5 categorieën)
  [x] HowItWorks
  [x] Testimonials
  [x] BlogPreview
  [x] NewsletterForm

Fase 4 — Conversie
  [x] AffiliateCTA component
  [x] ExitPopup (exit-intent)
  [ ] E-mail API route (/api/subscribe)
  [x] CampaignBanner met mei-aanbieding

Fase 5 — Categoriepagina's
  [x] /supplementen/
  [x] /gewichtsbeheer/
  [x] /schoonheid/
  [x] /over-ons/
  [x] /contact/
  [x] /privacy-beleid/

Fase 6 — Schema & Analytics
  [x] JSON-LD per paginatype (Organization, Article, FAQ, Product, BreadcrumbList)
  [x] Google Analytics 4 integratie (GT-MKTPDM2M)
  [x] Google Search Console verificatie (googlebc32e3c9c012a1b4.html)

Fase 7 — Automatisering (2026-05-09)
  [x] article-queue.md met 20 geplande artikelen
  [x] article-scheduler skill (.claude/skills/)
  [x] market-research skill
  [x] blog-writer skill
  [x] cron: ma/wo/vr 9:57 auto-publish
  [x] Tailwind animaties gefixt (slide-up, fade-in, bounce-slow)

Fase 8 — Deep Product Pages (TASK 2.1) — 2026-05-17
  [x] /happy-juice-pack — 1000+ woorden, Product+FAQ+Breadcrumb schema, 3 CTA posities
  [x] /mentabiotics — Cerebiome® blend, prebiotica, magnesium
  [x] /energy — Energy+ natuurlijke cafeïne, vitamine C, L-glycine
  [x] /hl5 — HL5 2-Pack collageen, 5g gehydrolyseerd collageen Type 1&3
  [x] /origin — Vegan proteïne shake, 23g plantaardig eiwit
  [x] /restore — Spijsverteringsenzymen, 5 probiotica stammen, lactase
  [x] /sunrise — 22 superfoods, 9 vitamines, morning blend
  [x] /fit20 — wei-isolaat + collageen, 21 aminozuren, magnesiumcitraat
  [x] /sunset — omega-3 avondformule, EPA 520 mg, DHA 223 mg, D3/A/E, astaxanthine
  [ ] /[10e product] — Skin to Mind of VitaGBX

Fase 9 — Data & Infrastructuur — 2026-05-17
  [x] 43 producten in individuele data/products/[slug].json
  [x] data/products.json geaggregeerde index (generate-product-index.ts)
  [x] Statische JSON import in lib/products.ts (client/server compatibel)
  [x] EFSA compliance scanner (scripts/efsa-audit.js)
  [x] Product URL validator (scripts/validate-products.js)
  [x] PostNL/shipping claims verwijderd (Amare handelt verzending)
  [x] Product dropdown menu in Header (desktop + mobiel, click-outside)
  [x] Affiliate URL fixes: ignite-him, ignite-her, skin-to-mind-neunight
  [~] verdikkend-serum-voor-fijn-haar → 500 error (Amare server-side)
```

---

## 31. KEYWORD-GEDREVEN CONTENT + CROSS-LINK NAAR PRODUCTEN — WERKMETHODE (14 september 2026)

**Aanleiding:** Musa stelde voor om echte ingrediëntdata van Amare-producten (Sunrise, Sunset, Nitro
Xtreme — samen Triangle of Wellness Xtreme) te combineren met echte Google Keyword Planner-data, om
artikelen te schrijven op bewezen hoog-volume zoekwoorden en die vervolgens cross-linken naar zowel de
losse producten als het pakket.

**Keyword-onderzoek (Google Ads Keyword Planner, account 971-159-3723 onder MCC "Ark Media"):**
`b12 tekort` en varianten bleken 10k-100k/maand te hebben — het grootste kansgebied van de onderzochte
ingrediënten (taurine, ginseng, biotine lagen ver lager in volume).

**Belangrijke correctie tijdens uitvoering:** vóór het schrijven van een nieuw artikel bleek er al een
live pagina te bestaan op exact dit onderwerp: `vitamine-b12-tekort-symptomen-supplement` (24-06-2026,
in `data/extra-articles.json`, niet gedupliceerd in `lib/blog.ts`). Een tweede, apart artikel schrijven
had opnieuw een cluster-cannibalisatieprobleem gecreëerd zoals in sectie 25/26 al eerder gebeurde met
collageen. **In plaats daarvan is het bestaande artikel verrijkt**, niet vervangen door een duplicaat:
- Een nieuwe sectie "Hoeveel vitamine B12 heb je per dag nodig?" toegevoegd met de echte ADH-waarden van
  het Voedingscentrum (2,8 microgram/dag volwassenen, 3,3 zwangeren, 3,8 bij borstvoeding).
- 4 extra echte PubMed-citaties toegevoegd (Voedingscentrum-encyclopedie + Green/Miller 2022,
  Choudhury et al. 2023 over protonpompremmers, Abuyaman et al. 2024) naast de bestaande NTvG-bron.
- Cross-links naar `/sunrise` en `/triangle-of-wellness-xtreme` toegevoegd, en het artikel toegevoegd aan
  `articleProductMap` in `lib/blog.ts` (stond er nog niet in — geen "Aanbevolen Producten"-widget).

**Technische valkuil ontdekt en opgelost — `linkifyProductMentions()` (lib/blog.ts, rond regel 2364):**
zodra een slug een entry heeft in `articleProductMap`, worden productnaam-vermeldingen in de HTML-content
automatisch omgezet in gestylede links, MITS je de conventie volgt: schrijf de productnaam kaal in
`<strong>ProductName</strong>` (exact gelijk aan `product.name` in de map) en laat het systeem linken —
schrijf NOOIT zelf een `<a href="...">ProductName</a>` met de productnaam als linktekst. Een handmatige
`<a>`-tag met de productnaam erin wordt door dezelfde regex (die tag-blind op tekst matcht) alsnog
gesplitst/dubbel gewikkeld, wat kapotte geneste links oplevert (zelf ondervonden en gefixt deze sessie).
Dit is dezelfde regex-klasse als de eerder opgeloste `linkifyProductMentions` href-collision bug, maar nu
een net iets andere trigger (matcht ook binnen een bestaande handgeschreven `<a>`, niet alleen binnen een
`href`-attribuut). **Bevestigd dat de "Bekijk product →"-knop altijd direct na de EERSTE vermelding wordt
geplakt, ongeacht zinspositie** — dit is bestaand, geaccepteerd sitegedrag (ook zichtbaar op de al langer
live `venkelthee`-pagina), geen nieuwe bug; plaats een productvermelding daarom bij voorkeur aan het einde
van een zin/alinea om afbreking middenin een zin te vermijden.

**Herbruikbare werkmethode voor volgende keywords (foliumzuur tekort, taurine, ginseng):** 1) check ALTIJD
eerst of er al een artikel op dat exacte onderwerp bestaat (`grep` op kernwoord in
`data/extra-articles.json` + `lib/blog.ts`) vóór je een nieuw artikel schrijft — verrijk bestaande content
in plaats van dupliceren; 2) haal echte ingrediëntdata uit `data/products/[slug].json` (niet aannemen);
3) verifieer elke citatie-URL live vóór gebruik (Voedingscentrum-paginanamen zijn niet altijd voorspelbaar
— `vitamine-b12.aspx` bleek te kloppen, maar eerdere sessie ving al een 404 op een geraden URL); 4) gebruik
`<strong>Exacte Productnaam</strong>` voor cross-links, nooit handmatige `<a href>` met productnaam erin,
als het artikel een `articleProductMap`-entry heeft of krijgt.

---

## 32. ADAPTOGENEN-CLUSTER: DUPLICAAT GECONSOLIDEERD + INTERNE LINKING GEFIXT (14 september 2026)

**Aanleiding:** vervolg op de al bestaande GSC-audit van 10-09-2026 (adaptogenen-cluster: 4 pagina's,
0 klikken in 90 dagen, waarvan 1 volledige duplicaat). Musa vroeg expliciet om dit uit te voeren nadat
bleek dat taurine/ginseng te weinig zoekvolume hadden voor eigen artikelen — de bestaande ginseng-content
zat toch al begraven in het duplicaat-artikel.

**Uitgevoerd (commit `739d759`):**
- `adaptogenen-natuurlijke-stressverlichting-ashwagandha-rhodiola` (lib/blog.ts) verwijderd — elke sectie
  erin (Ashwagandha, Rhodiola, Panax Ginseng, Schisandra, Tulsi, zelfde Chandrasekhar 2012-citatie) bleek
  al woordelijk aanwezig op de pillar-pagina `/adaptogenen`. Geen unieke content verloren, vooraf geverifieerd.
- 301-redirect toegevoegd in `vercel.json`: die slug → `/adaptogenen`.
- 1 dode interne link gevonden en gefixt (in `natuurlijke-slaap-supplementen-beter-slapen-zonder-melatonine`,
  `data/extra-articles.json`) — wees nog naar de verwijderde URL.
- Nieuwe "Gerelateerde Artikelen"-sectie toegevoegd op `/adaptogenen` (tussen FAQ en Bronnen) met links naar
  de 3 overgebleven spoke-artikelen — die hadden voorheen **nul** inkomende interne links.
- 1 extra link toegevoegd vanaf de `/edge-plus` productpagina naar de best presterende spoke
  (`ashwagandha-vs-rhodiola-adaptogeen-vergelijking`, positie 18,6 — de beste van de hele cluster).
- Bewust NIET gedaan: `/adaptogenen` toevoegen aan Header-navigatie of homepage — apart te bespreken
  site-IA-besluit, niet meegenomen in deze fix.

**Vervolgcontrole ingepland:** eenmalige scheduled task `adaptogenen-gsc-followup-check`, vuurt op
19 oktober 2026 — haalt dezelfde GSC-cijfers opnieuw op en vergelijkt met de 10-09-2026-baseline.

**Herbruikbare methode (toe te passen op elke content-cluster, niet alleen adaptogenen):** 1) GSC
page-gefilterde query per URL in de cluster (niet de ingebouwde summary-command — die telt maar top-25
queries op, zie [[reference_gsc_api_script]]); 2) check of "duplicaten" écht 100% overlappen vóór
verwijderen (grep beide bestanden, vergelijk citaties/secties woord voor woord — niet aannemen); 3) reken
inkomende interne links per pagina in de cluster — vrijwel altijd is "geen links" de grotere hefboom dan
"content is niet goed genoeg"; 4) voeg redirects + cross-links toe, verifieer met `tsc` + live browser-check
vóór commit.

---

*CLAUDE.md versie: 2.11 | Project: amarenl.com | Framework: Next.js 16 App Router | Taal: NL*
*Laatste update: 14 september 2026 — sectie 32 toegevoegd: adaptogenen-cluster consolidatie +
herbruikbare interne-linking-methode voor toekomstige clusters*

---

## 19-21. GEÇMİŞ OTURUM ÖZETİ (Content Orchestrator → Agency OS → Soro/checklist)

**Content Orchestrator (13 juni 2026) — VEROUDERD:** `server/` package (Node cron + Telegram bot) is
niet het actieve systeem. De echte automatisering draait via GitHub Actions (zie hieronder). Een aparte
Hermes-gateway LaunchAgent bestond ook nog kort, gestopt 28-07-2026.

> **Naamswijziging 2026-09-19:** alle workflow-bestanden zijn hernoemd van `amarenl-*.yml` naar
> `vitaalroute-*.yml` (zelfde inhoud; alleen de kruisverwijzingen in `vitaalroute-weekly-report.yml` zijn
> aangepast). Oudere incidentlogs verderop (o.a. sectie 26, "2026-09-15") noemen bewust nog de oude namen — zo heetten
> de bestanden toen. De `name:`-velden in de workflows ("AmareNL — …") en de `concurrency`-groepen zijn niet
> gewijzigd; `~/.hermes/scripts/portfolio_brief.sh` zoekt op die workflow-`name:`, dus pas ze samen aan.

**Huidige actieve pijplijn (Faz 1+2, GitHub Actions):**
- **Faz 1 — Telegram-onaygate:** artikel-workflows committen niet direct naar `main`. Ze openen een
  `draft/<slug>` PR, sturen een Telegram-bericht met ✅/❌ knoppen
  (`app/api/telegram/webhook/route.ts`), pas na goedkeuring merget/deployt
  `.github/workflows/vitaalroute-promote-draft.yml` automatisch.
- **Faz 2 — Claude API content-motor:** `scripts/generate-article-claude.mjs`, cron ma/wo/vr
  (`vitaalroute-article-claude.yml`). Kiest onderwerp uit `content/article-queue.md`, haalt PubMed-abstracts
  op als primaire bron voor claims, plus optionele context uit `tools/competitor-scraper/` (wekelijkse
  cron, vitaminstore.nl) en `tools/youtube-research/` (wekelijkse cron, YouTube Data API v3) — beide
  puur thema-inspiratie, nooit letterlijk overgenomen.
- **Telegram-approvalbericht bevat een checklist** (n.a.v. Soro-onderzoek 21-08: het enige dat
  consistent goede van slechte AI-SEO-content onderscheidt bleek menselijke review vóór publicatie, geen
  geheime techniek): woordaantal, bron/citatie-check, categorie-overlap, en een harde onderwerp-cluster-
  limiet (`TOPIC_CLUSTER_LIMIT = 3`) die een run bewust overslaat i.p.v. het zoveelste artikel binnen
  een oververtegenwoordigd kernwoord te publiceren — later verder gehard, zie sectie 26.

**Opgeloste incidenten — bewaard voor als het weer gebeurt:**
- *Telegram-PR bleef open ondanks ❌-klik (28-07):* webhook bleek prima te werken — een directe
  curl-call met het juiste `TELEGRAM_WEBHOOK_SECRET` sloot de PR meteen. Vermoedelijk menselijke
  misklik, geen codefout. **Bij herhaling:** test eerst de webhook direct met curl vóórdat je dieper
  zoekt.
- *Vercel free-plan upload-limiet geraakt (28-07, herhaald 30-07):* te veel test-deploys op één dag →
  `DeploymentError: api-upload-free`, 24u block (merges lukken wel, deploy niet). **Bij herhaling:**
  `vercel ls` voor laatste succesvolle deploy-tijd, na 24u `gh run rerun <run-id> --failed`, overweeg
  Vercel Pro als dit vaker voorkomt.
- *Higgsfield-accountverwarring (29-07 → opgelost 27-08):* OAuth koppelde eerst een proefaccount i.p.v.
  het bedoelde account; geen in-sessie manier om te wisselen (vereist MCP-server loskoppelen/opnieuw
  verbinden). **Bij een nieuwe integratie:** vraag ALTIJD vooraf welk account/e-mailadres gekoppeld moet
  worden, vóór de OAuth-flow start.
- *Lead-capture 500-error op alle 6 formulieren (07-08, gefixt):* `fs.writeFileSync` naar
  `data/subscribers.json` crashte op Vercel's read-only serverless filesystem, en de MailerLite-call
  gebruikte een group-**slug** (`nl-audience`) i.p.v. de numerieke group-id die de API verwacht — beide
  gefixt in `app/api/subscribe/route.ts` (group-id nu `185294849333790257`), live geverifieerd met een
  test-submit.
- *GSC trailing-slash duplicate URL's (30-07-melding, **✅ al opgelost bleek te zijn** — geverifieerd
  02-09-2026):* live curl-test bevestigt dat elke trailing-slash-variant al een 308-redirect krijgt naar
  de kanonieke vorm (`/happy-juice-pack/` → `/happy-juice-pack`, idem voor categoriepagina's en
  `/blogs/nieuws/[slug]/`) — Next.js' default `trailingSlash: false` + Vercel's edge-routing doen dit
  automatisch, geen config nodig. De GSC-melding van 30-07 was vermoedelijk verouderde crawldata; geen
  codewijziging nodig, alleen Google laten herindexeren.

**Huidige status per fase:**
- **Faz 3 (Higgsfield):** betaald Starter Plan actief ($15/mo, workspace "ARK Media",
  arkmedia25@gmail.com), niet meer accountgeblokkeerd. **Update 07-09-2026:** live geverifieerd
  (ingelogde browser-sessie, `/me/settings`) — cyclus is op 04-09 zoals verwacht ververst, **200/200
  credits beschikbaar**, usage history sinds de refresh leeg (nog niets verbruikt). Gekozen flow:
  ugc-product-flow (product-only, voiceover, geen nep-testimonial — bewuste ACM/NVWA-keuze).
  **Bewuste keuze (Musa, 07-09):** de geautomatiseerde Faz 6-pijplijn (`vitaalroute-social-daily.yml` →
  `scripts/generate-social-caption.mjs`) blijft ONGEWIJZIGD op zijn huidige statische-afbeelding-
  fallback staan (zie de `NEDEN Higgsfield DEĞİL`-comment bovenin dat bestand, geschreven toen de
  gedeelde creditpool leeg was op 10-08) — dit NIET automatiseren was een expliciete keuze, geen
  vergeten taak. Nieuwe video's blijven ontstaan via een aparte, handmatige Claude Code + browser-
  sessie rechtstreeks tegen Higgsfield (dezelfde werkwijze als de eerdere 71 generaties), niet via de
  GitHub Actions-cron. Wil een toekomstige sessie dit alsnog aan de automatische pijplijn koppelen,
  dan is dat een aparte, bewust te nemen beslissing — niet zomaar oppakken omdat credits weer vol zijn.
- **Faz 4 (Pinterest):** infrastructuur volledig gebouwd (`content/pinterest-queue.json`,
  `scripts/pinterest-queue-notify.mjs`, Telegram ✅/❌-integratie), **wacht op Pinterest Standard
  access-goedkeuring** (app 1582959 — Trial-toegang staat de OAuth `pins:write`-flow nog niet toe).
  Activatiestappen zodra goedgekeurd:
  1. Check status op `developers.pinterest.com/apps/1582959/`.
  2. OAuth-flow met scope `pins:read,pins:write,boards:read`.
  3. Zet `PINTEREST_ACCESS_TOKEN`/`PINTEREST_REFRESH_TOKEN` als Vercel production env var.
  4. Maak de 5 boards aan (namen in `content/PINTEREST_PLAN.md`).
  5. Trigger `vitaalroute-pinterest-queue.yml` handmatig of wacht op de cron (ma/wo/vr/za 09:00).
- **Faz 5 (Meta Ads):** plan vastgelegd, **nog niet gestart**. Budget €10-15/dag, Leads-objective op
  `/gratis-gut-brain-gids`, bestaande Pixel/CAPI-tracking geverifieerd werkend (test-POST naar
  `/api/capi-event` gaf `{"ok":true}`). 2 creatives gekozen: **A** (symptoom+mechanisme,
  gut-brain-illustratie) en **B** (nieuwsgierigheid/vraag, gids-mockup) in
  `content/meta-ads-drafts/` — variant C afgevallen. Volgende stap: ad-account onder bestaande
  Business Manager koppelen (handmatig, geen Marketing API-koppeling deze sessie).

**Techniek-noot voor toekomstige Cowork-device-bridge-sessies:** `git cherry-pick` binnen een
`git worktree` faalde herhaaldelijk op een FUSE-mount lock (`index.lock` kon niet unlinked worden, ook
niet met de `mv`-workaround die bij een gewone commit wél werkt — cherry-pick doet intern een tweede
geneste git-aanroep die de lock opnieuw pakt). **Workaround:** commit direct op de branch i.p.v.
cherry-picken tussen worktrees, of gebruik `gh api` om de commit remote te maken.

---

## 25. COLLAGEEN-CLUSTER — DEFINITIEF CONSOLIDATIE-PLAN MET ECHTE GSC-DATA (3 maanden) — 22 augustus 2026

**Context:** een eerdere sessie-analyse vlagde dit als het grootste cannibalisatie-probleem (~25 artikelen);
dat bleef openstaan na Hermes' PR-batch #38-45 (o.a. magnesium-dedupe, stress/burn-out-fix,
collageen-verdieping, 5 EFSA-fixes). Vandaag verse, exacte GSC-data
opgehaald (Search Console → Performans → Filtre ekle → Sayfa → "Şunu içeren URL'ler" → "collageen" → tab
"Sayfa sayısı", periode 3 maanden) om dit van "waarschijnlijk probleem" om te zetten in een direct
uitvoerbaar plan met echte URL's en cijfers — geen giswerk meer.

**Cluster-totaal (3 maanden, alle collageen-URL's samen):** 325 vertoningen, **1 klik**, CTR 0,3%,
gemiddelde positie **51,3**. Dat is pagina 5+ van Google — praktisch onzichtbaar, ondanks dat er 16 losse
artikelen voor deze zoekintentie met elkaar concurreren.

**Per-pagina werkelijkheid — dit zijn de ENIGE 11 URL's (van 16 in `data/extra-articles.json` + 3 extra in
`lib/blog.ts`, dus 19 totaal) die überhaupt vertoningen krijgen:**
1. `/blogs/nieuws/collageen-essentieel-voor-huid-haar-nagels` — 150 vertoningen — bestaat niet meer als
   levende pagina, staat al permanent (301) geredirect naar `vloeibaar-collageen-hl5-huid-haar-nagels` in
   `vercel.json`. Google toont de oude URL in GSC nog met vertoningen, maar dat verkeer landt al op de
   redirect-bestemming.
2. `collageen-mannen-30-huid-gewrichten-spierherstel` — 100 vertoningen (in JSON, auteur + 1 citatie aanwezig)
3. `collageen-poeder-vs-pillen-vergelijking` — 27 vertoningen (in JSON, auteur + 1 citatie aanwezig)
4. `vloeibaar-collageen-hl5-huid-haar-nagels` — 23 eigen vertoningen + 150 binnenkomend via de redirect
   hierboven = **feitelijk de sterkste pagina van de hele cluster** (in JSON, auteur + 2 citaties, al
   verdiept van 374 → 968 woorden op 20-08, commit `d195c1c`)
5. `mijn-ervaring-collageen-6-maanden` — 12 vertoningen (alleen in `lib/blog.ts`, niet in de JSON)
6. `collageen-gewrichten-pijnverlichting-supplement` — 4 vertoningen (in JSON, GEEN auteur/citatie)
7. `collageen-poeder-vs-vloeibaar-wat-is-beter` — 3 vertoningen (in JSON, GEEN auteur/citatie)
8. `fit20-whey-isolaat-collageen-spierherstel-review` — 2 vertoningen (in JSON, GEEN auteur/citatie, staat
   bovendien in de verkeerde categorie "gewichtsbeheer" i.p.v. "schoonheid")
9. `collageen-poeder-kopen-waar-op-letten` — 2 vertoningen maar wel **de enige klik in 3 maanden** van de
   hele cluster (alleen in `lib/blog.ts`)
10. `hl5-2-pack-collageen-huid-haar-nagels-beste-waarde` — 1 vertoning (alleen in `lib/blog.ts`)

**De overige 10 artikelen uit `data/extra-articles.json` krijgen NUL vertoningen in 3 maanden — volledig
onzichtbaar voor Google:** `collageen-de-complete-gids-2026`, `collageen-peptiden-werkt-echt-wetenschap-
resultaten`, `collageen-type-1-2-3-verschil-huid-gewrichten-haar`, `collageen-vitamine-c-synergie-huid`,
`collageen-resultaten-4-8-12-weken-huid-haar-nagels`, `collageen-bijwerkingen-veilig`, `welke-voeding-
collageen-gids`, `rundercollageen-vs-marine-collageen-verschil`, `collageen-hyaluronzuur-combinatie`,
`plantaardig-collageen-bestaat-dat-echt`.

### Concreet voorstel (klaar om uit te voeren)

**Pilaar/autoriteitspagina:** `vloeibaar-collageen-hl5-huid-haar-nagels` — al de sterkste pagina, al
verdiept, ontvangt al redirect-verkeer van de oude URL.

**Laten bestaan als aparte spoke** (duidelijk andere zoekintentie, eigen echte traffic — niet mergen):
`collageen-mannen-30-huid-gewrichten-spierherstel` (mannen-invalshoek, 100 vertoningen) en
`collageen-poeder-vs-pillen-vergelijking` (vergelijkings-intentie, 27 vertoningen). Wel prominent hub-spoke
linken naar/vanaf de pilaarpagina — exact hetzelfde patroon als vandaag al toegepast op
adaptogenen/gut-brain-axis/probiotica-stammen (commit `034d1d4`).

**301-redirecten naar de pilaarpagina + unieke content erin overnemen (13 artikelen weg):** de 10
nul-vertoning artikelen hierboven + `collageen-gewrichten-pijnverlichting-supplement` (4 vertoningen) +
`collageen-poeder-vs-vloeibaar-wat-is-beter` (3, overlapt inhoudelijk met poeder-vs-pillen) +
`fit20-whey-isolaat-collageen-spierherstel-review` (2, hoort qua categorie sowieso niet in de
schoonheid-cluster thuis).

**Apart beoordelen, niet zomaar mergen:**
- `mijn-ervaring-collageen-6-maanden` (12 vertoningen, testimonial-format) — kan als eigen "ervaring"-spoke
  blijven bestaan, of als sectie in de pilaarpagina verwerkt worden.
- `collageen-poeder-kopen-waar-op-letten` — dit is de ENIGE pagina met een klik in 3 maanden. Niet zomaar
  weg-redirecten; zorg dat de rankende content (en de zoekterm die 'm die klik oplevert) behouden blijft in
  de bestemmingspagina.
- `hl5-2-pack-collageen-huid-haar-nagels-beste-waarde` (1 vertoning) — mogelijk een productpagina-variant;
  checken of dit dubbel is met `/hl5`.

**Verwacht resultaat:** van 19 losse collageen-artikelen (16 JSON + 3 `lib/blog.ts`) naar 3-4 levende
pagina's + gerichte 301's. Geconcentreerd linksignaal en contentdiepte zou de gemiddelde positie van 51,3
significant moeten verbeteren voor de overgebleven pagina's.

**Technische uitvoering:**
1. Nieuwe `permanent: true` redirects toevoegen in `vercel.json` voor de 13 te verwijderen slugs →
   `destination: /blogs/nieuws/vloeibaar-collageen-hl5-huid-haar-nagels`.
2. Entries verwijderen uit `data/extra-articles.json` (en `lib/blog.ts` waar van toepassing) — vóór
   verwijderen: grep elke slug in `app/`/`data/` om interne links te vinden die ernaar verwijzen en die
   bijwerken naar de pilaarpagina.
3. Waar een artikel unieke, niet-overlappende informatie bevat (bv. een specifieke studie, een andere
   dosering-tip), die inhoud overnemen in de pilaarpagina vóór je de bron-pagina redirect — anders gaat die
   informatie verloren.
4. Na deploy: `npm run build` / `npx tsc --noEmit` clean, en handmatig GSC "Dizine eklenmesini iste"
   aanvragen voor de pilaarpagina (GSC-indexeringsquotum is beperkt — bewaar het hiervoor).

**Methode voor toekomstige cluster-checks (herbruikbaar voor stress/slaap-clusters):** Search Console →
Performans → Filtre ekle → Sayfa → "Şunu içeren URL'ler" → typ het cluster-trefwoord → tab "Sayfa sayısı"
geeft direct de per-URL vertoning/klik/CTR-tabel over de gekozen periode. Sneller en preciezer dan aannames
over welke artikelen "waarschijnlijk" cannibaliseren. Stress-cluster en slaap-cluster zijn inmiddels
beide geconsolideerd (PR #75: 7→3 pagina's; PR #71: 4 interne links) — dit was het te volgen voorbeeld
voor toekomstige clusters.

---

## 26. HARDE ONDERWERP-CLUSTER GRENS — voorkomt een nieuwe collageen-situatie (22 augustus 2026)

**Aanleiding:** de collageen-cluster (19 artikelen, gemiddelde Google-positie 51) bleek geen incident
maar het resultaat van hoe `scripts/generate-article-claude.mjs` werkte — zachte prompt-instructies
("kies geen overlappend onderwerp") bleken op dit schaalniveau AANTOONBAAR onvoldoende, ook na een
eerdere zachte patch (het "Collageen voor Mannen 30+" driemaal-incident van 11-08, PR #23/#24/#25).

**Geïmplementeerd — ✅ live (bevestigd 02-09-2026):** een programmatische, niet-onderhandelbare poort in
`generate-article-claude.mjs`: `extractKeywords()` haalt kernwoorden uit een titel,
`checkTopicClusterLimit()` blokkeert een onderwerp zodra een kernwoord al in `TOPIC_CLUSTER_LIMIT`
(= 3) bestaande titels voorkomt. Eén herkansing met het kernwoord uitgesloten; lukt dat niet, dan slaat
de run zichzelf bewust over (`skipped=true`) i.p.v. het zoveelste cluster-lid te publiceren.
`.github/workflows/amarenl-article-claude.yml` is meegewerkt met bijbehorende `if: skipped != true`
guards per stap en een aparte rustige "skipped"-Telegram-melding naast de 🚨 KRİTİK-faalmelding
(voorkomt een vals alarm bij elke bewuste skip) — geverifieerd aanwezig in het huidige workflow-bestand.

**Limiet aanpasbaar:** `TOPIC_CLUSTER_LIMIT = 3` in `generate-article-claude.mjs` — verhogen als dit
later te streng blijkt (een cluster met 3 legitiem verschillende invalshoeken), verlagen als er nóg een
sluipende cluster ontstaat ondanks deze grens.

---


## 27. TRIANGLE OF WELLNESS XTREME — ondervertegenwoordigd in cross-sell (22 augustus 2026)

Musa wees erop dat `/triangle-of-wellness-xtreme` (dag-nacht bundel: Sunrise + Nitro Xtreme + Sunset,
€123,55/maand) een van de belangrijkste producten van de site is maar te weinig naar voren komt.
Gecontroleerd: het product staat wél al op de homepage (`FeaturedProducts`, 3e van 3 uitgelichte
producten), heeft een eigen pagina en een compleet record in `data/products.json`. Het echte gat zat in
`lib/blog.ts`'s `articleProductMap` — de per-artikel "Aanbevolen Producten"-widget onderaan elk
blogartikel: van 55 artikel-entries noemde slechts 4 Triangle of Wellness, tegenover MentaBiotics (19),
HL5 (14), Sunrise/Sunset (10 elk). Het ontbrak zelfs op `supplementen-voor-meer-energie-dit-werkt-echt` —
het artikel dat zowel vanuit de homepage-"Symptoom Wijzer" ("😴 Altijd moe?") als vanuit "Meest Gelezen
Artikelen" wordt gelinkt, dus een van de best bezochte pagina's van de site.

**Fix (lib/blog.ts, gecommit):** Triangle of Wellness Xtreme toegevoegd als extra aanbevolen product aan
3 relevante, al bestaande artikel-entries (alleen toegevoegd, niets verwijderd):
`supplementen-voor-meer-energie-dit-werkt-echt`, `altijd-moe-ontdek-hoe-cel-energie-jouw-
energieniveau-bepaalt`, `ijzer-tekort-vermoeidheid-supplement-nederland` — alle drie energie/vermoeidheid-
thema, waar de "complete dag-nacht energie"-positionering van het pakket direct relevant is. Format
identiek aan bestaande entries gekopieerd. Geverifieerd met `npx tsc --noEmit` (schoon, geen errors).

**Bewust niet gedaan:** niet aan alle 55 artikelen toegevoegd — dat zou de widget spammy maken en het
signaal voor écht relevante producten verzwakken. Alleen toegevoegd waar de dag-nacht/energie-positionering
inhoudelijk klopt. Als Musa dit breder wil (bv. ook bij stress- of slaap-artikelen), is dat een kleine
vervolgstap in hetzelfde bestand.

**Aparte observatie, niet actie ondernomen:** `"b-vitamines-energie-supplement-nederland"` heeft een LEGE
product-array (`[]`) — geen enkel aanbevolen product op dat artikel. Los probleem, niet gerelateerd aan
Triangle of Wellness, maar wel een gemiste conversiekans — waard om ook te vullen.

---

## 28. HOMEPAGE PRODUCT-CAROUSEL + COMMIT VASTGEZET OP VERKEERDE BRANCH (22 augustus 2026)

**Aanleiding:** Musa vroeg om de homepage-banner ("slayd banner") aantrekkelijker te maken en de
belangrijke producten erin te tonen, met de expliciete eis dat dit de site niet trager mag maken.

**Wat is gebouwd (`components/sections/PromoCarousel.tsx`):** de bestaande, dependency-vrije carousel
(die al vlak onder `FeaturedProducts` op de homepage staat) is uitgebreid van 3 tekst-only promoslides
naar 5 productslides met echte productfoto's: **Triangle of Wellness Xtreme** (eerst, per sectie 27 —
was ondervertegenwoordigd), Happy Juice Pack®, HL5™, MentaBiotics®, Sunset. Elke slide: productfoto
(96px, `next/image` met `fill` + vaste `sizes="96px"` in een `w-20/w-24`-vaste container — geen CLS),
badge, titel, subtitel, prijs, CTA-knop die naar de bestaande interne productpagina linkt (niet direct
naar de affiliate-link — de productpagina heeft zelf al de juiste `AffiliateCTA`, schema, FAQ).

**Performance-eis geborgd, geen nieuwe afhankelijkheid:**
- Nog steeds 100% dependency-vrij (geen swiper/slick/embla toegevoegd — `package.json` ongewijzigd op
  dat vlak) — pure React state, zelfde mechaniek als voorheen.
- Nog steeds single-slide-in-DOM: alleen `slides[current]` rendert, dus maar 1 productfoto tegelijk
  wordt opgehaald — niet alle 5 vooraf.
- Geen `priority` op de afbeeldingen (de carousel staat niet in de LCP-kritische zone — `HeroSection`
  heeft al `priority`, `FeaturedProducts` erboven ook niet) — standaard lazy-loading van `next/image`.
- `amarecdn.azureedge.net` stond al in `next.config.mjs`'s `images.remotePatterns`, dus Next's eigen
  image-optimizer (resize naar de daadwerkelijke 96px-weergavegrootte i.p.v. de volledige 800px bron)
  werkt automatisch — minder bytes dan voorheen zelfs, niet meer.

**Geverifieerd:** `npx tsc --noEmit --skipLibCheck -p tsconfig.json` → exit 0, leeg, 0 fouten.

**Branch-verwarring (2e keer, opgelost):** deze sessie's commit (`657fe98`) belandde per ongeluk op een
losstaande `draft/readme-pillar-done`-branch i.p.v. `main` (device-bridge stond niet op `main`
uitgecheckt). Later alsnog gepusht en gemerged als PR #66 (24-08). **Vaste regel om herhaling (dit was
al de 2e keer) te voorkomen:** elke Cowork-device-bridge-sessie start met `git checkout main && git
pull` vóór er iets gecommit wordt.

**Device-bridge techniek-noot:** `nohup ... & disown` om `tsc` op de achtergrond te draaien overleeft
de sandbox niet (elke tool-aanroep draait in een eigen `bwrap`-sandbox die kindprocessen hard beëindigt
bij afsluiten). **Werkt wel:** synchroon draaien binnen één aanroep met `timeout 43` +
`--skipLibCheck`.

---

## 29. COLLAGEEN-CLUSTER CONSOLIDATIE UITGEVOERD + KRITIEKE ONTDEKKING: ONGECONTROLEERDE
AUTO-PUBLISH-PIJPLIJN (23 augustus 2026)

**Context:** een onafhankelijke audit over alle 155 live titels bevestigde de collageen-cluster
(24 artikelen, zie sectie 25) plus kleinere near-duplicate-clusters rond vitamine D/probiotica.

**Uitgevoerd:** 12 artikelen omgeleid naar de pillar-pagina `vloeibaar-collageen-hl5-huid-haar-nagels`
(hun unieke feiten eerst overgenomen — 4 nieuwe secties + 2 FAQ's toegevoegd, content 6935→9987
tekens), 1 artikel omgeleid naar `/fit20` (whey/spierherstel-onderwerp hoort daar topisch beter). 3
dode interne links in 2 overlevende artikelen hersteld naar de pillar-URL. Resultaat:
`data/extra-articles.json` 99→86 entries, `vercel.json` +13 permanente redirects.

**Kritieke ontdekking: `server/auto-publish.ts`** — een volledig aparte, ongecontroleerde
publicatie-pijplijn (leest `data/staging/*.json`, publiceert zonder EFSA-/duplicate-check, direct naar
`git push` + `vercel --prod`) die 8 klaarstaande artikelen bevatte, waaronder een exacte duplicaat van
een net-verwijderde collageen-slug. **Genomen actie:** alle 9 bestanden verplaatst naar
`data/staging/_archived-duplicate-risico-22-08/` (niets verwijderd, niet-destructief) zodat het script
niets meer vindt om te publiceren. Status van het script zelf: zie 29.6 hieronder.

**Git-les:** `git add -A && git commit` liet onder zware lock-contentie stil wijzigingen aan 2 bestanden
vallen zonder foutmelding (commit "slaagde" maar bevatte ze niet — pas zichtbaar via
`git diff --stat HEAD~1 HEAD`). **Les:** vertrouw na een commit tijdens lock-contentie nooit alleen op
exit-code 0 — controleer met `git diff --stat` tegen de parent-commit.

### 29.5 Status: ✅ gepusht en gemerged

`draft/readme-pillar-done` (sectie 26-28, carousel + cluster-gate + Triangle-of-Wellness) en
`draft/collageen-cluster-consolidatie` zijn allebei gepusht en gemerged naar `main`
(PR #66 resp. #64, beide 24-08-2026) — geverifieerd via `gh pr list`.

### 29.6 Openstaand — belangrijk actiepunt voor Musa/Hermes

**Update 02-09-2026 — geverifieerd op de echte Mac:** `crontab -l`, `pm2 list`, `launchctl list` en de
LaunchAgent-plists doorzocht op `auto-publish` — geen enkele treffer. Alleen twee Hermes-gateway-agents
(Python venv) en de `com.amarenl.analytics.competitor-ads`-cron draaien; `server/auto-publish.ts` staat
nergens gepland. Risico bevestigd inactief — geen actie nodig, tenzij iemand de gearchiveerde
staging-map bewust weer in gebruik neemt (zie hierboven, dan eerst dezelfde EFSA-/duplicate-checks
toevoegen als de hoofdpijplijn).

**Nog niet aangepakt (destijds bewust buiten scope):** de near-duplicate-clusters rond magnesium,
vitamine C en probiotica/darmflora die in de onafhankelijke audit naar voren kwamen — alleen het risico
dat de staging-queue ze zou *verergeren* was voorlopig gedeactiveerd. **Update:** de vitamine D-cluster
is inmiddels wél geconsolideerd (PR #74, 5→2 pagina's), net als stress/slaap-cluster (PR #75/#71) en de
auteur/citatie-batch (11 PR's, alle categorieën). Nog steeds open: magnesium, vitamine C,
probiotica/darmflora, dode `.mdx`-bestanden in `content/blog/`, de losstaande `seo-aeo-overhaul`-branch,
`/probiotica-stammen`-herindexering, en het lege productaanbevelingen-array in
`b-vitamines-energie-supplement-nederland` (sectie 27).

### 29.7 Hermes had parallel óók al doorgepakt — ✅ beide veilig gemerged

Hermes' eigen branch `draft/dedupe-batch1` verwerkte parallel 9 van de 14 gevonden clusters
(immuunsysteem, probiotica, darmflora, haaruitval, energy+, + 3 dunne-stub-redirects) — onafhankelijk
geverifieerd (tsc clean, geen dode links, redirects bestaan echt) en veilig naast dit werk gemerged
(PR #50, 23-08). Het enige overlap-punt (`data/staging/007-ijzertekort-supplementen.json`, door beide
branches aangeraakt) is bij de merge correct opgelost — bestand staat nu op het gearchiveerde pad
(geverifieerd 02-09-2026). Magnesium zat niet in deze batch — zie 29.6 voor actuele open clusters.

---

## 30. KRITIEKE BUG: TOEKOMSTIGE PUBLICATIEDATA OP HOMEPAGE (23 augustus 2026)

**Melding van Musa:** de homepage toonde bij artikelen een publicatiedatum van "26 oktober 2026",
terwijl de kalender nog maar 23 augustus 2026 aangaf. Gescand: alle 155 artikelen — **23 artikelen in
`data/extra-articles.json`** hadden een datum tot 2 maanden in de toekomst (`lib/blog.ts` was schoon,
het probleem zat uitsluitend in de automatisch-gegenereerde cluster-batches).

### 30.2 Grondoorzaak

`getAllBlogPosts()` in `lib/blog.ts` sorteert alle artikelen op `date` **aflopend** en toont ze
allemaal onmiddellijk — er bestaat **geen enkele gating-logica** die een artikel pas zichtbaar maakt
op of na zijn eigen `date`-veld. De cluster-batch-commits (bijv. `e478516`, "probiotica-kümesi 5
nieuwe... uit het geplande content-kalender") wezen bewust *toekomstige, gespreide* datums toe — een
poging om een natuurlijk publicatietempo te simuleren voor een "content kalender". Maar omdat de site
alles onmiddellijk toont, zodra zo'n batch commit richting `main` gaat, springen die
toekomst-gedateerde artikelen met de nieuwste datum meteen bovenaan de homepage — precies wat Musa zag.

**Dit raakte niet alleen de zichtbare weergave.** Dezelfde `date`-waarde wordt ook gebruikt voor:
`openGraph.publishedTime`, JSON-LD `datePublished` (in zowel het artikel-schema als het
blog-listing-schema), en `sitemap.xml`'s `lastmod` (via `next-sitemap.config.js`). Een toekomstige
`datePublished` in structured data is voor Google potentieel **schadelijker** dan de zichtbare bug —
het kan wijzen op spam/onbetrouwbare content-signalen bij een YMYL-site.

### 30.3 Fix — uitgevoerd op branch `draft/fix-future-dates` (commit `64b21e1`)

Gebaseerd op `origin/main` (`3be0ae9`), via `git worktree` (zelfde techniek als sectie 28/29).

**1. Databron gerepareerd:** de 23 foute datums herverdeeld over de laatste 23 dagen t/m gisteren
(22-08-2026), met behoud van hun onderlinge (foute) volgorde — het artikel met de verste toekomstdatum
kreeg de meest recente nieuwe datum, enzovoort. Dit repareert de sortering én de OG/JSON-LD/sitemap-
metadata in één keer. `data/extra-articles.json` blijft 99 entries — er is niets verwijderd, alleen
`date`-velden gecorrigeerd.

**2. Zichtbare datumweergave volledig verwijderd** (op expliciet verzoek van Musa, als permanente
bescherming tegen een herhaling van deze bugklasse, ook als een toekomstige batch-generatie opnieuw
een foute datum zou toewijzen):
- `components/sections/BlogPreview.tsx` (homepage "Wellness Tips & Insights") — Calendar-icoon +
  datumregel onder de excerpt verwijderd.
- `components/blog/BlogAccordion.tsx` (blog-overzichtspagina, `/blogs/nieuws`) — datumregel onder de
  titel verwijderd.
- `app/blogs/nieuws/[slug]/page.tsx` (artikelpagina) — datumbadge in de header verwijderd.

**Bewust NIET verwijderd:** `post.date` in `openGraph.publishedTime` en de JSON-LD `datePublished`-
velden blijven bestaan — die zijn onzichtbaar voor bezoekers maar nuttig voor Google, zolang de
onderliggende waarde klopt (wat nu het geval is na stap 1).

**Geverifieerd:** `npx tsc --noEmit --skipLibCheck` clean (0 fouten). Nul artikelen met een
toekomstige datum meer in `data/extra-articles.json` (was 23, nu 0). Grep-sweep over alle
`app/`/`components/`-bestanden bevestigt geen andere plek meer waar `post.date` zichtbaar gerenderd
wordt.

### 30.4 Merge-conflict met de collageen-consolidatie — ✅ correct opgelost

5 van de 23 datum-gecorrigeerde slugs overlapten met slugs die `draft/collageen-cluster-consolidatie`
(sectie 29.2) naar de pillar-pagina omleidde. Bij de merge is de verwijdering geaccepteerd (het
artikel bestaat niet meer los, dus de datum-fix was toch niet meer relevant) — bevestigd correct:
collageen-cluster staat nu op 3 slugs (geverifieerd 02-09-2026).

### 30.5 Grondoorzaak nog niet structureel opgelost — actiepunt voor Hermes

Deze fix repareert de bestaande 23 datums en verbergt de weergave overal, maar **lost niet op** dat een
toekomstige cluster-batch-generatie opnieuw een datum in de toekomst zou kunnen toewijzen (de
onzichtbare OG/JSON-LD-metadata zou dan opnieuw fout zijn, ook al valt het bezoekers niet meer op).
Aanbeveling voor wie het volgende cluster-batch-script schrijft of aanpast: wijs nooit een `date` toe
die verder in de toekomst ligt dan vandaag — gebruik `new Date().toISOString().slice(0,10)` (zoals
`scripts/generate-article-claude.mjs` al correct doet, zie regel 617) in plaats van een vooruit-
geplande "content kalender"-datum, tenzij er ook een echt gating-mechanisme in `getAllBlogPosts()`
wordt gebouwd dat toekomstige artikelen pas toont op hun eigen datum.

### 30.6 Status: ✅ gepusht en gemerged

`draft/fix-future-dates` is gepusht en gemerged naar `main` (PR #51 + PR #52, 23-08-2026) — net als
`draft/readme-pillar-done`, `draft/collageen-cluster-consolidatie` en Hermes' `draft/dedupe-batch1`
(sectie 29.7). Alle vier geverifieerd via `gh pr list`.

### 30.7 Kleine opruiming: kapotte git-ref — ✅ inmiddels vanzelf opgelost

Tijdens die sessie ontstond per ongeluk een kapot bestand `.git/refs/heads/draft/collageen-cluster-
consolidatie.lock.old` (0 bytes, restant van een lock-recovery `mv` in sectie 28/29) dat `git branch
-a`/`git fetch --all` deed falen met `fatal: bad object refs/heads/...`. Kon niet verwijderd worden
vanuit deze sessie (FUSE-bridge "Operation not permitted", zelfs met `mv`). **Update 02-09-2026:**
geverifieerd op de echte Mac — `.git/refs/heads/draft/` bestaat niet meer en er staan geen
worktrees geregistreerd (`git worktree list` toont alleen de hoofd-checkout). Al opgelost, geen actie
meer nodig.

---

## 🧩 2026-09-15 — Artikel-pipeline: Anthropic → Gemini (Anthropic-krediet op)

**Symptoom:** `amarenl-article-claude.yml` faalde sinds 13-09-2026 bij elke run binnen ~30 seconden.

**Oorzaak (geverifieerd met een directe API-call):**
```
400 invalid_request_error: "Your credit balance is too low to access the Anthropic API."
```

**Fix (gecommit):**
- Nieuw: `scripts/anthropic-compat-gemini.mjs` — shim die de Anthropic-SDK-interface nabootst
  (`new Anthropic({apiKey})`, `client.messages.create({model, max_tokens, system, messages})`)
  maar intern Google's **OpenAI-compatibele Gemini-endpoint** aanroept.
- In `scripts/generate-article-claude.mjs` is **alleen de importregel** gewijzigd:
  `import Anthropic from "@anthropic-ai/sdk";` → `import Anthropic from "./anthropic-compat-gemini.mjs";`
- `.github/workflows/amarenl-article-claude.yml`: `GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}`
  toegevoegd (`ANTHROPIC_API_KEY` blijft staan omdat het script die bij de start controleert).
- Repo-secret `GEMINI_API_KEY` gezet.

**Belangrijk voor latere wijzigingen:**
- De shim laat **altijd** `GEMINI_API_KEY` uit de omgeving voorgaan op de (dode) Anthropic-key die
  als `apiKey` wordt meegegeven. Draai die volgorde niet om.
- Model instelbaar via `GEMINI_MODEL` (default `gemini-2.5-flash`), endpoint via `GEMINI_BASE_URL`.
- Terug naar Anthropic: krediet opladen **en** de importregel terugzetten op `@anthropic-ai/sdk`.

**Quota:** de Gemini free tier is gratis maar **niet onbeperkt** (RPM/TPM/RPD per project; RPD reset
om middernacht Pacific tijd). Actuele limieten: https://aistudio.google.com/rate-limit

### ⚠️ Twee parallelle systemen schrijven naar hetzelfde bestand

`data/extra-articles.json` wordt door **twee** onafhankelijke processen geschreven:

1. **GitHub Actions** (`amarenl-article-claude.yml`) — commit `data/extra-articles.json` +
   `public/sitemap.xml`.
2. **Hermes cron** (job `42fc71dcca93` in het `default`-profiel, workdir `~/projects/amarenl.com`)
   — schrijft naar hetzelfde bestand.

Gevolg op 15-09-2026: tijdens een testrun van (2) is het bestand teruggebracht van **75 naar 1
artikel** (een test-payload). Hersteld met `git checkout -- data/extra-articles.json` (75 artikelen).
**Nooit beide tegelijk laten lopen** en nooit het hele bestand door een model laten herschrijven.

**Maatregelen die al genomen zijn (Hermes-kant):**
- De Hermes-cronprompts van `42fc71dcca93`, `1137ceb04673` en `de8fde06b5ce` zijn voorzien van een
  blok met **absolute paden** (in Hermes draaien cron-tools niet in de workdir — `pwd` geeft
  `/Users/ark/.hermes`), een verbod op testbestanden en een verbod op het herschrijven van het
  hele JSON-bestand.
- Toevoegen gaat nu via `~/.hermes/scripts/amarenl-append-article.py <nieuw-artikel.json>`:
  valideert verplichte velden + dubbele slug, maakt een backup, schrijft atomisch en verifieert
  daarna. Het model schrijft alleen nog een **los** JSON-bestand met het nieuwe artikel.

### Onderwerp-queue

`content/article-queue.md` is een **redactieplan, geen checkboxlijst** — er zijn geen `[ ]`/`[x]`
markers. Het script leest het hele document en geeft het samen met de bestaande artikelen aan het
model; de keuze is dus **modelgebaseerd**. Er is daarom geen harde garantie dat een al geschreven
onderwerp nooit opnieuw gekozen wordt: het `queue_topic_matched`-veld in de log is het enige
controlespoor. Wil je dezelfde harde garantie als bij vital4you/wearkmedia, dan moet de queue een
expliciete statusmarkering per regel krijgen (nog niet gedaan).

**Let op:** de queue-header waarschuwt zelf dat de keyworddata van 10-09-2026 nog niet tegen de
81+ bestaande artikelen (`data/extra-articles.json` + `lib/blog.ts`) is gecontroleerd.

---

## 2026-09-17 — Interne links zijn nu VERPLICHT in elk artikel

**Aanleiding:** een steekproef van de laatste 12 artikelen in `data/extra-articles.json` toonde
**0 productlinks en 0 categorielinks** (10 van de 12 artikelen hadden zelfs geen enkele interne
link). Er was dus geen doorstroom van bezoekers en geen kliks — precies het tegenovergestelde van
wat de site nodig heeft.

**Wat er is gebouwd** (in `scripts/generate-article-claude.mjs`):
- `collectProductTargets()` — leest de 40 producten uit `data/products.json`; hun URL is
  `/producten/<slug>` (dynamische route `app/producten/[slug]`).
- `collectCategoryTargets()` — vaste lijst van 15 echte topic-/categoriepagina's, gekruist met de
  bestaande mappen in `app/`, zodat er **nooit** naar een 404 gelinkt wordt.
- `ensureCrossLinks()` — controleert de content en vult aan indien nodig.

**De regel (per artikel):**
1. minimaal **2 productlinks** — `<a href="/producten/<slug>">Productnaam</a>`
2. minimaal **1 categorie-/themiapagina** — `<a href="/supplementen">supplementen</a>`
3. minimaal **2 artikellinks** — `<a href="/blogs/nieuws/<slug>">Titel</a>` (bestaande regel)

**Twee vangnetten, zodat dit nooit meer stilletjes misgaat:**
- De prompt noemt de regel nu expliciet én geeft de volledige lijst geldige doelen mee (het model
  kan dus geen slugs meer verzinnen die in een 404 eindigen).
- Voldoet het model toch niet, dan voegt `ensureCrossLinks()` automatisch een kort blok
  **"Gerelateerde producten & categorieën"** toe met geldige links. Er wordt dus **nooit** een
  artikel afgekeurd om links — en er gaat **geen** artikel meer live zonder interne links.

**Geverifieerd (17-09-2026):**
- Unit-test met de echte functies uit het script: **13/13 geslaagd**; elk doel bestaat aantoonbaar
  als route in `app/`.
- De live run van 17-09 sloeg het onderwerp over wegens de **cluster-limiet** (kernwoord
  "vitamine" 9x, limiet 3) en stuurde daarover een Telegram-bericht. Dat is een bestaande,
  gewenste anti-kanibalisatie-regel — geen fout van deze wijziging.

**Verwante regel:** artikelen moeten ook inhoudelijk bij de gelinkte producten/categorieën passen
(geen willekeurige links). De prompt vermeldt dit expliciet.

---

## 2026-09-17 — Kuyruk FR-standardına getirildi + probiotica-vergelijking geschreven

**Aanleiding:** operator vroeg de status van de "populaire keywords → artikel-kuyruğu" taak te
controleren en, indien onaf, over te nemen — met expliciete nadruk op **geen dubbele content**.

**Wat is gedaan:**
1. **Volledige cross-check** van de 10-09-2026 keyword-data tegen **alle 121 bestaande artikelen**
   (77 `data/extra-articles.json` + 44 `lib/blog.ts`, content zelf doorzocht, niet alleen titels).
   Resultaat in `content/article-queue.md` sectie "🆕 17 EYLÜL 2026": bijna elke ogenschijnlijke
   "gap" bleek al gedekt (ashwagandha, collageen/omega-3/vitamine-C/D vs concurrentiemerken,
   magnesium-vorm, darmflora-stappen, natuurlijk afvallen) — met bewijs per item (welk artikel
   het al dekt).
2. **Eén bevestigd gat gevonden en geschreven:** een "Kruidvat, Lucovitaal of Orthica"-
   vergelijkingssectie ontbrak bij probiotica, terwijl dit format al bestond voor 4 andere
   producten. Toegevoegd aan `beste-probiotica-2026-kopen-vergelijken` (**enrichment, geen nieuw
   artikel** — dezelfde regel als de b12-sessie van 14-09). Commit `e1646e4`, gepusht.
   - Concurrentiedata is **echt, via live web search geverifieerd** (orthica.nl officiële prijs
     €17,50/30 caps; Kruidvat/Lucovitaal productpagina's) — **niet verzonnen**. Waar een cijfer
     niet op het etiket stond (Lucovitaal KVE), staat er letterlijk "niet vermeld", geen gok.
   - Build + lokale server geverifieerd (`/restore`, `/mentabiotics`, `/darmgezondheid` → 200).
3. **`kids`-categorie afgeraden** voor de queue: geen Amare-product, verwaarloosbaar volume,
   enkel concurrentiemerk-zoekopdrachten ("davitamon").
4. **Los hiervan, apart gevonden en gefixt:** de dagelijkse Telegram-artikelcron
   (`~/.hermes/profiles/amarenl/scripts/artikel_send.py`, andere queue dan hierboven — vaste map
   met 25 oude artikelen) was sinds 15-09 **dezelfde 3 artikelen aan het herhalen** (queue was op
   en wrapte stilletjes terug naar #1). Script aangepast: bij een lege queue stuurt het nu een
   waarschuwing i.p.v. te herhalen; progress-teller gereset zodat het niet morgen alsnog #04 (al
   gepubliceerd) opnieuw stuurt.

**Voor de volgende sessie — om dubbel werk te voorkomen:**
- De queue-status in `content/article-queue.md` is nu up-to-date tot 17-09-2026. Lees eerst die
  "🆕 17 EYLÜL 2026"-sectie voordat je nieuwe onderwerpen voorstelt uit de 10-09-data — de meeste
  zijn al als "gedekt" gemarkeerd mét bewijs.
- Het enige queue-item van deze ronde staat op `[x]` (gedaan). Geen nieuwe probiotica-vergelijking
  meer schrijven.
- De Telegram-artikelcron (`artikel_send.py`) is een **apart systeem** van de website-blogpijplijn
  hierboven — verwar ze niet. Die map (`~/projects/worldcup-shorts/social-media/artikelen/`) heeft
  nog steeds maar 25 statische bestanden; als die queue weer leeg raakt, waarschuwt het script nu
  in plaats van te herhalen, maar er is nog geen nieuwe content toegevoegd aan die map.

---

## 2026-12-04 — Product tijdelijk niet leverbaar: vlag in plaats van pagina offline halen

Amare NL leverde Restore en Ignite for HIM niet meer (hun product-URL redirect naar shop-all). Sunset stond kort ook uit, maar is op 04-12 op verzoek van de eigenaar weer als beschikbaar gemarkeerd (live Amare-link redirectte op dat moment nog naar shop-all: bij klachten eerst die link controleren). Pagina's NIET op 404 zetten: `/sunset` stond op positie ~3 in Google. In plaats daarvan: `"unavailable": true` in `data/products/<slug>.json` + `npx tsx scripts/generate-product-index.ts`.
- `AffiliateCTA` toont dan automatisch "Tijdelijk niet leverbaar" (geen klik, geen tracking), `StickyMobileCTA` verdwijnt.
- `UnavailableNotice` (bovenaan `/restore` en `/producten/[slug]`) toont alternatieven + een affiliate-knop naar Amare shop-all, zodat de bezoeker met affiliate-ID in de winkel blijft.
- Schema krijgt `OutOfStock`. Terugzetten: vlag verwijderen (of `false`), index opnieuw genereren. Alternatieven per pagina staan in de page-bestanden zelf.
- Controleer eerst live of de product-URL weer werkt (`curl`/browser: redirect naar `/shop-all` = nog niet leverbaar), vóór je de vlag weghaalt.

---

## 33. YAPILAN İŞLER VE KURALLAR (29 Aralık 2026) — aynı işi tekrarlama

### Yapıldı, tekrar yapma
- 14 affiliate linki `susp_2075008` formatına çevrildi; NeuCollagen önerileri NexCollagen oldu; menüye NexCollagen eklendi.
- Görseller: `images.unoptimized: true` (Vercel görsel kotası 402 verdi; ücretli plan istenmiyor).
- Tıklama ölçümü: `lib/analytics.ts` `affiliateClick()` → GA4 `affiliate_click` + Cited `amare_klik`.
- Başlık/açıklama yenilendi: `vermoeid-na-griep-...` ve `venkelthee-...`. Başlangıç değeri (28.09–27.12): griep 3 tık / 836 gösterim / poz 9,1; venkelthee 5 / 494 / 8,2. ~19.01.2027'den önce tekrar değiştirme, sonra bu sayılarla karşılaştır.

### Kurallar
- Affiliate linkini her zaman `https://www.amare.com/susp_2075008/nl-nl/...` yaz, çünkü `susp_` olmadan ürün sayfası 404 verir ve satış yazılmaz.
- Yeni satış düğmesi `window.open` kullanıyorsa `affiliateClick()` çağır, çünkü otomatik dinleyici yalnız `<a>` linklerini sayar.
- `npm run build` `public/sitemap.xml`'i değiştirir; ilgisiz commit'ten önce `git checkout public/sitemap.xml`.

### Açık
- `restore`, `sunset`, `skin-mind-collection` Amare'de mağaza ana sayfasına yönleniyor (`sunset` sitede stokta görünüyor).

### Ölçüm ve analiz kuralları (tüm siteler)
- Cited (https://cited-ark.fly.dev, 4 site) 29.12.2026 öncesi ülke ve ziyaretçi sayılarını YANLIŞ kaydetti (hepsi US); o döneme güvenme, çünkü Fly'ın kendi IP'si okunuyordu (düzeltildi).
- Arama analizinde Search Console'u esas al; Cited'deki kullanıcının kendi ziyaretleri BAE (AE) görünür, çünkü kullanıcı Dubai'de.
- Rapor/audit dosyasındaki bir tespiti uygulamadan önce canlıda yeniden ölç, çünkü eskimiş olabilir (25.12 raporundaki "yeni yazılara link yok" 29.12'de geçerli değildi).

---

## 34. TELEGRAM ONAY BUTONU (29 Aralık 2026) — yarım kaldı, buradan devam

### Yapıldı
- Buton 401 veriyordu (botun kayıtlı anahtarı eskiydi). Bot yeniden kaydedildi: `gh workflow run vitaalroute-telegram-webhook.yml`. `scripts/ensure-telegram-webhook.sh` artık her çalışmada yeniden kaydeder.

### Açık
1. Buton hâlâ 500 veriyor: Vercel'deki `GH_DISPATCH_TOKEN` geçersiz ("Bad credentials"). Kullanıcı yeni fine-grained token üretip Vercel'e kendisi yazacak (yalnız `amarenl.com` reposu; Contents + Pull requests: read/write). Sonra yeniden deploy et ve ❌ Reddet ile test et.
2. KARAR (29.12): yeni yazılar yalnız kullanıcı onayıyla yayınlanır. `vitaalroute-publish-next-draft.yml` kapatıldı (`gh workflow disable`); tekrar açma, çünkü onay beklemeden yayınlıyordu. Token düzelene kadar yeni taslak onayını kullanıcı sohbette verir.
3. Bot adı hâlâ "AmareNL İçerik Botu" (kullanıcı BotFather `/setname` ile değiştirir).

### Kurallar
- Buton çalışmıyorsa önce `vercel logs --project amarenl-com --since 30m --json` ile durum koduna bak, çünkü `getWebhookInfo` adresi doğru gösterse de anahtar yanlış olabilir.
- Taslak yayınlamadan önce dosyaların `main`'de olup olmadığına bak, çünkü eski paketler yayınlanmış yazıları yeniden içerebiliyor (wearkmedia #85: 11 dosya zaten canlıydı).

## 35. ARAMA VE ÜRÜN REHBERİ (30 Aralık 2026) — yayında

- Arama: `lib/search.ts`, `/api/search`, `components/layout/ProductSearch.tsx`. Takma ad eklemek için ürün JSON'una `synonyms` / `searchTags` / `searchPriority`, sonra `npx tsx scripts/generate-product-index.ts`.
- "Goed om te weten" bloğu: `components/sections/ProductGuide.tsx` (7 sayfa; fiyatlar ürün verisinden).
- Karşılaştırma için başlangıç (28.09–28.12): ürün sayfaları 645 gösterim / 23 tık; "happy juice" aramaları 99 / 3. ~10.02.2027'de karşılaştır.
- Sunset: Amare'de şu an stokta yok, ama kullanıcı isteğiyle (30.12) sitede "yok" yazısı kaldırıldı; düğme Amare'ye gidiyor (mağaza ana sayfasına yönleniyor). Amaç ilgiyi ölçmek: GA4 `affiliate_click` (product_id=sunset) ve Cited `amare_klik`. Yazıyı geri koyma.
- Açık: (2) Kanıtsız puanlar ("4.8/5 (750+ reviews)", 11 üründe 4.5/500) duruyor. (3) Amare NL banner'ı ücretsiz kargo için 100 € diyor, sitede 175 € yazıyor; doğrulanmalı.

## 36. ÜRÜN "DE FEITEN" BLOĞU VE ETİKET DÜZELTMELERİ (30 Aralık 2026) — yayında

- `components/sections/ProductFacts.tsx` tüm ürün sayfalarında: kısa cevap, fiyat tablosu, etiket tablosu (`data/labels.json`, kaynak linkli), AB 432/2012 alıntıları, EFSA kafein, "Laatst bijgewerkt" tarihi.
- Etiket değişirse `data/labels.json` ve `UPDATED_ISO`/`UPDATED_NL` değerlerini birlikte güncelle, çünkü tarih elle yazılı. 90 günde bir kontrol (sıradaki ~30.03.2027).
- Energy+ kafein İÇERMİYOR (Amare içerik listesi); kafein iddiası yazma. MentaBiotics: yeşil çay 230 mg, L-glutamine 100 mg.
- Sunset: NL etiket görseli eski (498/207 mg); 2026 DE/FR etiketleri 520/223 mg, sitede bu kullanılıyor.
- Rakam yazmadan önce Amare etiket görselini oku, çünkü eski site metinleri yanlış çıktı.
- Etiketi olmayan ürünlerde (NexCollagen, Restore, Ignite, serum/şampuan) içerik tablosu yok; tahmin ekleme.
- Puan, yorum sayısı ve "10.000+ klanten" kaldırıldı (30.12), çünkü kaynağı yoktu. Gerçek yorum sistemi olmadan puan ekleme.

- Gratis verzending: vanaf €100 (bevestigd door de eigenaar, 30.12.2026). Schrijf nooit meer €175. Homepage-testimonials blijven op verzoek van de eigenaar staan.
