import { sites } from "#lib/lens/editorial/index.ts";
import { error } from "@sveltejs/kit";
export const prerender = true,
  trailingSlash = "always";
const index = new Map(sites.map((s) => [s.slug, s]));
export const entries = () => sites.map(({ slug }) => ({ slug }));
export function load({ params }: { params: { slug: string } }) {
  const s = index.get(params.slug);
  if (!s) error(404, "Unknown film");
  return { id: s.id };
}
