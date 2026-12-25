import { error } from "@sveltejs/kit";
import { designs } from "#lib/pleat/collection.ts";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => designs.map((d) => ({ design: d.slug }));
export function load({ params }: { params: { design: string } }) {
  const d = designs.findIndex((item) => item.slug === params.design);
  if (d < 0) error(404, "Unknown cloth");
  return { d };
}
