import { error } from "@sveltejs/kit";
import { collection } from "#lib/editions/volume.ts";
import { decode, entry, total } from "#lib/editions/catalog.ts";
export const prerender = true,
  trailingSlash = "always";
export const entries = () =>
  Array.from({ length: total }, (_, id) => ({ slug: entry(collection, id).slug }));
export function load({ params }: { params: { slug: string } }) {
  const id = decode(collection, params.slug);
  if (id === undefined) error(404, "Unknown edition");
  return { id };
}
