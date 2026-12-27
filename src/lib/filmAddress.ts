import { product } from "./afterlight/catalog";
export function filmAddress<
  W extends { name: string; key: string; works: { slug: string; title: string }[] },
>(
  worlds: W[],
  options: string[][],
  keys: string[],
  factors: number[],
  offsets: number[],
  path: string,
) {
  if ([keys, factors, offsets].some((a) => a.length !== options.length))
    throw Error("Missing control");
  const perWork = product(options),
    pages = 240n * perWork;
  function index(d: number, a: number[]) {
    if (
      !Number.isInteger(d) ||
      d < 0 ||
      d >= 240 ||
      a.length !== options.length ||
      a.some((n, i) => !Number.isInteger(n) || n < 0 || n >= options[i].length)
    )
      throw RangeError("Invalid scene controls");
    return a.reduce((v, n, i) => v * BigInt(options[i].length) + BigInt(n), BigInt(d));
  }
  function address(id: bigint) {
    if (id < 0n || id >= pages) throw RangeError("Invalid edition");
    const a: number[] = [];
    for (let i = options.length - 1; i >= 0; i--) {
      const n = BigInt(options[i].length);
      a[i] = Number(id % n);
      id /= n;
    }
    return a;
  }
  function sample(r: number, d: number) {
    const n = d + 11 * r;
    return index(
      d,
      options.map((o, i) => (n * factors[i] + offsets[i] + Math.floor(d / 12)) % o.length),
    );
  }
  function read(r: number, d: number, q: URLSearchParams) {
    const a = address(sample(r, d));
    return index(
      d,
      keys.map((k, i) => {
        const v = q.get(k) ?? "";
        return /^\d{1,3}$/.test(v) && Number(v) < options[i].length ? Number(v) : a[i];
      }),
    );
  }
  function edition(r: number, id: bigint) {
    const room = worlds[r],
      d = Number(id / perWork),
      work: W["works"][number] = room.works[d],
      a = address(id);
    return { r, d, id, room, work, a, title: room.name + " · " + work.title + " · " + (id + 1n) };
  }

  function link(r: number, id: bigint, s?: number) {
    const { a, room, work } = edition(r, id);
    return (
      path +
      room.key +
      "/" +
      work.slug +
      "/?" +
      keys.map((k, i) => k + "=" + a[i]).join("&") +
      (s === undefined ? "" : "&section=" + (s + 1))
    );
  }

  return { index, read, sample, link, edition, address, perWork, pages };
}
