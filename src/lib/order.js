// Unknown (newly uploaded) files always precede the previously arranged files.
export function newestFirst(items, saved = []) {
  const rank = new Map(saved.map((id, index) => [id, index]));
  return [...items].sort((a, b) => {
    const ar = rank.get(a.id), br = rank.get(b.id);
    if (ar !== undefined && br !== undefined) return ar - br;
    if (ar !== undefined) return 1;
    if (br !== undefined) return -1;
    return (b.createdAt ?? 0) - (a.createdAt ?? 0) || b.id.localeCompare(a.id);
  });
}
export function moveItem(items, from, to) {
  const ids = items.map(item => item.id);
  const a = ids.indexOf(from), b = ids.indexOf(to);
  if (a < 0 || b < 0 || a === b) return ids;
  ids.splice(b, 0, ids.splice(a, 1)[0]);
  return ids;
}
