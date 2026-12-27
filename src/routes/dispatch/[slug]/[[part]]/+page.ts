import { error } from "@sveltejs/kit";
import { sites, pad, bySlug } from "#lib/dispatch/catalog.ts";
export const prerender = true,
  trailingSlash = "always";
export const entries = () =>
  sites.flatMap((s) => [
    { slug: s.slug },
    ...s.chapters.map((_, i) => ({ slug: s.slug, part: pad(i + 1) })),
  ]);
export function load({ params }: { params: { slug: string; part?: string } }) {
  const s = bySlug.get(params.slug);
  const part = params.part === undefined ? -1 : Number(params.part) - 1;
  if (!s || (params.part !== undefined && (!s.chapters[part] || params.part !== pad(part + 1))))
    error(404, "Unknown Dispatch page");
  return { id: s.id, part };
}
