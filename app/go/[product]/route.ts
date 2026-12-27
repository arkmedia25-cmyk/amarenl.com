import { NextRequest, NextResponse } from "next/server";
import { getAffiliateUrl } from "@/lib/products";

/**
 * Echte 302 naar de Amare-partnerlink (voorheen: client-pagina met JS-redirect).
 * Waarom een 302: AI-assistenten en link-previews volgen een Location-header wel,
 * een JavaScript-redirect niet. De affiliate-ID zit in de URL, dus de cookie wordt
 * alsnog gezet zodra de bezoeker op amare.com landt.
 *
 * Gebruik: vitaalroute.nl/go/hl5-peach · /go/mentabiotics · /go/triangle-of-wellness-xtreme
 */
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ product: string }> }
) {
  const { product } = await params;
  return NextResponse.redirect(getAffiliateUrl(product), 302);
}
