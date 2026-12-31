import { subjects } from "#lib/festival/catalog.ts";
import { error } from "@sveltejs/kit";
export const prerender = true,
  trailingSlash = "always";
export const entries = () => subjects.map(({ slug }) => ({ slug }));
export function load({ params }: { params: { slug: string } }) {
  const site = subjects.find((s) => s.slug === params.slug);
  if (!site) error(404, "Unknown feature");
  return { id: site.id };
}
