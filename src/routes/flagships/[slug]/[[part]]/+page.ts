import { error } from "@sveltejs/kit";
import { sites, bySlug, pad } from "#lib/flagships/catalog.ts";
export const prerender = true,
  trailingSlash = "always";
export const entries = () =>
  sites.flatMap((s) => [
    { slug: s.slug },
    ...s.chapters.map((c) => ({ slug: s.slug, part: pad(c.index + 1) })),
  ]);
export function load({ params }: { params: { slug: string; part?: string } }) {
  const s = bySlug.get(params.slug),
    i = params.part === undefined ? -1 : Number(params.part) - 1;
  if (!s || (params.part !== undefined && (!s.chapters[i] || pad(i + 1) !== params.part)))
    error(404, "Unknown film or section");
  return { id: s.id, solo: i };
}
