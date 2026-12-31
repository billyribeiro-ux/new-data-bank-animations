import { error } from "@sveltejs/kit";
import { lookup, intro, total } from "#lib/overture/catalog.ts";
export const prerender = true,
  trailingSlash = "always";
export const entries = () => Array.from({ length: total }, (_, i) => ({ slug: intro(i).slug }));
export function load({ params }: { params: { slug: string } }) {
  const id = lookup(params.slug);
  if (id === undefined) error(404, "Unknown exhibition");
  return { id };
}
