export type Line = { slug: string; option: string; qty: number };
const KEY = 'nova-bag';
let memory: Line[] = [];

export function readBag(): Line[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((l) => l && typeof l.slug === 'string' && l.qty > 0) : [];
  } catch {
    return memory;
  }
}
export function writeBag(lines: Line[]) {
  memory = lines;
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  window.dispatchEvent(new Event('bag:change'));
}
export function addToBag(slug: string, option: string, qty: number) {
  const lines = readBag();
  const hit = lines.find((l) => l.slug === slug && l.option === option);
  if (hit) hit.qty = Math.min(99, hit.qty + qty);
  else lines.push({ slug, option, qty });
  writeBag(lines);
}
