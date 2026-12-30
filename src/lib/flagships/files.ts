import { type Site, address } from "./catalog";
export function save(name: string, data: string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export function csv(sites: Site[]) {
  const rows = sites.flatMap((s) =>
    s.chapters.map(({ title, index }) => [
      s.name,
      s.industry,
      index + 1,
      title,
      new URL(address(s, index), location.href).href,
      new URL(address(s) + "?chapter=" + (index + 1), location.href).href,
    ]),
  );
  save(
    "flagships-scenes.csv",
    "Site,Category,Chapter,Title,Solo,Full\n" +
      rows
        .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","))
        .join("\n"),
    "text/csv",
  );
}
