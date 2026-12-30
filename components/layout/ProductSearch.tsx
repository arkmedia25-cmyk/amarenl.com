"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { SearchResult } from "@/lib/search";

export default function ProductSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loadedFor, setLoadedFor] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const trimmed = query.trim();

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        const data: { results: SearchResult[] } = await res.json();
        setResults(data.results);
        setLoadedFor(trimmed);
      } catch {
        // afgebroken of offline: vorige resultaten laten staan
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const ready = trimmed.length >= 2 && loadedFor === trimmed;

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Zoek een product"
        aria-expanded={open}
        className="p-2 text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors"
      >
        {open ? <X size={22} /> : <Search size={22} />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full bg-white border-b border-[var(--color-border)] shadow-xl z-50">
          <form
            role="search"
            className="container-page py-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (ready && results[0]) {
                router.push(results[0].url);
                close();
              }
            }}
          >
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && close()}
              placeholder="Zoek een product, bv. happy juice"
              aria-label="Zoekterm"
              maxLength={80}
              className="w-full rounded-full border border-[var(--color-border)] px-5 py-3 text-base text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
            />
            {ready && results.length === 0 && (
              <p className="px-2 pt-3 text-sm text-[var(--color-text-muted)]">Geen product gevonden.</p>
            )}
            {trimmed.length >= 2 && results.length > 0 && (
              <ul className="mt-3 max-h-[60vh] overflow-y-auto">
                {results.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={r.url}
                      onClick={close}
                      className="flex items-center gap-4 rounded-xl px-2 py-2 hover:bg-[var(--color-bg-soft)]"
                    >
                      {r.image && <Image src={r.image} alt="" width={48} height={48} className="rounded-lg object-contain" />}
                      <span className="flex-1 text-sm font-bold text-[var(--color-text)]">{r.name}</span>
                      <span className="text-sm text-[var(--color-text-muted)] whitespace-nowrap">
                        {r.unavailable ? "Tijdelijk niet leverbaar" : r.price ? `€${r.price.toFixed(2).replace(".", ",")}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </form>
        </div>
      )}
    </>
  );
}
