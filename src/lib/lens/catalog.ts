import { sites } from "./editorial/index.ts";
import { cameraName, lensIndex } from "./art/camera.ts";
import { stages, finishIds } from "./art/finish.ts";
import { tracks, tempos, forms, directions, typography, rhythms, plan } from "./score.ts";
export const kinds = ["Transition", "Scroll", "Type", "Camera", "Shader"] as const;
export type Recipe = {
  kind: (typeof kinds)[number];
  label: string;
  key: string;
  id: number;
  first: number;
  second: number;
  formula?: string;
};
function catalogue() {
  const bank = new Map<string, Recipe>();
  for (const s of sites) {
    const h = plan(s, 0);
    function register(k: number, first: number, second: number, label: string, formula?: string) {
      const kind = kinds[k],
        key = kind.toLowerCase() + "-" + first + "-" + second;
      if (!bank.has(key)) bank.set(key, { key, kind, label, id: s.id, first, second, formula });
    }
    register(0, h.form, h.move, forms[h.form] + " / " + directions[h.move]);
    register(1, h.track, h.tempo, tracks[h.track] + " / " + tempos[h.tempo]);
    register(2, h.type, h.rhythm, typography[h.type] + " / " + rhythms[h.rhythm]);
    register(3, lensIndex(s), 0, cameraName(s));
    finishIds(s).forEach((value, i) => {
      const [name, formula] = stages[i][value];
      register(
        4,
        i,
        value,
        ["Mapping", "Grain", "Pattern", "Light", "Tint"][i] + " / " + name,
        formula,
      );
    });
  }
  return Array.from(bank.values()).sort(
    (a, b) =>
      kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || a.first - b.first || a.second - b.second,
  );
}
export const recipes = catalogue();
