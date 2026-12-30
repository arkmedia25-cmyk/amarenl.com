import labels from "@/data/labels.json";
import { getProduct, getProductPageUrl } from "@/lib/products";

const UPDATED_ISO = "2026-12-30";
const UPDATED_NL = "30 december 2026";
const CLAIMS_URL = "https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32012R0432";
const EFSA_URL = "https://www.efsa.europa.eu/en/topics/topic/caffeine";

type Key = keyof typeof labels;
interface Row { name: string; amount: string; ri?: number }
interface Label { name: string; portion: string; doses: number; source: string; rows: Row[]; summary: string; caffeineMg?: number; note?: string }

const TRIO: Key[] = ["sunrise", "nitro", "sunset"];
const JUICE_MANGO: Key[] = ["edge-mango", "energy", "mentabiotics"];
const JUICE_WM: Key[] = ["edge-watermelon", "energy", "mentabiotics"];

// product-slug → etiketten die erin zitten
const CONTENTS: Record<string, Key[]> = {
  sunrise: ["sunrise"],
  "sunrise-2-pack": ["sunrise"],
  "nitro-xtreme-56ml": ["nitro"],
  "xtreme-56ml-2-pack": ["nitro"],
  sunset: ["sunset"],
  energy: ["energy"],
  mentabiotics: ["mentabiotics"],
  "edge-mango": ["edge-mango"],
  "edge-watermelon": ["edge-watermelon"],
  on: ["on"],
  "on-4-pack": ["on"],
  "hl5-peach": ["hl5"],
  "hl5-2-pack": ["hl5"],
  "happy-juice-pack-amare-edge-mango": JUICE_MANGO,
  "happy-juice-2-pack-mango": JUICE_MANGO,
  "happy-juice-pack-amare-edge-watermelon": JUICE_WM,
  "happy-juice-2-pack-watermelon": JUICE_WM,
  "triangle-of-wellness-xtreme": TRIO,
  "triangle-of-wellness-xtreme-2-pack": TRIO,
  "triangle-of-wellness-xtreme-3-pack": TRIO,
  "triangle-of-wellness-xtreme-6-pack": TRIO,
  "triangle-marketing-pack": TRIO,
};

// varianten die naast elkaar in de prijstabel staan
const FAMILIES: string[][] = [
  ["sunrise", "sunrise-2-pack"],
  ["nitro-xtreme-56ml", "xtreme-56ml-2-pack"],
  ["on", "on-4-pack"],
  ["hl5-peach", "hl5-2-pack"],
  ["nexcollagen", "nexcollagen-2-pack"],
  ["edge-mango", "edge-watermelon"],
  ["happy-juice-pack-amare-edge-mango", "happy-juice-pack-amare-edge-watermelon", "happy-juice-2-pack-mango", "happy-juice-2-pack-watermelon"],
  ["triangle-of-wellness-xtreme", "triangle-of-wellness-xtreme-2-pack", "triangle-of-wellness-xtreme-3-pack", "triangle-of-wellness-xtreme-6-pack"],
];

// Letterlijke bewoording uit EU-verordening 432/2012 (alleen bij ≥15% referentie-inname)
const CLAIMS: Record<string, string> = {
  "Vitamine C": "Vitamine C draagt bij tot de vermindering van vermoeidheid en moeheid",
  Niacine: "Niacine draagt bij tot een normaal energieleverend metabolisme",
  Pantotheenzuur: "Pantotheenzuur draagt bij tot normale mentale prestaties",
  "Vitamine B6": "Vitamine B6 draagt bij tot een normale psychologische functie",
  Thiamine: "Thiamine draagt bij tot een normaal energieleverend metabolisme",
  Riboflavine: "Riboflavine draagt bij tot de vermindering van vermoeidheid en moeheid",
  Foliumzuur: "Folaat draagt bij tot de vermindering van vermoeidheid en moeheid",
  Biotine: "Biotine draagt bij tot de instandhouding van normaal haar",
  "Vitamine B12": "Vitamine B12 draagt bij tot de normale werking van het immuunsysteem",
  Magnesium: "Magnesium draagt bij tot een normale psychologische functie",
  Zink: "Zink draagt bij tot een normale cognitieve functie",
  Chroom: "Chroom draagt bij tot een normaal metabolisme van macronutriënten",
  "Vitamine A": "Vitamine A draagt bij tot de normale werking van het immuunsysteem",
  "Vitamine D": "Vitamine D draagt bij tot de normale werking van het immuunsysteem",
  "Vitamine E": "Vitamine E draagt bij tot de bescherming van cellen tegen oxidatieve stress",
};

const euro = (n: number) => `€${n.toFixed(2).replace(".", ",")}`;

export default function ProductFacts({ slug }: { slug: string }) {
  const product = getProduct(slug);
  if (!product) return null;

  const parts = (CONTENTS[slug] ?? []).map((k) => labels[k] as Label);
  const single = parts.length === 1 && CONTENTS[slug] ? parts[0] : null;
  const variants = (FAMILIES.find((f) => f.includes(slug)) ?? [slug])
    .map((s) => getProduct(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const price = `${euro(product.priceSubscription ?? product.priceRetail)} met abonnement of ${euro(product.priceRetail)} eenmalig`;
  const summary = single
    ? `${single.summary} Prijs: ${price}.`
    : parts.length > 1
      ? `${product.nameNL} is een pakket van Amare met ${parts.map((p) => p.name).join(", ")}. Prijs: ${price}. De voedingswaarden per onderdeel staan hieronder, overgenomen van de etiketten van Amare.`
      : `${product.nameNL} is een product van Amare. Prijs: ${price}. Bestellen gaat via de webshop van Amare.`;

  const claims = Array.from(
    new Set(parts.flatMap((p) => p.rows.filter((r) => (r.ri ?? 0) >= 15 && CLAIMS[r.name]).map((r) => CLAIMS[r.name])))
  ).slice(0, 6);
  const heart = parts.some((p) => p.rows.some((r) => r.name === "waarvan EPA"));
  const caffeine = parts.reduce((sum, p) => sum + (p.caffeineMg ?? 0), 0);

  return (
    <section className="py-12 bg-[var(--color-bg)]" aria-labelledby="feiten">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            url: `https://vitaalroute.nl${getProductPageUrl(slug) ?? `/producten/${slug}`}`,
            name: `${product.nameNL}: feiten en prijs`,
            dateModified: UPDATED_ISO,
          }),
        }}
      />
      <div className="max-w-3xl mx-auto px-4 space-y-8">
        <div>
          <h2 id="feiten" className="font-heading text-3xl text-[var(--color-primary)] mb-3">
            {product.nameNL}: de feiten
          </h2>
          <p className="text-[var(--color-text)] leading-relaxed">{summary}</p>
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            Laatst bijgewerkt: <time dateTime={UPDATED_ISO}>{UPDATED_NL}</time> · Redactie VitaalRoute (onafhankelijke Amare-partner)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-[var(--color-border)]">
            <caption className="text-left font-semibold mb-2">{variants.length > 1 ? "Varianten en prijzen" : "Prijs"}</caption>
            <thead className="bg-[var(--color-bg-soft)]">
              <tr>
                <th className="text-left p-2">Product</th>
                <th className="text-left p-2">Eenmalig</th>
                <th className="text-left p-2">Abonnement</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.slug} className="border-t border-[var(--color-border)]">
                  <td className="p-2">{v.slug === slug ? <strong>{v.nameNL}</strong> : <a className="underline" href={getProductPageUrl(v.slug) ?? `/producten/${v.slug}`}>{v.nameNL}</a>}</td>
                  <td className="p-2">{euro(v.priceRetail)}</td>
                  <td className="p-2">{euro(v.priceSubscription ?? v.priceRetail)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {parts.map((p) => (
          <div key={p.name} className="overflow-x-auto">
            <table className="w-full text-sm border border-[var(--color-border)]">
              <caption className="text-left font-semibold mb-2">
                {p.name}: per dagportie ({p.portion}), {p.doses} porties per verpakking
              </caption>
              <thead className="bg-[var(--color-bg-soft)]">
                <tr>
                  <th className="text-left p-2">Ingrediënt</th>
                  <th className="text-left p-2">Hoeveelheid</th>
                  <th className="text-left p-2">% referentie-inname</th>
                </tr>
              </thead>
              <tbody>
                {p.rows.map((r) => (
                  <tr key={r.name} className="border-t border-[var(--color-border)]">
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.amount}</td>
                    <td className="p-2">{r.ri ? `${r.ri}%` : "niet vastgesteld"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-[var(--color-text-muted)] mt-2">
              Bron: <a className="underline" href={p.source} target="_blank" rel="noopener">voedingsetiket van Amare</a>. {p.note}
            </p>
          </div>
        ))}

        {(claims.length > 0 || heart) && (
          <figure className="border-l-4 border-[var(--color-accent)] pl-4">
            <blockquote cite={CLAIMS_URL} className="text-[var(--color-text)] space-y-1">
              {claims.map((c) => <p key={c}>“{c}”</p>)}
              {heart && <p>“EPA en DHA dragen bij tot de normale werking van het hart” (bij 250 mg EPA en DHA per dag)</p>}
            </blockquote>
            <figcaption className="text-xs text-[var(--color-text-muted)] mt-2">
              Door de EU toegestane gezondheidsclaims, letterlijk uit <a className="underline" href={CLAIMS_URL} target="_blank" rel="noopener">Verordening (EU) nr. 432/2012</a>. Ze gelden voor de voedingsstof, niet voor het product als geheel.
            </figcaption>
          </figure>
        )}

        {caffeine > 0 && (
          <p className="text-sm text-[var(--color-text)]">
            <strong>Cafeïne:</strong> {caffeine} mg per dagportie. Volgens de{" "}
            <a className="underline" href={EFSA_URL} target="_blank" rel="noopener">EFSA (2015)</a> is tot 400 mg per dag uit alle bronnen samen veilig voor gezonde volwassenen, en tot 200 mg per dag tijdens zwangerschap en borstvoeding.
          </p>
        )}
      </div>
    </section>
  );
}
