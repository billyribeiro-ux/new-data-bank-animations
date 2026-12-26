import { error } from "@sveltejs/kit";
import { works } from "#lib/florica/catalog.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => works.map((c) => ({ work: c.slug }));
export function load({ params }: { params: { work: string } }) {
  const d = works.findIndex((c) => c.slug === params.work);
  if (d < 0) error(404, "Unknown flower");
  return { d };
}
