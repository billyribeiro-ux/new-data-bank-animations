import { error } from "@sveltejs/kit";
import { pages, edition } from "#lib/relief/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => Array.from({ length: pages }, (_, i) => ({ slug: edition(i).slug }));
export function load({ params }: { params: { slug: string } }) {
  const id = Number(params.slug.slice(0, 6)) - 1;
  if (!Number.isInteger(id) || id < 0 || id >= pages || params.slug !== edition(id).slug)
    error(404, "Unknown guide");
  return { id };
}
