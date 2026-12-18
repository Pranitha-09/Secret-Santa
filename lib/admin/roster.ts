export function normalizeRosterName(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizeRosterKey(value: string) {
  return normalizeRosterName(value)
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
