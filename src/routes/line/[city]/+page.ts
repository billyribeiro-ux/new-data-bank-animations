import { error } from "@sveltejs/kit";
import { cities } from "#lib/line/atlas.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => cities.map((c) => ({ city: c.slug }));
export function load({ params }: { params: { city: string } }) {
  const d = cities.findIndex((c) => c.slug === params.city);
  if (d < 0) error(404, "Unknown destination");
  return { d };
}
