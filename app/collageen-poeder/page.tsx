import type { Metadata } from "next";
import Link from "next/link";
import AffiliateCTA from "@/components/ui/AffiliateCTA";
import SchemaMarkup from "@/components/ui/SchemaMarkup";
import StickyMobileCTA from "@/components/ui/StickyMobileCTA";
import { generateFAQSchema, generateBreadcrumbSchema, combineSchemas } from "@/lib/schema";
import { Check, X } from "lucide-react";
import { SITE_URL, SITE_NAME } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Gehydrolyseerd collageen kopen: waar op letten | ${SITE_NAME}`,
  description:
    "Gehydrolyseerd collageen kopen? Poeder, capsules of vloeibaar vergeleken: dosering (5 g), Type I & III, prijs per maand en waar je op let bij de keuze.",
  alternates: { canonical: "/collageen-poeder" },
  openGraph: {
    title: `Gehydrolyseerd collageen kopen: waar op letten | ${SITE_NAME}`,
    description:
      "Poeder, capsules of vloeibaar collageen vergeleken op dosering, Type I & III en prijs per maand.",
    url: `${SITE_URL}/collageen-poeder`,
    type: "website",
  },
};

const faqItems = [
  {
    question: "Wat is gehydrolyseerd collageen?",
    answer:
      "Gehydrolyseerd collageen is collageen dat met enzymen is opgesplitst in kleine eiwitfragmenten (peptiden). Daardoor lost het goed op en kan je lichaam het gemakkelijk verteren. Het wordt meestal gewonnen uit rund, vis of kip en is de vorm die in de meeste studies is gebruikt.",
  },
  {
    question: "Welk collageen kan ik het beste kopen: poeder, capsules of vloeibaar?",
    answer:
      "Kies de vorm die je dagelijks volhoudt, want regelmaat telt zwaarder dan de vorm. Let op gehydrolyseerd collageen, minimaal 2,5 tot 5 gram per dag en een korte ingrediëntenlijst. Poeder is vaak goedkoper per gram, capsules zijn praktisch, vloeibaar is het makkelijkst te doseren.",
  },
  {
    question: "Hoeveel collageen per dag is genoeg?",
    answer:
      "In studies naar huid en gewrichten liggen de dagelijkse doseringen meestal tussen 2,5 en 15 gram gehydrolyseerd collageen. Een portie van 5 gram per dag is een gangbare keuze. Bij capsules heb je al snel meerdere stuks nodig om die hoeveelheid te halen, dus controleer het etiket per dagportie.",
  },
  {
    question: "Hoe lang duurt het voordat je resultaat merkt?",
    answer:
      "Veel gebruikers ervaren de eerste verschillen na ongeveer 4 tot 8 weken dagelijks gebruik, en studies kijken vaak naar 8 tot 12 weken. Resultaten verschillen per persoon en hangen ook af van voeding, zonbescherming en leefstijl. Collageen is geen snelle oplossing.",
  },
  {
    question: "Is collageen veilig en zijn er bijwerkingen?",
    answer:
      "Gehydrolyseerd collageen wordt over het algemeen goed verdragen. Soms komen maagdarmklachten zoals een vol gevoel voor. Het is een dierlijk product, dus niet geschikt voor veganisten of bij een allergie voor rund of vis. Ben je zwanger, geef je borstvoeding of gebruik je medicijnen, overleg dan eerst met je arts.",
  },
  {
    question: "Is vloeibaar collageen beter dan poeder?",
    answer:
      "Fabrikanten van vloeibaar collageen noemen een hogere opname, maar onafhankelijk onderzoek dat vloeibaar duidelijk beter vindt dan poeder is beperkt. Beide bevatten peptiden die het lichaam kan opnemen. Vloeibaar is vooral handig als je geen poeder wilt mengen of afmeten.",
  },
];

const breadcrumb = generateBreadcrumbSchema([
  { name: "Home", url: `${SITE_URL}` },
  { name: "Collageen kopen", url: `${SITE_URL}/collageen-poeder` },
]);

const comparison = [
  {
    vorm: "Poeder",
    voordeel: "Vaak laagste prijs per gram, flexibel te doseren",
    nadeel: "Afmeten en mengen, smaak of klontjes",
  },
  {
    vorm: "Capsules",
    voordeel: "Geen smaak, makkelijk mee te nemen",
    nadeel: "Meerdere capsules nodig voor 5 g, vaak duurder per gram",
  },
  {
    vorm: "Vloeibaar (shot of sachet)",
    voordeel: "Vaste dosis per portie, geen mengen",
    nadeel: "Meestal duurder per portie, bevat vaak zoetstof of conserveermiddel",
  },
];

const guides = [
  { href: "/blogs/nieuws/collageen-poeder-vs-pillen-vergelijking", label: "Collageen poeder of pillen: welke past bij jou?" },
  { href: "/blogs/nieuws/vloeibaar-collageen-hl5-huid-haar-nagels", label: "Vloeibaar collageen HL5 voor huid, haar en nagels" },
  { href: "/blogs/nieuws/collageen-supplement-kopen-waar-op-letten", label: "Collageen supplement kopen: waar op letten" },
  { href: "/blogs/nieuws/collageen-bijwerkingen-is-collageen-veilig", label: "Collageen bijwerkingen: is het veilig?" },
  { href: "/blogs/nieuws/waar-zit-collageen-in-voedingsbronnen-supplementen", label: "Waar zit collageen in? Voeding en supplementen" },
];

export default function Page() {
  return (
    <>
      <SchemaMarkup schema={combineSchemas(breadcrumb, generateFAQSchema(faqItems))} id="collageen-poeder" />

      <section className="bg-gradient-to-br from-[var(--color-bg-soft)] to-purple-50 py-16 md:py-24">
        <div className="container-page max-w-4xl">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              Huid · Haar · Nagels
            </span>
            <h1 className="text-4xl md:text-5xl font-cormorant font-bold text-[var(--color-text)] leading-tight mb-4">
              Gehydrolyseerd collageen kopen: poeder, capsules of vloeibaar?
            </h1>
            <p className="text-lg text-[var(--color-text-muted)] mb-8 max-w-2xl mx-auto">
              Zo kies je een collageen supplement dat bij je past: op dosering, type, vorm en prijs per maand.
            </p>
            <Link href="#kopen" className="btn-primary px-8 py-4 text-lg inline-block">Bekijk onze keuze →</Link>
          </div>
        </div>
      </section>

      <section className="py-8 bg-white border-b border-[var(--color-border)]">
        <div className="container-page max-w-3xl">
          <div className="bg-amber-50 rounded-xl p-6 border border-amber-200">
            <p className="text-sm font-bold text-amber-800 mb-2">Kort antwoord</p>
            <p className="text-amber-900">
              Kies gehydrolyseerd collageen (peptiden), neem dagelijks 2,5 tot 5 gram of meer en houd het minstens 8 tot 12 weken vol. Poeder is meestal het goedkoopst per gram, vloeibaar of capsules zijn handiger. Onze keuze is Amare HL5: 5 gram gehydrolyseerd rundercollageen (Type I &amp; III) per sachet.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-page max-w-3xl">
          <h2 className="text-3xl font-cormorant font-bold text-[var(--color-text)] mb-4">
            Wat is gehydrolyseerd collageen?
          </h2>
          <p className="text-[var(--color-text-muted)] leading-relaxed mb-4">
            Collageen is het eiwit dat huid, pezen, botten en bindweefsel structuur geeft. Gehydrolyseerd collageen is collageen dat met enzymen in kleine peptiden is opgeknipt, zodat het goed oplost en makkelijk te verteren is. Het komt meestal van rund (vooral Type I en III), vis of kip.
          </p>
          <p className="text-[var(--color-text-muted)] leading-relaxed mb-4">
            Een meta-analyse van 19 studies (
            <a
              href="https://pubmed.ncbi.nlm.nih.gov/33742704/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-primary)] underline"
            >
              De Miranda e.a., 2021
            </a>
            ) vond verbeteringen in huidhydratatie en -elasticiteit na inname van gehydrolyseerd collageen. Er zijn wel kanttekeningen: de studies verschillen sterk in opzet en dosering, en veel onderzoek is door fabrikanten gefinancierd. Zie het dus als ondersteuning naast goede voeding en zonbescherming, niet als wondermiddel.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[var(--color-bg-soft)]">
        <div className="container-page max-w-4xl">
          <h2 className="text-3xl font-cormorant font-bold text-[var(--color-text)] text-center mb-8">
            Poeder, capsules of vloeibaar: wat past bij jou?
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded-xl border border-[var(--color-border)]">
              <thead>
                <tr className="text-left border-b border-[var(--color-border)]">
                  <th className="p-4">Vorm</th>
                  <th className="p-4">Voordeel</th>
                  <th className="p-4">Nadeel</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.vorm} className="border-b border-[var(--color-border)] last:border-0 align-top">
                    <td className="p-4 font-bold text-[var(--color-text)]">{row.vorm}</td>
                    <td className="p-4 text-[var(--color-text-muted)]">{row.voordeel}</td>
                    <td className="p-4 text-[var(--color-text-muted)]">{row.nadeel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[var(--color-text-muted)] mt-4">
            Meer detail lees je in ons artikel{" "}
            <Link href="/blogs/nieuws/collageen-poeder-vs-pillen-vergelijking" className="text-[var(--color-primary)] underline">
              collageen poeder of pillen
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-page max-w-3xl">
          <h2 className="text-3xl font-cormorant font-bold text-[var(--color-text)] mb-6">
            Waar let je op bij het kopen?
          </h2>
          <ul className="space-y-3">
            {[
              "Staat er gehydrolyseerd collageen of collageenpeptiden op het etiket?",
              "Hoeveel gram collageen zit er in één dagportie (niet per capsule)?",
              "Welk type en welke bron: Type I en III van rund voor huid, haar en nagels; Type II is vooral voor gewrichten.",
              "Een korte ingrediëntenlijst zonder onnodige vulstoffen of veel zoetstoffen.",
              "Prijs per dagportie in plaats van prijs per verpakking.",
              "Allergieën en dieet: rund of vis is dierlijk en dus niet vegan.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[var(--color-text-muted)]">
                <Check size={18} className="text-green-600 mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="kopen" className="py-16 bg-[var(--color-bg-soft)]">
        <div className="container-page max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-cormorant font-bold text-[var(--color-text)] text-center mb-3">
            Onze keuze: <span className="text-[var(--color-primary)]">Amare HL5</span>
          </h2>
          <p className="text-center text-[var(--color-text-muted)] mb-10">
            Vloeibaar gehydrolyseerd collageen in een sachet van 30 ml, perzik smaak.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-8 border-2 border-[var(--color-primary)]">
              <h3 className="text-2xl font-bold text-[var(--color-text)] mb-2">HL5 (1 doos)</h3>
              <ul className="space-y-2 mb-6 text-sm text-[var(--color-text-muted)]">
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> 5 g gehydrolyseerd rundercollageen (Type I &amp; III) per sachet</li>
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> Met prebiotische vezels (FOS) en appelciderazijnpoeder</li>
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> Lactosevrij, geen mengen of afmeten</li>
                <li className="flex items-start gap-2"><X size={16} className="text-red-500 mt-0.5 shrink-0" /> Niet vegan; bevat erytritol als zoetstof</li>
              </ul>
              <p className="text-xs text-[var(--color-text-muted)] mb-3">
                * Affiliate link — je betaalt hetzelfde bedrag. Abonnement €68,62 per maand, of eenmalig €76,23.
              </p>
              <AffiliateCTA label="Bekijk HL5 bij Amare →" product="hl5-peach" variant="primary" />
            </div>

            <div className="bg-white rounded-2xl p-8 border border-[var(--color-border)]">
              <h3 className="text-2xl font-bold text-[var(--color-text)] mb-2">HL5 2-Pack</h3>
              <ul className="space-y-2 mb-6 text-sm text-[var(--color-text-muted)]">
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> Twee dozen: genoeg voor een kuur van 8 tot 12 weken</li>
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> Dezelfde formule, 10% voordeliger via abonnement</li>
                <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> 30 dagen geld-terug-garantie van Amare</li>
              </ul>
              <p className="text-xs text-[var(--color-text-muted)] mb-3">
                * Affiliate link — je betaalt hetzelfde bedrag. Abonnement €130,42 per maand, of eenmalig €144,90.
              </p>
              <AffiliateCTA label="Bekijk HL5 2-Pack bij Amare →" product="hl5-2-pack" variant="secondary" />
            </div>
          </div>

          <div className="mt-8 bg-white rounded-2xl p-8 border border-[var(--color-border)]">
            <span className="inline-block px-3 py-1 bg-[var(--color-accent)]/15 text-[var(--color-text)] rounded-full text-xs font-bold mb-3">
              Nieuw bij Amare
            </span>
            <h3 className="text-2xl font-bold text-[var(--color-text)] mb-2">Amare NexCollagen™</h3>
            <p className="text-sm text-[var(--color-text-muted)] mb-4">
              Een stickpack dat je in water mengt, met collageenpeptiden uit drie bronnen (type I, II en III), een hyaluronzuurmatrix, levende bacterieculturen en de vitaminen C, biotine en B12. Vitamine C draagt bij aan de normale vorming van collageen voor de normale werking van de huid, botten en het kraakbeen.
            </p>
            <ul className="space-y-2 mb-6 text-sm text-[var(--color-text-muted)]">
              <li className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-0.5 shrink-0" /> Cafeïnevrij en zuivelvrij, zonder kunstmatige zoetstoffen</li>
              <li className="flex items-start gap-2"><X size={16} className="text-red-500 mt-0.5 shrink-0" /> Niet vegan (collageen van dierlijke bronnen, o.a. kip)</li>
            </ul>
            <p className="text-xs text-[var(--color-text-muted)] mb-3">
              * Affiliate link — je betaalt hetzelfde bedrag. Doos voor 15 dagen: abonnement €64,00, of eenmalig €71,00. 2-Pack (30 dagen): abonnement €112,00.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <AffiliateCTA label="Bekijk NexCollagen bij Amare →" product="nexcollagen" variant="secondary" />
              <Link href="/producten/nexcollagen" className="px-6 py-3 text-center text-[var(--color-primary)] underline">Meer over NexCollagen</Link>
            </div>
          </div>

          <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
            Alles over de formule, innamemoment en ervaringen lees je op de{" "}
            <Link href="/hl5" className="text-[var(--color-primary)] underline">HL5-productpagina</Link>.
            Meer producten voor huid, haar en nagels vind je bij{" "}
            <Link href="/schoonheid" className="text-[var(--color-primary)] underline">schoonheid</Link>.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-page max-w-3xl">
          <h2 className="text-3xl font-cormorant font-bold text-[var(--color-text)] text-center mb-10">
            Veelgestelde <span className="text-[var(--color-primary)]">vragen</span>
          </h2>
          <div className="space-y-4">
            {faqItems.map((faq) => (
              <details key={faq.question} className="group bg-[var(--color-bg-soft)] rounded-xl p-6 border border-[var(--color-border)]">
                <summary className="font-bold text-[var(--color-text)] cursor-pointer list-none flex items-center justify-between">
                  {faq.question}
                  <span className="text-[var(--color-primary)] group-open:rotate-45 transition-transform text-lg">+</span>
                </summary>
                <p className="mt-3 text-[var(--color-text-muted)] leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-[var(--color-bg-soft)]">
        <div className="container-page max-w-3xl">
          <h2 className="text-2xl font-cormorant font-bold text-[var(--color-text)] mb-4">Verder lezen</h2>
          <ul className="space-y-2">
            {guides.map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="text-[var(--color-primary)] underline">{g.label}</Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[var(--color-text-muted)] mt-8">
            Deze website bevat affiliate links. Wij ontvangen een commissie bij aankoop via onze links, zonder extra kosten voor jou.
            * Deze uitspraken zijn niet beoordeeld door de NVWA. Voedingssupplementen zijn geen vervanging voor een gevarieerd voedingspatroon en een gezonde levensstijl.
          </p>
        </div>
      </section>

      <StickyMobileCTA product="hl5-peach" subscriptionPrice="€68,62" />
    </>
  );
}
