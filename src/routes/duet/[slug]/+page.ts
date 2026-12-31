import { ids } from "#lib/duet/catalog.ts";
import { error } from "@sveltejs/kit";
export const prerender = true,
  trailingSlash = "always";
export const entries = () => [...ids.keys()].map((slug) => ({ slug }));
export function load({ params }: { params: { slug: string } }) {
  const id = ids.get(params.slug);
  if (id === undefined) error(404, "Unknown duet");
  return { id };
}
