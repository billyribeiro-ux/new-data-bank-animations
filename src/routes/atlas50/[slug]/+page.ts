import { sites } from "../../../lib/atlas50/book";
export const prerender = true,
  trailingSlash = "always";
export const entries = () => sites.map((s) => ({ slug: s.slug }));
export function load({ params }: { params: { slug: string } }) {
  return { slug: params.slug };
}
