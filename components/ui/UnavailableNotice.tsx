import Link from "next/link";
import AffiliateCTA from "@/components/ui/AffiliateCTA";

const AMARE_SHOP_ALL = "https://www.amare.com/susp_2075008/nl-nl/shop-all";

interface Alternative {
  href: string;
  label: string;
  text: string;
}

interface Props {
  productName: string;
  alternatives: Alternative[];
}

/**
 * Melding voor producten die Amare tijdelijk niet levert.
 * Houdt de pagina (en zijn rankings) online, maar stuurt de bezoeker door naar
 * een product dat nu wél bestelbaar is. Aan/uit via `unavailable` in data/products/<slug>.json.
 */
export default function UnavailableNotice({ productName, alternatives }: Props) {
  return (
    <section className="bg-amber-50 border-y border-amber-200">
      <div className="container-page max-w-3xl py-8">
        <p className="text-sm font-bold text-amber-900 mb-1">
          {productName} is tijdelijk niet leverbaar bij Amare
        </p>
        <p className="text-sm text-amber-900 mb-4">
          Je kunt dit product op dit moment niet bestellen. Deze pagina blijft online zodat je de informatie kunt lezen. Deze alternatieven zijn wél beschikbaar:
        </p>
        <ul className="space-y-2">
          {alternatives.map((a) => (
            <li key={a.href} className="text-sm text-amber-900">
              <Link href={a.href} className="font-bold underline">
                {a.label}
              </Link>{" "}
              — {a.text}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <AffiliateCTA
            label="Bekijk het assortiment bij Amare →"
            product="shop-all"
            urlOverride={AMARE_SHOP_ALL}
            variant="primary"
          />
          <p className="text-[10px] text-amber-900 mt-2">
            * Affiliate link — je betaalt hetzelfde bedrag.
          </p>
        </div>
      </div>
    </section>
  );
}
