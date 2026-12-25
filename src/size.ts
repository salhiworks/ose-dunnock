// The shopper's size: found from the length of a foot or picked from a list, and
// kept on this device only. It filters the shelves and is chosen on product pages.
import { useSyncExternalStore } from 'react';
import { canBuy, useAid } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';

export interface MySize { size: string; /** The length of the foot, when that is how the size was found. */ cm?: number; /** Show only pairs in this size. */ only: boolean }
export interface Row { size: string; foot: number; uk?: string }
const KEY = 'dunnock.size', heard = new Set<() => void>();
let raw: string | null | undefined, mine: MySize | null = null;

function read(): MySize | null {
  let now: string | null = null; try { now = localStorage.getItem(KEY); } catch { /* private window: the size lasts as long as the page */ return mine; }
  if (now !== raw) { raw = now; try { const v = JSON.parse(now ?? 'null') as Partial<MySize> | null; mine = v && typeof v.size === 'string' ? { size: v.size, only: v.only !== false, ...(typeof v.cm === 'number' ? { cm: v.cm } : {}) } : null; } catch { mine = null; } }
  return mine;
}
export function keepSize(next: MySize | null) {
  try { if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY); } catch { mine = next; }
  for (const f of heard) f();
}
const listen = (f: () => void) => { heard.add(f); addEventListener('storage', f); return () => { heard.delete(f); removeEventListener('storage', f); }; };
/** Null while the page is being built and in the first moment of a visit. */
export const useMySize = () => useSyncExternalStore(listen, read, () => null);
export const useRows = (): Row[] => useAid<{ rows?: Row[] }>('sizes')?.rows ?? [];

/** The first size a foot fits in. Soft leather gives, so a foot may be a little longer than the size (`space`, a minus number). */
export const sizeFor = (rows: Row[], cm: number, space = 0): Row | undefined => rows.find((r) => r.foot >= cm + Math.min(0, space) - 0.05);
export const spaceOf = (p: Product) => (typeof p.attributes.space === 'number' ? p.attributes.space : 0);
/** My size in this shoe, which is not the same in every shoe. */
export function sizeIn(p: Product, rows: Row[], my: MySize | null): string | null {
  const sizes = p.options.find((o) => o.name === 'Size')?.values; if (!my || !sizes) return null;
  const size = my.cm ? sizeFor(rows, my.cm, spaceOf(p))?.size ?? my.size : my.size;
  return sizes.includes(size) ? size : null;
}
/** The variant with this leather and size. */
export const variantOf = (p: Product, leather: string | null, size: string | null): Variant | undefined => {
  const l = p.options.findIndex((o) => o.name === 'Leather'), s = p.options.findIndex((o) => o.name === 'Size');
  return p.variants.find((v) => (l < 0 || !leather || v.options[l] === leather) && (s < 0 || !size || v.options[s] === size));
};
/** "2 left", and only when the owner shows how many there are. */
export const fewLeft = (v: Variant | undefined): string | null => (v && canBuy(v) && v.availability.status === 'low_stock' ? (typeof v.availability.quantity === 'number' ? `${v.availability.quantity} left` : 'few left') : null);
export const cmText = (cm: number) => `${cm.toFixed(1).replace(/\.0$/, '')} cm`;
