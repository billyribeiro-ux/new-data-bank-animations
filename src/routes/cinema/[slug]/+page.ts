import { error } from "@sveltejs/kit";
import { pages, select } from "#lib/cinema/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => Array.from({ length: pages }, (_, n) => ({ slug: select(n).slug }));
export function load({ params }: { params: { slug: string } }) {
  const id = Number(params.slug.slice(0, 5)) - 1;
  if (!Number.isInteger(id) || id < 0 || id >= pages || params.slug !== select(id).slug)
    error(404, "No such film");
  return { id };
}
