/**
 * "Goed om te weten vóór je bestelt" — eigen, controleerbare productinformatie
 * voor de productpagina's die vertoningen krijgen in Google. Prijzen komen uit de productdata,
 * zodat ze niet verouderen in de tekst. Geen gezondheidsclaims.
 */
import Link from "next/link";
import { getProduct } from "@/lib/products";

const euro = (n: number) => `€${n.toFixed(2).replace(".", ",")}`;
const sub = (slug: string) => getProduct(slug)?.priceSubscription ?? 0;
const total = (slugs: string[]) => slugs.reduce((s, slug) => s + sub(slug), 0);

interface Guide {
  forWho: string[];
  notFor: string[];
  price: string[];
  compare?: { href: string; label: string };
}

function packPrice(pack: string, parts: string[], names: string): string {
  return `In abonnement kost dit pakket ${euro(sub(pack))}. ${names} los in abonnement kosten samen ${euro(total(parts))}: het pakket scheelt ${euro(total(parts) - sub(pack))}.`;
}

const guides: Record<string, () => Guide> = {
  "happy-juice-pack-amare-edge-mango": () => ({
    forWho: [
      "Je wilt EDGE+, Energy+ en MentaBiotics alle drie gebruiken.",
      "Cafeïne is voor jou geen bezwaar: EDGE+ Mango (75 mg) en Energy+ (ongeveer 27,6 mg) samen is ruim 100 mg per dag.",
    ],
    notFor: [
      "Kinderen, zwangere of zogende vrouwen en mensen die gevoelig zijn voor cafeïne.",
      "Ben je allergisch voor melk: MentaBiotics bevat een vezel die uit lactose is gemaakt.",
    ],
    price: [packPrice("happy-juice-pack-amare-edge-mango", ["edge-mango", "energy", "mentabiotics"], "De drie producten")],
    compare: { href: "/producten/happy-juice-pack-amare-edge-watermelon", label: "Minder cafeïne: bekijk de Watermelon-variant" },
  }),
  "happy-juice-pack-amare-edge-watermelon": () => ({
    forWho: [
      "Je wilt de drie producten, maar minder cafeïne dan in de Mango-variant.",
      "EDGE+ Watermelon is cafeïnevrij; Energy+ levert nog ongeveer 27,6 mg per portie.",
    ],
    notFor: [
      "Wie helemaal geen cafeïne wil: het pakket als geheel is niet cafeïnevrij.",
      "Ben je allergisch voor melk: MentaBiotics bevat een vezel die uit lactose is gemaakt.",
    ],
    price: [packPrice("happy-juice-pack-amare-edge-watermelon", ["edge-watermelon", "energy", "mentabiotics"], "De drie producten")],
    compare: { href: "/happy-juice-pack", label: "Vergelijk met de Mango-variant" },
  }),
  mentabiotics: () => ({
    forWho: [
      "Je wilt alleen het onderdeel met bacteriestammen, vezels en magnesium, zonder EDGE+ en Energy+.",
      "Eén sachet per dag in 250 ml water, niet op een lege maag.",
    ],
    notFor: [
      "Ben je allergisch voor melk: een van de vezels is uit lactose gemaakt.",
      "Bevat groenethee-extract (1 mg EGCG per dag): niet combineren met andere groenetheeproducten en lees het etiket als je zwanger bent, borstvoeding geeft of jonger bent dan 18.",
    ],
    price: [`Los in abonnement: ${euro(sub("mentabiotics"))}. In het Happy Juice Pack met EDGE+ en Energy+: ${euro(sub("happy-juice-pack-amare-edge-mango"))}.`],
    compare: { href: "/happy-juice-pack", label: "Bekijk het complete pakket" },
  }),
  "nitro-xtreme-56ml": () => ({
    forWho: [
      "Je wilt druppels in plaats van sachets of capsules: tot drie keer per dag 1 ml (20 druppels).",
      "Geschikt vanaf 12 jaar.",
    ],
    notFor: [
      "Ben je zwanger, geef je borstvoeding of sta je onder medische behandeling: overleg eerst met je arts.",
      "Bevat fructose en een kleurstof met sulfieten.",
    ],
    price: [`In abonnement ${euro(sub("nitro-xtreme-56ml"))}. Let op: gebruik je de volle 3 ml per dag, dan is een flesje van 56 ml na ongeveer 18 dagen op.`],
  }),
  "triangle-of-wellness-xtreme": () => ({
    forWho: [
      "Je wilt een vaste routine met drie momenten per dag: Sunrise, Nitro Xtreme en Sunset.",
      "Je wilt ook Sunset, met omega-3 uit visolie, in je dagelijkse routine.",
    ],
    notFor: [
      "Vegetariërs en veganisten: Sunset bevat visolie en visgelatine.",
      "Ben je zwanger, geef je borstvoeding of gebruik je medicijnen: overleg eerst met je arts.",
    ],
    price: [`In abonnement ${euro(sub("triangle-of-wellness-xtreme"))} voor Sunrise, Nitro Xtreme en Sunset samen.`],
  }),
  "sunrise-2-pack": () => ({
    forWho: [
      "Je gebruikt Sunrise al en wilt twee dozen tegelijk, of je deelt het met z'n tweeën.",
      "Eén pouch van 30 ml in de ochtend, voor volwassenen.",
    ],
    notFor: ["Wil je Sunrise eerst proberen, begin dan met één doos."],
    price: [
      `In abonnement ${euro(sub("sunrise-2-pack"))}. Twee losse dozen kosten ${euro(2 * sub("sunrise"))}: je bespaart ${euro(2 * sub("sunrise") - sub("sunrise-2-pack"))}.`,
    ],
    compare: { href: "/sunrise", label: "Bekijk de enkele doos" },
  }),
  sunset: () => ({
    forWho: [
      "Je zoekt omega-3 uit visolie: per dag (3 capsules bij de avondmaaltijd) 520 mg EPA en 223 mg DHA.",
    ],
    notFor: ["Vegetariërs en veganisten: bevat visgelatine en visolie."],
    price: ["Sunset zit ook in Triangle of Wellness Xtreme, samen met Sunrise en Nitro Xtreme."],
    compare: { href: "/triangle-of-wellness-xtreme", label: "Bekijk Triangle of Wellness Xtreme" },
  }),
};

export default function ProductGuide({ slug }: { slug: string }) {
  const build = guides[slug];
  if (!build) return null;
  const guide = build();
  const blocks: [string, string[]][] = [
    ["Past bij jou als", guide.forWho],
    ["Niet of pas na overleg", guide.notFor],
    ["Prijs eerlijk vergeleken", guide.price],
  ];

  return (
    <section className="container-page py-12">
      <h2 className="font-cormorant text-3xl font-bold text-[var(--color-primary)] mb-6">
        Goed om te weten vóór je bestelt
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {blocks.map(([title, items]) => (
          <div key={title} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-soft)] p-5">
            <h3 className="text-sm font-bold text-[var(--color-text)] mb-3">{title}</h3>
            <ul className="space-y-2 text-sm text-[var(--color-text)] list-disc pl-4">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {guide.compare && (
        <p className="mt-4 text-sm">
          <Link href={guide.compare.href} className="font-bold text-[var(--color-primary)] underline">
            {guide.compare.label} →
          </Link>
        </p>
      )}
      <p className="mt-4 text-xs text-[var(--color-text-muted)]">
        Prijzen en samenstelling kunnen wijzigen; het etiket en de Amare-webshop zijn leidend. Voedingssupplementen
        vervangen geen gevarieerde voeding.
      </p>
    </section>
  );
}
