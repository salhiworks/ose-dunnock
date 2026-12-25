import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, type CartLine, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, ProductMedia, Variant } from '@profitstudio/online-store-engine';
import { cmText, fewLeft, keepSize, sizeFor, sizeIn, spaceOf, useMySize, useRows, variantOf } from './size.ts';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);

/** €195 rather than €195.00 where there are no cents. The bag and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt }: { price: number | null; compareAt?: number | null }) {
  const { money } = useStore();
  return <span className="price">{price === null ? '' : round(money(price))}{compareAt && price !== null && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}
export const soldOut = (p: Product) => !p.variants.some(canBuy);
export const slugOf = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-');
export const leathersOf = (p: Product): string[] => p.options.find((o) => o.name === 'Leather')?.values ?? [];
/** The first picture of a product, or of one leather of it. */
export const shotOf = (p: Product, leather?: string | null): ProductMedia | undefined => p.media.find((m) => leather && m.option?.name === 'Leather' && m.option.value === leather) ?? p.media[0];
export const isCut = (p: Product) => p.attributes.cutout === true;

/** One thing that can stand on a shelf: a product in one leather. */
export interface Pair { p: Product; leather: string | null }
export const pairsOf = (p: Product): Pair[] => { const l = leathersOf(p); return l.length ? l.map((leather) => ({ p, leather })) : [{ p, leather: null }]; };
export function usePairs(list: { product: string; leather?: string }[] | undefined): Pair[] {
  const { product } = useStore();
  return (list ?? []).flatMap((x) => { const p = product(x.product); if (!p) return []; const all = leathersOf(p); return [{ p, leather: all.find((l) => l === x.leather) ?? all[0] ?? null }]; });
}
export const hrefOf = ({ p, leather }: Pair) => `/products/${p.slug}${leather && leathersOf(p).length > 1 ? `?leather=${encodeURIComponent(slugOf(leather))}` : ''}`;
/** "Derby shoe in chestnut" */
export const kindOf = ({ p, leather }: Pair) => (p.subtitle ? `${p.subtitle}${leather ? ` in ${leather.toLowerCase()}` : ''}` : leather ?? '');

/** The size of this shopper in this pair, in words. */
function MySizeNote({ pair }: { pair: Pair }) {
  const my = useMySize(), rows = useRows(), size = sizeIn(pair.p, rows, my); if (!my || !size) return null;
  const v = variantOf(pair.p, pair.leather, size), few = fewLeft(v);
  return <span className={v && canBuy(v) ? 'mine' : 'mine no'}>{!v || !canBuy(v) ? `${size} is sold out` : few ? `${size}: ${few}` : size !== my.size ? `Gives a little, take ${size}` : `${size} in stock`}</span>;
}
/** A shoe on the paper, and its label on the white edge of the shelf. The whole pair is one link. */
export function Standing({ pair, eager, h = 'b', children, picture, sizes = '(max-width: 699px) 55vw, (max-width: 1099px) 37vw, 19vw' }: { pair: Pair; eager?: boolean; h?: 'b' | 'h3'; children?: ReactNode; picture?: Picture; sizes?: string }) {
  const { p, leather } = pair, shot = picture ?? shotOf(p, leather), H = h, v = p.variants.find((x) => canBuy(x) && (!leather || x.options.includes(leather))) ?? variantOf(p, leather, null), gone = !v || !canBuy(v);
  return <li className="pair">
    <span className={`stand${picture || isCut(p) ? '' : ' photo'}`}>{shot ? <img {...pictureProps({ ...shot, alt: picture?.alt ?? '' }, { sizes, eager: Boolean(eager) })} style={vars({ '--r': (shot.width ?? 2) / (shot.height ?? 1) })} /> : null}</span>
    <Link className="label" href={hrefOf(pair)}>{children ?? <><H className="n">{p.title}</H>{v ? <Price price={v.price} compareAt={v.compareAt} /> : null}<span className="k">{kindOf(pair)}</span>{gone ? <span className="mine no">Sold out</span> : <MySizeNote pair={pair} />}</>}</Link>
  </li>;
}
export const Shelf = ({ pairs, eager, className = '', h }: { pairs: Pair[]; eager?: boolean; className?: string; h?: 'b' | 'h3' }) => <ul className={`shelf ${className}`}>{pairs.map((x, i) => <Standing key={`${x.p.id}${x.leather}${i}`} pair={x} eager={eager && i < 6} {...(h ? { h } : {})} />)}</ul>;

/** A sentence that turns the length of a foot into a size, for one shoe or for all of them. */
export function Finder({ p, onSize }: { p?: Product; onSize?: (size: string) => void }) {
  const my = useMySize(), rows = useRows(), [typed, setTyped] = useState<string | null>(null), value = typed ?? (my?.cm ? cmText(my.cm).replace(' cm', '') : '26.2');
  if (!rows.length) return null;
  const cm = Number.parseFloat(value.replace(',', '.')), low = rows[0]!.foot - 1, high = rows.at(-1)!.foot, row = Number.isFinite(cm) && cm >= low ? sizeFor(rows, cm, p ? spaceOf(p) : 0) : undefined, plain = row ? sizeFor(rows, cm) ?? row : undefined;
  const keep = () => { if (row && plain) keepSize({ size: plain.size, cm: Math.round(cm * 10) / 10, only: true }); };
  const kept = my?.cm !== undefined && row && Math.abs(my.cm - cm) < 0.05;
  return <form className="finder" onSubmit={(e) => { e.preventDefault(); if (!row) return; keep(); if (onSize) onSize(row.size); else navigate('/collections/all'); }}>
    <p className="say"><span>A foot of </span><label><span className="sr">Length of your foot in centimetres</span><input inputMode="decimal" value={value} maxLength={5} onFocus={(e) => e.target.select()} onChange={(e) => setTyped(e.target.value)} /> cm</label> <span>takes </span><output>{row ? `size ${row.size}` : '…'}</output></p>
    <p className="aside">{!row ? `Our sizes are for feet from ${cmText(rows[0]!.foot - 0.6)} to ${cmText(high)}.` : p && plain && plain.size !== row.size ? `In most of our shoes you take ${plain.size}. ${p.title} gives, so ${row.size} fits better.` : row.uk ? `That is about UK ${row.uk}. It fits feet up to ${cmText(row.foot)}.` : `It fits feet up to ${cmText(row.foot)}.`}</p>
    <p className="does"><button className="go" disabled={!row}>{onSize ? `Take ${row?.size ?? 'this size'}` : row ? `Show shoes in size ${plain?.size}` : 'Show my shoes'}</button>{kept || (my && !typed) ? <button type="button" className="quiet" onClick={() => { keepSize(null); setTyped(null); }}>Forget my size</button> : <span className="fine">We remember it on this device only.</span>}</p>
  </form>;
}

export function DemoBar() {
  const { mode } = useStore();
  return mode === 'demo' ? <p className="demo"><span>Demo shop. Nothing is sold or sent.</span><a href="/admin/">Owner's side</a></p> : null;
}
export function Header({ onBag }: { onBag: () => void }) {
  const { info } = useStore(), cart = useCart(), path = usePath(), { links = [] } = useSection<{ links?: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  return <header className="top" {...sectionProps('header')}>
    <Link href="/" className="wm" aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
    <nav aria-label="Main">{links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined}>{l.label}</Link>)}</nav>
    <a className="bagb" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Bag <b key={n} className={n ? 'some' : ''}>{n}</b><span className="sr"> {n === 1 ? 'item' : 'items'}</span></a>
  </header>;
}
export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <div className="foot-in">
      <p className="foot-line">{line ?? info.storeName}</p>
      <nav aria-label="Shop">{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><Link href="/resoling">Resoling</Link><Link href="/delivery">Delivery</Link><Link href="/returns">Returns</Link><Link href="/about">About us</Link></nav>
      <address>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{info.pickup.address}</span> : null}</address>
    </div>
    <p className="wm" aria-hidden="true" style={vars({ '--n': Math.max(4, info.storeName.length) })}>{info.storeName}</p>
    <p className="legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{mode === 'demo' ? <span>This is a demo shop with a made-up brand. The pictures were generated with AI.</span> : null}</p>
  </footer>;
}
/** A page that is mostly words: the title lies on the paper, the words on the white sheet. */
export function Page({ title, lead, children, className = '', id }: { title: string; lead?: ReactNode; children?: ReactNode; className?: string; id?: string }) {
  return <article className={`page ${className}`} {...(id ? sectionProps(id) : {})}><div className="page-top"><h1>{title}</h1>{lead}</div>{children ? <div className="page-in">{children}</div> : null}</article>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body?: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <Page title={s.title} id={id}><div className="read"><RichText value={s.body ?? []} /></div></Page>;
}

/** "Chestnut, size 42" */
export const chosen = (p: Product, v: Variant | null | undefined) => (v ? v.options.map((x, i) => (p.options[i]?.name === 'Size' ? `size ${x}` : x)).join(', ') : '');
export const lineHref = (l: CartLine) => hrefOf({ p: l.product, leather: l.variant?.options[l.product.options.findIndex((o) => o.name === 'Leather')] ?? null });
export const lineShot = (p: Product, options: readonly string[]) => p.media.find((m) => m.option && options.includes(m.option.value)) ?? p.media[0];
export function BagLines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="lines">{cart.lines.map((l) => { const shot = lineShot(l.product, l.variant?.options ?? []), name = l.product.title; return <li key={l.variantId}>
    <Link className={`thumb${isCut(l.product) ? '' : ' photo'}`} href={lineHref(l)} onClick={onLeave} tabIndex={-1} aria-hidden="true">{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes: '160px' })} loading="eager" /> : null}</Link>
    <div className="line"><p className="line-top"><Link href={lineHref(l)} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></p><p className="k">{chosen(l.product, l.variant)}</p>
      <p className="line-do"><span className="step"><button type="button" aria-label={`One less ${name}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${name}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {name}</span></button></p>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function BagSum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? 0 : free - cart.subtotal;
  return <div className="sum"><p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="fine">{free === null ? 'Delivery is added at the checkout.' : left > 0 ? <>Delivery is free from <span className="price">{round(money(free))}</span>, <span className="price">{round(money(left))}</span> more.</> : 'Delivery is free.'}{info.tax.enabled && info.tax.pricesIncludeTax ? ` ${info.tax.label} is included.` : ''}</p>{children}</div>;
}
/** With shoes in the bag and nothing to look after them: the cheapest thing without a size. */
function OneMore() {
  const cart = useCart(), { products } = useStore(), p = products.filter((x) => !x.options.length && !soldOut(x) && !cart.lines.some((l) => l.product.id === x.id)).sort((a, b) => (a.priceRange.min ?? 0) - (b.priceRange.min ?? 0))[0], v = p?.variants.find(canBuy), shot = p ? shotOf(p) : undefined;
  if (!p || !v || cart.lines.length > 3) return null;
  return <div className="onemore"><span className={`thumb${isCut(p) ? '' : ' photo'}`}>{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes: '120px' })} /> : null}</span><p><b>{p.title}</b><span className="k">{p.subtitle}</span></p><button type="button" className="line-btn" onClick={() => cart.add(v.id)}>Add <Price price={v.price} /><span className="sr"> {p.title}</span></button></div>;
}
export function Bag({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div className="bag-in">
    <div className="bag-top"><h2 id="bag-title">{cart.count ? `Your bag (${cart.count})` : 'Your bag is empty'}</h2><button type="button" className="quiet" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="bag-mid"><BagLines onLeave={onClose} /><OneMore /></div><BagSum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></BagSum></>
      : <div className="bag-mid"><p>Nothing stands in it yet.</p><Link className="go" href="/collections/all" onClick={onClose}>See every shoe</Link></div>}
  </div></dialog>;
}

/** True once something has scrolled away above the screen. */
// Everything below the screen counts as seen, so a jump from far down back to the top also ends it.
export function usePassed<T extends HTMLElement>() {
  const ref = useRef<T>(null), [passed, setPassed] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver((all) => setPassed(!all.at(-1)!.isIntersecting), { rootMargin: '0px 0px 100000px 0px' }); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, passed] as const;
}
