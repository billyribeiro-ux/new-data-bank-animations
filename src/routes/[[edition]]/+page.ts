import { error } from "@sveltejs/kit";
import { editions } from "#lib/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => editions.map((site) => ({ edition: site.slug }));
export function load({ params }: { params: { edition?: string } }) {
  const id = editions.findIndex((site) => site.slug === (params.edition ?? ""));
  if (id < 0) error(404, "Edition not found");
  return { id };
}
