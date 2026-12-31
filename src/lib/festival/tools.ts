export function save(name: string, data: string | Blob) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    typeof data === "string"
      ? new Blob([data], { type: name.endsWith(".csv") ? "text/csv" : "application/json" })
      : data,
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export function foreground(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.185 ? "#090907" : "#fffcf5";
}
