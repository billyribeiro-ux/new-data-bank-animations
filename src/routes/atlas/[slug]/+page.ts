import { error } from "@sveltejs/kit";
import { catalog, bySlug } from "#lib/atlas/books.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => catalog.map(({ slug }) => ({ slug }));
export function load({ params }: { params: { slug: string } }) {
  const book = bySlug.get(params.slug);
  if (!book) error(404, "Edition unavailable");
  return { id: book.id };
}
