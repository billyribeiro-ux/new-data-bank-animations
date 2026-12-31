export const initial = () => ({
  tone: 0,
  finish: 0,
  balance: 50,
  level: 50,
  size: 100,
  power: 50,
  density: 50,
  speed: 100,
  tracking: 0,
  caption: "",
  saved: [] as number[],
});
export type Preferences = ReturnType<typeof initial>;
export function restore(raw: string): Preferences {
  const clean = initial();
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object") return clean;
    for (const key of [
      "tone",
      "finish",
      "balance",
      "level",
      "size",
      "power",
      "density",
      "speed",
      "tracking",
    ] as const) {
      if (!Number.isInteger(v[key])) continue;
      const [min, max] =
        key === "tone"
          ? [0, 4]
          : key === "finish"
            ? [0, 3]
            : key === "size"
              ? [42, 125]
              : key === "speed"
                ? [10, 175]
                : key === "tracking"
                  ? [-5, 15]
                  : [0, 100];
      if (v[key] >= min && v[key] <= max) clean[key] = v[key];
    }
    if (typeof v.caption === "string") clean.caption = v.caption.slice(0, 24);
    if (Array.isArray(v.saved))
      clean.saved = [
        ...new Set<number>(v.saved.filter((n: number) => Number.isInteger(n) && n >= 0 && n < 640)),
      ];
  } catch {
    /* Restore defaults in private mode. */
  }
  return clean;
}
