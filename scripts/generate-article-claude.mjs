#!/usr/bin/env node
/**
 * VitaalRoute Article Generator — Claude API (Faz 2)
 *
 * Reads content/article-queue.md directly (no brittle checkbox parser —
 * Claude picks the best next topic itself, the same way a human editor
 * would read that document) and writes ONE validated blog article.
 * Appends it to data/extra-articles.json, same as the legacy pipeline.
 *
 * Usage: node scripts/generate-article-claude.mjs
 *
 * Required env: ANTHROPIC_API_KEY
 * Optional env: ANTHROPIC_MODEL (default: claude-sonnet-5)
 */

import Anthropic from "./anthropic-compat-fallback.mjs";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "fs";
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
if (!ANTHROPIC_API_KEY) {
  console.error("ERROR: ANTHROPIC_API_KEY not set");
  process.exit(1);
}

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
const MAX_ATTEMPTS = 5;
const CATEGORIES = ["darmen", "mentaal", "schoonheid", "essentials", "energie", "gewichtsbeheer"];
const FORBIDDEN_CLAIMS = ["geneest", "behandelt", "klinisch bewezen", "voorkomt", "garantie op", "wondermiddel"];
// Common non-Dutch words that have slipped into past output (Turkish especially,
// since sessions writing this content have been bilingual TR/NL).
const FOREIGN_WORD_MARKERS = [
  "sıvı", "kelime", "ürün", "makale", "değil", "için", "olan", "sadece", "gerçek",
];

function readText(relPath) {
  return readFileSync(join(ROOT, relPath), "utf-8");
}

function collectExistingArticles() {
  const blogTs = readText("lib/blog.ts");
  const slugRe = /slug:\s*"([^"]+)"/g;
  const slugs = [...blogTs.matchAll(slugRe)].map((m) => m[1]).filter((s) => !s.startsWith("http"));

  const extraJson = JSON.parse(readText("data/extra-articles.json"));
  const bySlug = new Map();
  for (const s of slugs) bySlug.set(s, s);
  for (const a of extraJson) bySlug.set(a.slug, a.title || a.slug);
  return bySlug;
}

/**
 * Titles from PRs that were closed WITHOUT merging — i.e. rejected via the
 * Telegram ❌ button. These never make it into extra-articles.json, so
 * without this check the generator has zero memory of them and will happily
 * pick the same topic again under a slightly different slug (this happened
 * twice: vitamine D "in voeding" vs "tekort", omega-3 "bijwerkingen" vs
 * "vetzuren" — a human reviewer sees these as duplicates, Claude doesn't
 * unless told). Best-effort: if `gh` isn't available or the call fails,
 * just return an empty list rather than blocking article generation.
 */
function fetchRejectedTopics() {
  try {
    const raw = execSync("gh pr list --state closed --json title,mergedAt --limit 100", {
      encoding: "utf-8",
      timeout: 15000,
    });
    const prs = JSON.parse(raw);
    return prs.filter((p) => !p.mergedAt).map((p) => p.title.replace(/^📝\s*/, ""));
  } catch (err) {
    console.warn(`  (waarschuwing: kon afgewezen PR-titels niet ophalen: ${err.message})`);
    return [];
  }
}

/**
 * Titles from PRs that are still OPEN — awaiting Telegram approval, not yet
 * merged or rejected. Zonder deze check heeft de generator geen zicht op wat
 * er al in de wachtrij staat en kan hij hetzelfde onderwerp meerdere keren
 * kiezen (11-08-2026: "Collageen voor Mannen 30+" driemaal onder net andere
 * titels — PR #23, #24, #25 — omdat elke run blind was voor de eerdere,
 * nog-niet-beoordeelde PRs). Best-effort: als `gh` niet beschikbaar is of de
 * call faalt, gewoon een lege lijst teruggeven i.p.v. generatie te blokkeren.
 */
function fetchOpenPendingTopics() {
  try {
    const raw = execSync("gh pr list --state open --json title --limit 100", {
      encoding: "utf-8",
      timeout: 15000,
    });
    const prs = JSON.parse(raw);
    return prs.map((p) => p.title.replace(/^📝\s*/, ""));
  } catch (err) {
    console.warn(`  (waarschuwing: kon open PR-titels niet ophalen: ${err.message})`);
    return [];
  }
}

/** Trimmed product summary — full products.json is too large for the prompt
 *  and most fields (pricing, images, seo, tags) aren't needed for fact-checking. */
function buildProductSummary() {
  const products = JSON.parse(readText("data/products.json"));
  return products
    .map((p) => {
      const lines = [`### ${p.nameNL} (slug: ${p.slug})`, p.description?.long || p.taglineNL || ""];
      if (p.ingredients?.length) {
        lines.push("Ingrediënten: " + p.ingredients.map((i) => `${i.name}${i.amount ? ` (${i.amount})` : ""}`).join(", "));
      }
      if (p.benefits?.length) lines.push("Voordelen: " + p.benefits.join(", "));
      if (p.usage?.dosage) lines.push(`Gebruik: ${p.usage.dosage} ${p.usage.timing || ""}`.trim());
      return lines.join("\n");
    })
    .join("\n\n");
}

// ── PubMed (real, public E-utilities API — no key required, no scraping) ──────
const PUBMED_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

async function fetchPubMedAbstracts(searchTerms) {
  const blocks = [];
  for (const term of (searchTerms || []).slice(0, 3)) {
    try {
      const searchUrl = `${PUBMED_BASE}/esearch.fcgi?db=pubmed&retmode=json&retmax=3&sort=relevance&term=${encodeURIComponent(term)}`;
      const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(15000) });
      const searchJson = await searchRes.json();
      const ids = searchJson?.esearchresult?.idlist || [];
      if (!ids.length) {
        console.log(`  PubMed: geen resultaten voor "${term}"`);
        continue;
      }

      const fetchUrl = `${PUBMED_BASE}/efetch.fcgi?db=pubmed&rettype=abstract&retmode=text&id=${ids.join(",")}`;
      const abstractRes = await fetch(fetchUrl, { signal: AbortSignal.timeout(15000) });
      const text = (await abstractRes.text()).trim();
      if (text) {
        console.log(`  PubMed: ${ids.length} resultaat/resultaten voor "${term}"`);
        blocks.push(`--- PubMed resultaten voor zoekterm "${term}" ---\n${text.slice(0, 4000)}`);
      }
      await new Promise((r) => setTimeout(r, 400)); // NCBI: max 3 req/sec zonder API key
    } catch (err) {
      console.warn(`  PubMed fetch mislukt voor "${term}": ${err.message}`);
    }
  }
  return blocks.join("\n\n");
}

// ── Concurrentie-context (uit tools/competitor-scraper/snapshot/, wekelijks bijgewerkt) ──
function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

function buildCompetitorContext() {
  const dataPath = join(ROOT, "tools/competitor-scraper/snapshot/data.csv");
  const reviewsPath = join(ROOT, "tools/competitor-scraper/snapshot/reviews.csv");
  if (!existsSync(dataPath) && !existsSync(reviewsPath)) return "";

  const parts = [];
  if (existsSync(dataPath)) {
    const rows = readFileSync(dataPath, "utf-8").split(/\r?\n/).filter(Boolean).slice(1);
    const prices = rows.map((l) => parseFloat(parseCsvLine(l)[3])).filter((n) => Number.isFinite(n));
    if (prices.length) {
      parts.push(
        `Concurrent prijsrange (vitaminstore.nl): €${Math.min(...prices).toFixed(2)} - €${Math.max(...prices).toFixed(2)} (${prices.length} producten).`
      );
    }
  }
  if (existsSync(reviewsPath)) {
    const rows = readFileSync(reviewsPath, "utf-8").split(/\r?\n/).filter(Boolean).slice(1);
    const sample = rows
      .slice(0, 12)
      .map((l) => parseCsvLine(l))
      .filter((c) => c[6])
      .map((c) => `- "${c[5] || ""}": ${c[6]}`);
    if (sample.length) {
      parts.push(
        "Voorbeelden van echte klantvragen/opmerkingen bij concurrent-producten (alleen als thema-inspiratie,\n" +
          "NOOIT letterlijk overnemen):\n" +
          sample.join("\n")
      );
    }
  }
  return parts.join("\n\n");
}

// ── YouTube research-context (uit tools/youtube-research/snapshot/, wekelijks bijgewerkt) ──
function buildYoutubeContext() {
  const videosPath = join(ROOT, "tools/youtube-research/snapshot/videos.csv");
  const commentsPath = join(ROOT, "tools/youtube-research/snapshot/comments.csv");
  if (!existsSync(videosPath) && !existsSync(commentsPath)) return "";

  const parts = [];
  if (existsSync(videosPath)) {
    const rows = readFileSync(videosPath, "utf-8").split(/\r?\n/).filter(Boolean).slice(1).map(parseCsvLine);
    const topTitles = rows
      .sort((a, b) => (parseInt(b[5], 10) || 0) - (parseInt(a[5], 10) || 0))
      .slice(0, 15)
      .map((c) => `- "${c[2]}" (${c[4]}, ${c[5] || "?"} views) — zoekterm: ${c[0]}`);
    if (topTitles.length) {
      parts.push("Populaire YouTube-video's rond onze categorieën (titel/kanaal/views):\n" + topTitles.join("\n"));
    }
  }
  if (existsSync(commentsPath)) {
    const rows = readFileSync(commentsPath, "utf-8").split(/\r?\n/).filter(Boolean).slice(1).map(parseCsvLine);
    const sample = rows.slice(0, 15).filter((c) => c[3]).map((c) => `- ${c[3]}`);
    if (sample.length) {
      parts.push(
        "Voorbeelden van echte kijkersvragen/opmerkingen onder die video's (alleen thema-inspiratie,\n" +
          "NOOIT letterlijk overnemen):\n" +
          sample.join("\n")
      );
    }
  }
  return parts.join("\n\n");
}

function buildSystemPrompt(articleQualitySkill, claudeMdExcerpt) {
  return [
    "Jij bent een ervaren Nederlandse gezondheidsjournalist die blogartikelen schrijft voor vitaalroute.nl.",
    "Je output is ALTIJD strict JSON — geen markdown codeblokken, geen uitleg erbuiten, alleen het JSON object.",
    "",
    "=== ARTIKEL KWALITEITSREGELS (sectie 0 is hard, niet onderhandelbaar) ===",
    articleQualitySkill,
    "",
    "=== PROJECT SEO/GEO CONTEXT (CLAUDE.md uittreksel) ===",
    claudeMdExcerpt,
  ].join("\n");
}

function buildTopicPrompt({ queueDoc, existingArticles, rejectedTopics, openPendingTopics, excludedKeywords }) {
  const existingTitles = [...existingArticles.values()].join("\n- ");
  const saturatedBlock = (() => {
    const saturated = computeSaturatedClusters(existingArticles);
    if (!saturated.length) return "";
    const list = saturated.map(([kw, count]) => `${kw} (${count}x)`).join(", ");
    return [
      "",
      "=== VERZADIGDE CLUSTERS (programmatisch berekend — kies hier GEEN onderwerp uit) ===",
      `Deze kernwoorden komen al in ${TOPIC_CLUSTER_LIMIT} of meer bestaande titels voor: ${list}.`,
      "Een onderwerp waarvan de titel zo'n kernwoord bevat wordt NA jouw keuze automatisch afgewezen,",
      "ongeacht de invalshoek (\"X in voeding\" vs \"X tekort\" telt als hetzelfde cluster). Kies dus een",
      "onderwerp uit een thema dat hier NIET in staat, maar wel binnen de site-niche past",
      "(natuurlijke supplementen, voeding, energie, darmen, huid, haar, stress, weerstand, sport).",
      "Bestaat er werkelijk niets meer buiten deze clusters, kies dan niets — een leeg antwoord is",
      "beter dan cluster-lid nummer 4.",
    ].join("\n");
  })();
  const rejectedList = rejectedTopics?.length
    ? rejectedTopics.map((t) => `- ${t}`).join("\n")
    : "(geen)";
  const openPendingList = openPendingTopics?.length
    ? openPendingTopics.map((t) => `- ${t}`).join("\n")
    : "(geen)";
  const excludedBlock = excludedKeywords?.length
    ? [
        "",
        "=== HARDE UITSLUITING (programmatisch afgedwongen, geen suggestie) ===",
        `Het kernwoord/de kernwoorden "${excludedKeywords.join('", "')}" heeft/hebben het cluster-limiet al`,
        "bereikt in de bestaande content (zie hieronder). Kies GEEN onderwerp waarvan de titel dit",
        "kernwoord bevat, ook niet met een compleet andere invalshoek — dit wordt na jouw keuze",
        "opnieuw automatisch gecontroleerd en afgewezen als je dit toch doet.",
      ].join("\n")
    : "";
  return [
    "Hieronder staat de volledige content/article-queue.md van vitaalroute.nl — een redactieplan met",
    "meerdere tabellen (30-dagen planning, keyword-clusters, TIER-lijsten). Sommige onderwerpen zijn",
    "al gemarkeerd als voltooid (✅ / doorgestreept / 'live'), andere staan nog open (⏳).",
    "",
    "=== PRIORITEITSVOLGORDE VOOR ONDERWERPKEUZE (belangrijkste regel) ===",
    "Als het document een sectie '24 AĞUSTOS 2026 — Anahtar Kelime Fırsat Araştırması' (of een latere,",
    "vergelijkbare 'Öncelik Kuyruğu'-sectie met dezelfde structuur) bevat, gebruik DIE als leidend, niet",
    "de oudere tabellen eronder. Binnen die sectie:",
    "  1. Kies UITSLUITEND uit de 'Öncelik 1' / 'A' tabel (bevestigde, niet-kannibaliserende boşluk).",
    "     Sla 'Öncelik 2' / 'B' (nog te verifiëren) alleen op als je zelf expliciet hebt bevestigd —",
    "     via de meegegeven bestaande-titels-lijst hieronder — dat het onderwerp echt nog niet bestaat.",
    "  2. Kies NOOIT een onderwerp uit de YMYL/laag-prioriteit-uitsluitingslijst (sectie 'D'), ook niet",
    "     als er verder niets anders lijkt te passen — sla die dag dan liever over.",
    "  3. Sorteer binnen de Öncelik 1-tabel op de 'Ads-Rekabet'-kolom, LAAGSTE eerst (Orta vóór Yüksek,",
    "     Yüksek vóór Çok Yüksek indien aanwezig) — dus begin bij het zwakst-concurrerende zoekwoord dat",
    "     nog niet geschreven is, niet automatisch bij het hoogste zoekvolume. Bij gelijke concurrentie:",
    "     hoogste volume wint.",
    "Bevat het document geen zo'n sectie (bv. bij een oudere staat van het bestand), val dan terug op:",
    "kies het beste nog-niet-geschreven onderwerp — hoogste zoekvolume × commerciële intentie die nog",
    "geen ⏳→✅ transitie heeft gehad. Kies er in alle gevallen precies één onderwerp.",
    "",
    "BELANGRIJK: kies GEEN onderwerp dat inhoudelijk overlapt met een titel hieronder — ook niet onder",
    "een andere invalshoek (bv. 'X in voeding' vs 'X tekort', 'X bijwerkingen' vs 'X vetzuren' worden",
    "door de menselijke reviewer als hetzelfde onderwerp gezien en afgewezen). Beoordeel op ONDERWERP,",
    "niet op exacte woordovereenkomst.",
    excludedBlock,
    saturatedBlock,
    "=== BESTAANDE ARTIKEL-TITELS (al gepubliceerd — kies geen overlappend onderwerp) ===",
    `- ${existingTitles}`,
    "",
    "=== AFGEWEZEN ONDERWERPEN (mens heeft dit al beoordeeld en geweigerd — probeer dit niet opnieuw",
    "onder een andere titel/invalshoek, tenzij de queue een expliciet nieuw sub-onderwerp aangeeft) ===",
    rejectedList,
    "",
    "=== NOG OPEN STAANDE PR's (al gegenereerd, wachten nog op Telegram-goedkeuring — kies GEEN",
    "onderwerp dat hiermee overlapt, ook niet onder een andere titel/invalshoek — anders krijgt de",
    "reviewer 2-3 keer hetzelfde onderwerp te beoordelen) ===",
    openPendingList,
    "",
    "Geef ook 2-3 Engelstalige PubMed-zoektermen die relevant wetenschappelijk onderzoek voor dit",
    "onderwerp zouden opleveren (PubMed indexeert vrijwel uitsluitend Engelstalige literatuur).",
    "",
    "=== content/article-queue.md ===",
    queueDoc,
    "",
    "Output ALLEEN dit JSON object (geen backticks, geen markdown):",
    '{"topic":"korte omschrijving van het gekozen onderwerp uit de queue","category":"darmen|mentaal|schoonheid|essentials|energie|gewichtsbeheer","pubmed_search_terms":["term1","term2"]}',
  ].join("\n");
}

function buildUserPrompt({ queueDoc, productSummary, existingArticles, previousErrors, topic, pubmedContext, competitorContext, youtubeContext }) {
  const linkCandidates = [...existingArticles.entries()]
    .slice(0, 80)
    .map(([slug, title]) => `- ${slug} — ${title}`)
    .join("\n");
  const existingSlugSet = [...existingArticles.keys()].join(", ");

  const parts = topic
    ? [`Het onderwerp is al gekozen: "${topic}". Schrijf hier een compleet artikel over volgens de kwaliteitsregels.`]
    : [
        "Hieronder staat de volledige content/article-queue.md van vitaalroute.nl — een redactieplan met",
        "meerdere tabellen (30-dagen planning, keyword-clusters, TIER-lijsten). Sommige onderwerpen zijn",
        "al gemarkeerd als voltooid (✅ / doorgestreept / 'live'), andere staan nog open (⏳).",
        "",
        "STAP 1: Kies zelf het beste nog-niet-geschreven onderwerp uit dit document — hoogste",
        "zoekvolume × commerciële intentie die nog geen ⏳→✅ transitie heeft gehad. Kies er precies één.",
        "STAP 2: Schrijf daar een compleet artikel over volgens de kwaliteitsregels.",
      ];

  parts.push("", "=== content/article-queue.md (voor context/toon/doelgroep) ===", queueDoc, "");

  if (pubmedContext) {
    parts.push(
      "=== ECHTE PUBMED-ONDERZOEKSRESULTATEN (gebruik dit als primaire bron voor wetenschappelijke claims —",
      "parafraseer in natuurlijk Nederlands, verzin GEEN extra details die hier niet in staan) ===",
      pubmedContext,
      ""
    );
  }

  if (competitorContext) {
    parts.push(
      "=== CONCURRENTIE-CONTEXT (alleen thema-inspiratie — NOOIT letterlijke tekst overnemen,",
      "puur signaal over wat klanten daadwerkelijk vragen/belangrijk vinden) ===",
      competitorContext,
      ""
    );
  }

  if (youtubeContext) {
    parts.push(
      "=== YOUTUBE-CONTEXT (alleen thema-inspiratie — NOOIT letterlijke tekst overnemen, puur signaal",
      "over wat mensen al bekijken/vragen rond dit onderwerp) ===",
      youtubeContext,
      ""
    );
  }

  parts.push(
    "=== PRODUCTGEGEVENS (enige toegestane bron voor product-/ingrediëntclaims — verzin NOOIT",
    "een ingrediënt, werkingsmechanisme of claim die hier niet in staat) ===",
    productSummary,
    "",
    "BESTAANDE ARTIKELEN (gebruik minimaal 2 hiervan als interne link — kopieer de slug EXACT):",
    linkCandidates,
    "",
    `VERBODEN SLUGS (al in gebruik, kies een nieuwe unieke slug voor je nieuwe artikel): ${existingSlugSet}`,
    "",
    "=== INTERNE LINKS — VERPLICHT (dit brengt bezoekers en klikken) ===",
    "De content MOET bevatten:",
    '(a) minimaal 2 links naar productpagina\'s: <a href="/producten/<slug>">Productnaam</a> —',
    "    de eerste in een lopende zin, niet alleen als linklijstje onderaan;",
    '(b) minimaal 1 link naar een categorie-/themiapagina: <a href="/<slug>">Naam</a>;',
    '(c) minimaal 2 links naar bestaande artikelen: <a href="/blogs/nieuws/<slug>">Titel</a>.',
    "Gebruik UITSLUITEND deze bestaande doelen (verzin geen slugs):",
    "PRODUCTPAGINA'S:",
    [...collectProductTargets().entries()]
      .map(([slug, name]) => `- /producten/${slug} (${name})`)
      .join("\n") || "(geen)",
    "",
    "CATEGORIE-/THEMIAPAGINA'S:",
    collectCategoryTargets(collectProductTargets())
      .map((slug) => `- /${slug}`)
      .join("\n") || "(geen)",
    "",
    "Output ALLEEN dit JSON object (geen backticks, geen markdown):",
    '{"slug":"...","title":"...","category":"darmen|mentaal|schoonheid|essentials|energie|gewichtsbeheer","excerpt":"...","content":"<h2>...</h2><p>...</p>...","queue_topic_matched":"korte omschrijving van het gekozen onderwerp uit de queue, voor logging"}'
  );

  if (previousErrors?.length) {
    parts.push("", "=== VORIGE POGING MISLUKTE — CORRIGEER DIT ===", previousErrors.map((e) => `- ${e}`).join("\n"));
  }

  return parts.join("\n");
}

/** Productpagina's: slug -> naam, uit data/products.json (route: /producten/<slug>). */
function collectProductTargets() {
  const products = JSON.parse(readText("data/products.json"));
  const map = new Map();
  for (const p of Array.isArray(products) ? products : []) {
    if (p?.slug) map.set(p.slug, p.nameNL || p.shortNameNL || p.name || p.slug);
  }
  return map;
}

/**
 * Categorie-/themiapagina's = uitsluitend de echte topic-pagina's van de site (geen
 * productpagina's, geen technische routes). Wordt gekruist met de bestaande app/-routes,
 * zodat er nooit naar een 404 gelinkt wordt.
 */
const CATEGORY_PAGES = [
  "supplementen",
  "supplementenwijzer",
  "gewichtsbeheer",
  "schoonheid",
  "essentials",
  "darmgezondheid",
  "adaptogenen",
  "gut-brain-axis",
  "pakketten",
  "probiotica-stammen",
  "collageen-poeder",
  "magnesium-supplement",
  "omega-3-supplement",
  "vitamine-d-supplement",
  "beste-probiotica",
];
function collectCategoryTargets(productTargets) {
  try {
    const routes = new Set(
      readdirSync(join(ROOT, "app"), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    );
    return CATEGORY_PAGES.filter((slug) => routes.has(slug) && !productTargets.has(slug));
  } catch {
    return [];
  }
}

/**
 * Maait elke pagina in: minimaal 2 productlinks (/producten/<slug>) en minimaal 1
 * categorie-/themiapagina in de content. Ontbreekt het, dan wordt een kort blok
 * "Gerelateerde producten & categorieën" met GELDIGE links toegevoegd. Zo gaat er geen
 * artikel meer live zonder interne links (bezoekers + klikken), zonder het af te keuren.
 */
function ensureCrossLinks(article, { productTargets, categoryTargets }) {
  const content = typeof article.content === "string" ? article.content : "";
  const count = (re) => [...content.matchAll(re)].length;

  let productLinks = count(/href="\/producten\/[a-z0-9-]+/g);
  let categoryLinks = categoryTargets.reduce((n, slug) => n + count(new RegExp(`href="/${slug}"`, "g")), 0);

  const needProducts = Math.max(0, 2 - productLinks);
  const needCategories = Math.max(0, 1 - categoryLinks);
  if (!needProducts && !needCategories) return { productLinks, categoryLinks, appended: false };

  const productPicks = [];
  for (const [slug] of productTargets) {
    if (productPicks.length >= needProducts) break;
    if (content.includes(`/producten/${slug}`)) continue;
    productPicks.push(slug);
  }
  const categoryPicks = [];
  for (const slug of categoryTargets) {
    if (categoryPicks.length >= needCategories) break;
    if (content.includes(`href="/${slug}"`)) continue;
    categoryPicks.push(slug);
  }
  if (!productPicks.length && !categoryPicks.length) {
    return { productLinks, categoryLinks, appended: false };
  }

  const links = [
    ...productPicks.map((s) => `<a href="/producten/${s}">${productTargets.get(s) || s}</a>`),
    ...categoryPicks.map((s) => `<a href="/${s}">${s.replace(/-/g, " ")}</a>`),
  ];
  article.content = `${content}\n<h2>Gerelateerde producten & categorieën</h2>\n<p>Meer lezen: ${links.join(" · ")}.</p>\n`;

  productLinks = [...article.content.matchAll(/href="\/producten\/[a-z0-9-]+/g)].length;
  categoryLinks = categoryTargets.reduce(
    (n, slug) => n + [...article.content.matchAll(new RegExp(`href="/${slug}"`, "g"))].length,
    0
  );
  return { productLinks, categoryLinks, appended: true };
}

/** Sommige modellen zetten nog een inleidende zin of markdown-fence vóór de JSON, of
 *  eindigen met een ``` erachter. Pak dan het eerste '{' t/m het laatste '}' en parse dat
 *  — anders sneuvelt een volledige generatie op een cosmetisch voorzinnetje.
 *  (2026-09-23: DeepSeek gaf "Let me ana…" + JSON terug waar Claude puur JSON gaf.) */
function parseJsonLoose(text) {
  const cleaned = (text || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/, "");
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) throw err;
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

function validate(article, existingArticles) {
  const errors = [];
  if (!article || typeof article !== "object") return ["Output is geen geldig JSON object"];

  for (const field of ["slug", "title", "category", "excerpt", "content"]) {
    if (!article[field] || typeof article[field] !== "string") {
      errors.push(`Veld "${field}" ontbreekt of is geen string`);
    }
  }
  if (errors.length) return errors;

  if (existingArticles.has(article.slug)) {
    errors.push(`Slug "${article.slug}" bestaat al — kies een unieke slug`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(article.slug)) {
    errors.push(`Slug "${article.slug}" is geen geldige kebab-case slug`);
  }
  if (!CATEGORIES.includes(article.category)) {
    errors.push(`Category "${article.category}" is ongeldig — moet een van zijn: ${CATEGORIES.join(", ")}`);
  }

  const wordCount = article.content.split(/\s+/).filter(Boolean).length;
  if (wordCount < 800) {
    errors.push(`Content heeft maar ${wordCount} woorden — minimum is 800`);
  }

  if (/<script|import\s+\w+\s+from|AffiliateCTA|<\/?[A-Z]\w*[^>]*\/?>/.test(article.content)) {
    errors.push("Content bevat JSX/React componenten, <script> tags, of import statements — alleen pure HTML toegestaan");
  }

  // Raw markdown artifacts leaking into HTML output (section 0, hard rule).
  if (/(^|[\s>])#{1,6}\s|\*\*[^*]+\*\*/.test(article.content)) {
    errors.push('Content bevat ruwe markdown-tekens (#, ##, **) — moet pure HTML zijn zonder markdown-restjes');
  }

  // Spot-check for foreign-language leakage (section 0, hard rule).
  const lowerContent = article.content.toLowerCase();
  const leaked = FOREIGN_WORD_MARKERS.filter((w) => new RegExp(`\\b${w}\\b`, "i").test(lowerContent));
  if (leaked.length) {
    errors.push(`Mogelijk niet-Nederlandse woorden gevonden: ${leaked.join(", ")} — controleer en herschrijf in correct Nederlands`);
  }

  if (!/NVWA/i.test(article.content)) {
    errors.push("NVWA disclaimer ontbreekt in de content");
  }

  const linkMatches = [...article.content.matchAll(/\/blogs\/nieuws\/([a-z0-9-]+)/g)].map((m) => m[1]);
  const validLinks = linkMatches.filter((slug) => existingArticles.has(slug));
  if (validLinks.length < 1) {
    console.warn("  (waarschuwing: geen interne link naar een bestaand artikel gevonden — publicatie gaat toch door)");
  }

  const NVWA_ALTERNATIVES = "ondersteunt, draagt bij aan, kan helpen bij, is betrokken bij";
  for (const claim of FORBIDDEN_CLAIMS) {
    if (lowerContent.includes(claim)) {
      errors.push(
        `Verboden medische claim gevonden: "${claim}". Dit woord (en elke vervoeging ervan) mag ` +
        `NERGENS in het artikel voorkomen, in geen enkele zin, ook niet herformuleerd. Herschrijf ` +
        `het hele betreffende concept met toegestane taal (bijvoorbeeld: ${NVWA_ALTERNATIVES}) in ` +
        `plaats van simpelweg een synoniem te zoeken voor "${claim}".`
      );
    }
  }

  return errors;
}

// Vijf controlepunten die zichtbaar worden in het Telegram-goedkeuringsbericht,
// zodat de mens die op "Onayla"/"Reddet" klikt echt iets te beoordelen heeft in
// plaats van blind te vertrouwen op "onay bekliyor". EFSA/NVWA-naleving is al
// een harde poort in validate() hierboven — als we hier komen is die al gehaald.
// topicClusterCount is puur informatief hier — de harde blokkade zelf gebeurt
// al vóór generateArticle() in main() (checkTopicClusterLimit, sectie 26).
// (Toegevoegd n.a.v. Soro-onderzoek, zie CLAUDE.md.)
function buildApprovalChecklist(article, extraJsonBefore, existingArticles) {
  const wordCount = article.content.split(/\s+/).filter(Boolean).length;
  const hasCitation = /rivm\.nl|pubmed|ncbi\.nlm\.nih\.gov|bron:|referentie:|https?:\/\//i.test(
    article.content
  );
  const sameCategoryCount = extraJsonBefore.filter((a) => a.category === article.category).length;
  const topicCluster = existingArticles
    ? checkTopicClusterLimit(article.title, existingArticles)
    : { blocked: false };

  return {
    wordCount,
    wordCountOk: wordCount >= 1000,
    hasCitation,
    sameCategoryCount,
    topicClusterKeyword: topicCluster.keyword || "",
    topicClusterCount: topicCluster.count || 0,
    efsaOk: true,
  };
}

// ── Onderwerp-cluster harde grens ──────────────────────────────────────────
// De prompt hierboven vraagt het model al netjes om geen overlappend
// onderwerp te kiezen — dat heeft dit niet voorkomen. Het "Collageen voor
// Mannen 30+" driemaal-incident (11-08-2026, PR #23/#24/#25, zie
// fetchOpenPendingTopics hierboven) was al zo'n patch-op-patch, en toch liep
// de collageen-cluster in de weken daarna door tot 19 artikelen die
// gezamenlijk gemiddeld op Google-positie 51 stonden (CLAUDE.md sectie 25).
// Zachte instructies aan het model zijn dus aantoonbaar onvoldoende bij dit
// schaalniveau. Dit is daarom een PROGRAMMATISCHE, niet-onderhandelbare
// grens: als een net gekozen onderwerp het kernwoord deelt met te veel
// bestaande titels, wordt het geblokkeerd — ongeacht hoe "nieuw" de
// invalshoek volgens het model aanvoelt.
const STOPWORDS_NL = new Set([
  "de", "het", "een", "van", "voor", "in", "op", "met", "en", "of", "is", "zijn", "je", "jouw",
  "wat", "hoe", "waarom", "welke", "deze", "dit", "dat", "naar", "bij", "aan", "als", "dan",
  "meer", "beste", "goed", "echt", "echte", "complete", "compleet", "gids", "review",
  "ervaring", "ervaringen", "vergelijking", "resultaten", "werkt", "kopen", "waar",
  "amare", "supplement", "supplementen", "artikel", "artikelen", "test", "tips", "letten",
  // Structurele/sjabloon-woorden die in vrijwel elke "X: ... " titel-sjabloon terugkeren,
  // ongeacht welk specifiek onderwerp X is (bv. "Tekort: Symptomen, Oorzaken en Oplossingen"
  // wordt hergebruikt voor magnesium, ijzer, vitamine B12, vitamine D...) — deze woorden
  // zeggen niets over het ONDERWERP zelf en zouden anders valse cluster-matches geven.
  "tekort", "symptomen", "oorzaken", "oplossingen", "voorkomen", "wanneer", "verband",
  // Generieke functie-/werkwoordsvormen die in bijna elke titel terugkeren en dus geen
  // cluster-ONDERWERP aanduiden. 2026-09-23: "nodig" (7x) en "natuurlijke" (6x) blokkeerden
  // een run terwijl het onderwerp zelf nog vrij was — valse positieven op de cluster-limiet.
  "nodig", "helpt", "helpen", "zonder", "altijd", "anders", "herken", "signalen", "scheelt",
  "losse", "natuurlijke", "natuurlijk", "precies", "gewoon", "blijkt", "maakt", "doet", "doen",
  "voelt", "tussen", "tijdens", "vaak", "nooit", "soms", "eerste", "laatste",
]);

/** Significante kernwoorden uit een titel/onderwerp-omschrijving — alles korter dan 5
 *  letters of op de stopwoorden-/generieke-woordenlijst wordt genegeerd, zodat alleen
 *  onderwerp-dragende zelfstandig naamwoorden overblijven (bv. "collageen", "cortisol",
 *  "magnesium", "vitamine"). */
function extractKeywords(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w.length >= 5 && !STOPWORDS_NL.has(w));
}

const TOPIC_CLUSTER_LIMIT = 3;

/**
 * Telt, voor elk kernwoord in het zojuist gekozen onderwerp, in hoeveel bestaande
 * artikel-titels datzelfde kernwoord al voorkomt. Als het hoogste aantal de limiet
 * bereikt, wordt het onderwerp geblokkeerd — dit is de harde poort die vóór
 * generateArticle() draait, dus vóór er ook maar één woord content geschreven is.
 */
/**
 * Alleen de KOP van het onderwerp telt voor de cluster-check. Het model schrijft bij
 * het onderwerp vaak een toelichting ("— waarom je haar uitvalt ... met Rootist
 * Densifying als product") en die toelichting bevat productnamen en woorden als
 * "vitamine"/"stress" die niets zeggen over het onderwerp zelf. Zonder deze knip
 * blokkeerde de poort elk onderwerp dat toevallig zo'n woord in de uitleg noemde
 * (27-10-2026: 3 van 3 herkansingen geblokkeerd, 0 artikelen).
 */
const PRODUCT_NAMES = /\b(amare|triangle of wellness|hl5|rootist|skin to mind|sunrise|sunset|energy\+|mentabiotics|restore|edge\+|happy juice)\b/gi;

function topicHeadline(topicText) {
  return (topicText || "")
    .split(/\s+[—–]\s+|\s*\(/)[0]      // knippen bij " — toelichting" of " (product ...)"
    .replace(PRODUCT_NAMES, " ")
    .trim();
}

function checkTopicClusterLimit(topicText, existingArticles) {
  const newKeywords = new Set(extractKeywords(topicHeadline(topicText)));
  if (newKeywords.size === 0) return { blocked: false };

  const counts = new Map();
  for (const title of existingArticles.values()) {
    const existingKeywords = new Set(extractKeywords(title));
    for (const kw of newKeywords) {
      if (existingKeywords.has(kw)) counts.set(kw, (counts.get(kw) || 0) + 1);
    }
  }

  let worstKeyword = null;
  let worstCount = 0;
  for (const [kw, count] of counts) {
    if (count > worstCount) {
      worstKeyword = kw;
      worstCount = count;
    }
  }

  return worstCount >= TOPIC_CLUSTER_LIMIT
    ? { blocked: true, keyword: worstKeyword, count: worstCount }
    : { blocked: false };
}

/**
 * Kernwoorden die de cluster-limiet al hebben bereikt, gesorteerd op aantal. Wordt als
 * expliciet verboden-terrein aan het onderwerp-prompt meegegeven, zodat het model niet
 * eindeloos Öncelik 1-rijen blijft kiezen die de harde poort daarna toch afwijst
 * (2026-09-23: run werd overgeslagen op "nodig"/"magnesium" zonder alternatief te krijgen).
 */
function computeSaturatedClusters(existingArticles, limit = TOPIC_CLUSTER_LIMIT) {
  const counts = new Map();
  for (const title of existingArticles.values()) {
    for (const kw of new Set(extractKeywords(title))) {
      counts.set(kw, (counts.get(kw) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= limit)
    .sort((a, b) => b[1] - a[1]);
}

async function pickTopic(client, ctx, systemPrompt) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await client.messages.create({
        model: MODEL,
        // Extended thinking shares this budget — a small cap here (like a plain
        // 2000-token guess) leaves zero room for the actual JSON text block once
        // thinking eats into it, same failure mode fixed for generateArticle().
        // 2026-09-23: DeepSeek redeneerde 55-60k tekens weg op deze prompt (queue-doc +
        // alle titels) en raakte met 16000 tokens de cap → lege content. 32000 is ruim.
        max_tokens: 32000,
        system: systemPrompt,
        messages: [{ role: "user", content: buildTopicPrompt(ctx) }],
      });
      const raw = response.content?.find((b) => b.type === "text")?.text || "";
      const parsed = parseJsonLoose(raw);
      if (parsed?.topic) return parsed;
    } catch (err) {
      console.warn(`[topic-pick attempt ${attempt}] mislukt: ${err.message}`);
    }
  }
  return null;
}

async function generateArticle(client, ctx, systemPrompt) {
  let previousErrors = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    console.log(`[attempt ${attempt}/${MAX_ATTEMPTS}] Generating article from article-queue.md`);

    let raw;
    try {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 32000,
        system: systemPrompt,
        messages: [{ role: "user", content: buildUserPrompt({ ...ctx, previousErrors }) }],
      });
      // With extended thinking enabled, content[0] is a "thinking" block —
      // the actual answer is the first block with type "text".
      raw = response.content?.find((b) => b.type === "text")?.text || "";
      if (process.env.DEBUG_DUMP) {
        console.error(`  DEBUG stop_reason=${response.stop_reason} usage=${JSON.stringify(response.usage)} raw_length=${raw.length}`);
        writeFileSync(join(ROOT, `debug-claude-attempt-${attempt}.txt`), raw);
      }
    } catch (err) {
      console.error(`[attempt ${attempt}] API call failed: ${err.message}`);
      previousErrors = [`API call failed: ${err.message}`];
      continue;
    }

    let parsed;
    try {
      parsed = parseJsonLoose(raw);
    } catch (err) {
      console.error(`[attempt ${attempt}] JSON parse failed: ${err.message}`);
      previousErrors = [`JSON parse failed: ${err.message}. Output moet PUUR JSON zijn, geen markdown.`];
      continue;
    }

    if (parsed?.queue_topic_matched) {
      console.log(`  Gekozen onderwerp: ${parsed.queue_topic_matched}`);
      delete parsed.queue_topic_matched;
    }

    if (parsed?.slug && ctx.existingArticles.has(parsed.slug) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(parsed.slug)) {
      let n = 2;
      let candidate = `${parsed.slug}-${n}`;
      while (ctx.existingArticles.has(candidate)) {
        n += 1;
        candidate = `${parsed.slug}-${n}`;
      }
      console.log(`[attempt ${attempt}] Slug "${parsed.slug}" already exists — auto-renamed to "${candidate}"`);
      parsed.slug = candidate;
    }

    const crossLinks = ensureCrossLinks(parsed, {
      productTargets: collectProductTargets(),
      categoryTargets: collectCategoryTargets(collectProductTargets()),
    });
    console.log(
      `  Interne links: ${crossLinks.productLinks} product, ${crossLinks.categoryLinks} categorie` +
        (crossLinks.appended ? ' — blok "Gerelateerde producten & categorieën" toegevoegd.' : ".")
    );

    const errors = validate(parsed, ctx.existingArticles);
    if (errors.length === 0) {
      parsed.date = new Date().toISOString().slice(0, 10);
      console.log(`[attempt ${attempt}] Article validated successfully: ${parsed.slug}`);
      return parsed;
    }

    console.error(`[attempt ${attempt}] Validation failed:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
    previousErrors = errors;
  }

  return null;
}

async function main() {
  const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

  const existingArticles = collectExistingArticles();
  const articleQualitySkill = readText(".claude/skills/article-quality.md");
  const claudeMd = readText("CLAUDE.md");
  const seoSection = claudeMd.includes("## 13. SEO")
    ? claudeMd.split("## 13. SEO")[1].split("## 14.")[0]
    : "";
  const verbodenSection = claudeMd.includes("## 17. NIET DOEN")
    ? claudeMd.split("## 17. NIET DOEN")[1].split("---")[0]
    : "";
  const systemPrompt = buildSystemPrompt(articleQualitySkill, `${seoSection}\n${verbodenSection}`);

  const queueDoc = readText("content/article-queue.md");
  const productSummary = buildProductSummary();
  const competitorContext = buildCompetitorContext();
  const youtubeContext = buildYoutubeContext();

  const rejectedTopics = fetchRejectedTopics();
  if (rejectedTopics.length) {
    console.log(`  ${rejectedTopics.length} eerder afgewezen onderwerp(en) meegegeven als context: ${rejectedTopics.join(" | ")}`);
  }

  const openPendingTopics = fetchOpenPendingTopics();
  if (openPendingTopics.length) {
    console.log(`  ${openPendingTopics.length} nog open staande PR('s) meegegeven als context: ${openPendingTopics.join(" | ")}`);
  }

  console.log("Onderwerp kiezen + PubMed-zoektermen bepalen...");
  let topicPick = await pickTopic(client, { queueDoc, existingArticles, rejectedTopics, openPendingTopics }, systemPrompt);

  // Harde cluster-grens (CLAUDE.md sectie 26): het model kan een onderwerp kiezen
  // dat inhoudelijk keurig aan de prompt-instructies voldoet en toch het zoveelste
  // artikel binnen een al oververtegenwoordigd kernwoord-cluster zijn (zoals bij
  // collageen gebeurde). Eén herkansing met het kernwoord expliciet uitgesloten;
  // lukt dat niet, dan wordt de run bewust overgeslagen — geen artikel is beter
  // dan cluster-lid #(limiet + 1).
  let clusterCheck = topicPick?.topic ? checkTopicClusterLimit(topicPick.topic, existingArticles) : { blocked: false };
  const excludedKeywords = [];
  const triedTopics = [];
  const MAX_TOPIC_PICKS = 3;
  for (let pick = 2; clusterCheck.blocked && pick <= MAX_TOPIC_PICKS; pick++) {
    excludedKeywords.push(clusterCheck.keyword);
    if (topicPick?.topic) triedTopics.push(topicPick.topic);
    console.warn(
      `  ⛔ Onderwerp geblokkeerd door cluster-limiet: kernwoord "${clusterCheck.keyword}" komt al voor ` +
      `in ${clusterCheck.count} bestaande artikelen (limiet: ${TOPIC_CLUSTER_LIMIT}). ` +
      `Origineel onderwerp: "${topicPick?.topic}". Herkansing ${pick}/${MAX_TOPIC_PICKS} met dit kernwoord uitgesloten...`
    );
    topicPick = await pickTopic(
      client,
      {
        queueDoc,
        existingArticles,
        rejectedTopics: [...rejectedTopics, ...triedTopics],
        openPendingTopics,
        excludedKeywords,
      },
      systemPrompt
    );
    clusterCheck = topicPick?.topic ? checkTopicClusterLimit(topicPick.topic, existingArticles) : { blocked: false };
  }

  if (clusterCheck.blocked) {
    const reason = `onderwerp "${topicPick?.topic}" botst opnieuw op kernwoord "${clusterCheck.keyword}" (${clusterCheck.count}x)`;
    console.log(
      `SKIPPED: geen onderwerp buiten oververtegenwoordigde clusters gevonden (${reason}). ` +
      `Geen artikel vandaag — dit is een bewuste, programmatische keuze, geen storing.`
    );
    if (process.env.GITHUB_OUTPUT) {
      writeFileSync(process.env.GITHUB_OUTPUT, `skipped=true\nskip_reason=cluster-limiet kernwoord "${clusterCheck.keyword}" (${clusterCheck.count}x, limiet ${TOPIC_CLUSTER_LIMIT})\n`, { flag: "a" });
    }
    process.exit(0);
  }

  let pubmedContext = "";
  if (topicPick?.topic) {
    console.log(`  Gekozen onderwerp: ${topicPick.topic}`);
    if (topicPick.pubmed_search_terms?.length) {
      console.log(`  PubMed-zoektermen: ${topicPick.pubmed_search_terms.join(", ")}`);
      pubmedContext = await fetchPubMedAbstracts(topicPick.pubmed_search_terms);
    }
  } else {
    console.warn("  Onderwerp-selectie mislukt — val terug op zelf-kiezende flow zonder PubMed-context.");
  }

  const article = await generateArticle(
    client,
    { queueDoc, productSummary, existingArticles, topic: topicPick?.topic, pubmedContext, competitorContext, youtubeContext },
    systemPrompt
  );

  if (!article) {
    console.error(`FAILED: could not generate a valid article after ${MAX_ATTEMPTS} attempts.`);
    process.exit(1);
  }

  const extraArticlesPath = join(ROOT, "data/extra-articles.json");
  const current = JSON.parse(readFileSync(extraArticlesPath, "utf-8"));
  const checklist = buildApprovalChecklist(article, current, existingArticles);
  current.push(article);
  writeFileSync(extraArticlesPath, JSON.stringify(current, null, 2) + "\n", "utf-8");

  console.log(`\nSUCCESS: "${article.title}" (${article.slug}) added to data/extra-articles.json`);

  if (process.env.GITHUB_OUTPUT) {
    const delim = `ghadelim_${Math.random().toString(36).slice(2)}`;
    const out = [
      `slug=${article.slug}`,
      `title<<${delim}`,
      article.title,
      delim,
      `excerpt<<${delim}`,
      article.excerpt,
      delim,
      `word_count=${checklist.wordCount}`,
      `word_count_ok=${checklist.wordCountOk}`,
      `has_citation=${checklist.hasCitation}`,
      `same_category_count=${checklist.sameCategoryCount}`,
      `topic_cluster_keyword=${checklist.topicClusterKeyword}`,
      `topic_cluster_count=${checklist.topicClusterCount}`,
      "",
    ].join("\n");
    writeFileSync(process.env.GITHUB_OUTPUT, out, { flag: "a" });
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
