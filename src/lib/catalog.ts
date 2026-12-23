import type { CatalogRow } from "@/types/pos";

/** Built-in items with the changes saved in Admin applied on top. */
export function applyCatalog<T extends { id: string }>(
  defaults: T[],
  rows: CatalogRow[],
  kind: CatalogRow["kind"],
): T[] {
  const changes = new Map(rows.filter((r) => r.kind === kind).map((r) => [r.id, r]));
  const builtIn = defaults.map((item) => {
    const change = changes.get(item.id);
    return change ? { ...item, ...(change.data as unknown as T) } : item;
  });
  const builtInIds = new Set(defaults.map((item) => item.id));
  const added = [...changes.values()].filter((r) => !builtInIds.has(r.id)).map((r) => r.data as unknown as T);
  return [...builtIn, ...added].filter((item) => !changes.get(item.id)?.deleted);
}
