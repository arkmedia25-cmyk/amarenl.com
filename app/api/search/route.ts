import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";

export function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q") ?? "";
  return NextResponse.json({ results: searchProducts(query) });
}
