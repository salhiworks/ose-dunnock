// The shelves of one kind of shoe, and the page of one shoe.
import { useEffect, useRef, useState } from 'react';
import { Link, canBuy, optionMeta, pictureProps, productJsonLd, useCart, useHead, useQueryString, useSection, useStore, useVariant } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { CareTips, ResolePrices } from './home.tsx';
import { Finder, Page, Price, Shelf, isCut, leathersOf, pairsOf, shotOf, slugOf, soldOut, text, usePassed, vars, type Pair } from './parts.tsx';
import { cmText, fewLeft, keepSize, sizeIn, useMySize, useRows, variantOf } from './size.ts';

const priceOf = ({ p, leather }: Pair) => (variantOf(p, leather, null) ?? p.variants[0])?.price ?? 0;

export function Collection({ slug }: { slug: string }) {
  const { collection, info, settled } = useStore(), found = collection(slug), my = useMySize(), rows = useRows(), [sort, setSort] = useState(''), [finding, setFinding] = useState(false);
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const all = found.products.flatMap(pairsOf), sized = all.filter((x) => x.p.options.some((o) => o.name === 'Size')), sizes = [...new Set(sized.flatMap((x) => x.p.options.find((o) => o.name === 'Size')!.values))];
  const fits = (x: Pair) => { if (!x.p.options.some((o) => o.name === 'Size')) return true; const size = sizeIn(x.p, rows, my), v = size ? variantOf(x.p, x.leather, size) : undefined; return Boolean(v && canBuy(v)); };
  const on = Boolean(my?.only && sized.length), kept = on ? all.filter(fits) : all, gone = on ? all.filter((x) => !fits(x)) : [];
  const list = sort ? [...kept].sort((a, b) => (priceOf(a) - priceOf(b)) * (sort === 'low' ? 1 : -1)) : kept, n = list.length, pairs = kept.filter((x) => sized.includes(x)).length;
  return <><div className="list-top"><h1>{found.collection.title}</h1>{found.collection.description ? <p className="big">{found.collection.description}</p> : null}
    {sized.length ? <div className="sieve">
      <label className="field-in"><span>My size</span><select value={my && sizes.includes(my.size) ? my.size : ''} onChange={(e) => keepSize(e.target.value ? { size: e.target.value, only: true } : null)}><option value="">Any</option>{sizes.map((s) => <option key={s}>{s}</option>)}</select></label>
      {my ? <label className="tick"><input type="checkbox" checked={my.only} onChange={(e) => keepSize({ ...my, only: e.target.checked })} /><span>Only in stock in my size</span></label> : null}
      <button type="button" className="quiet" aria-expanded={finding} onClick={() => setFinding(!finding)}>{my ? 'Measure again' : 'I do not know my size'}</button>
      {all.length > 3 ? <label className="field-in end"><span>Order</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">As on the shelf</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></label> : null}
    </div> : null}
    {finding ? <div className="finding"><Finder onSize={() => setFinding(false)} /></div> : null}
    <p className="count" role="status">{on && my ? `${pairs} ${pairs === 1 ? 'pair' : 'pairs'} in stock ${my.cm ? `for a foot of ${cmText(my.cm)}` : `in size ${my.size}`}`   : n ? `${n} to choose from` : ''}</p></div>
    {n ? <Shelf pairs={list} className="four" eager h="b" /> : <div className="sheet empty"><p>{on ? 'Nothing here is in stock in your size.' : 'Nothing stands here yet.'}</p><p>{on && my ? <button type="button" className="go" onClick={() => keepSize({ ...my, only: false })}>Show every size</button> : <Link className="go" href="/">Back to the shelves</Link>}</p></div>}
    {n && gone.length ? <section className="gone sheet"><h2>Sold out in your size</h2><Shelf pairs={gone} className="small" /></section> : null}</>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug);
  return p ? <Detail key={p.id} p={p} /> : <Missing waiting={!settled} />;
}
/** What a picture's caption adds, by the first words of its description. */
const NOTES: Record<string, string> = { 'The pair': 'heel', Worn: 'wear', 'From above': 'lining', 'The sole': 'sole', 'Close up': 'upper' };
const Facts = ({ list }: { list: [string, unknown][] }) => { const known = list.filter((x): x is [string, string] => Boolean(text(x[1]))); return known.length ? <dl className="facts">{known.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl> : null; };

function Detail({ p }: { p: Product }) {
  const { info, products } = useStore(), cart = useCart(), query = useQueryString().get('leather'), my = useMySize(), rows = useRows(), promises = useSection<{ delivery?: string; returns?: string; returnsOther?: string }>('promises');
  const leathers = leathersOf(p), asked = leathers.find((l) => slugOf(l) === query || l === query), mine = sizeIn(p, rows, my), hasSize = p.options.some((o) => o.name === 'Size');
  const stocked = (leather: string | null | undefined, size: string | null) => { const v = size ? variantOf(p, leather ?? null, size) : undefined; return Boolean(v && canBuy(v)); };
  const first = asked ?? leathers[0], choice = useVariant(p, { preselect: p.options.filter((o) => o.name !== 'Size').map((o) => o.name), initial: { ...(first ? { Leather: first } : {}), ...(mine && stocked(first, mine) ? { Size: mine } : {}) } });
  const leather = choice.selection.Leather ?? null, size = choice.selection.Size, [ask, setAsk] = useState(false), sizesRef = useRef<HTMLFieldSetElement>(null), [button, passed] = usePassed<HTMLDivElement>();
  // The address and the remembered size are known only in the browser: first the leather, then the size.
  useEffect(() => {
    if (asked && asked !== leather) choice.select('Leather', asked);
    else if (!size && mine && stocked(leather, mine)) choice.select('Size', mine);
  }, [asked, leather, mine]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (option: string, value: string) => {
    if (option === 'Leather' && leathers.length > 1) history.replaceState(null, '', `${location.pathname}?leather=${encodeURIComponent(slugOf(value))}`);
    choice.select(option, value); if (option === 'Size') setAsk(false);
  };
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const open = info.acceptingOrders === 'open', v = choice.variant, none = soldOut(p), needs = choice.missing.includes('Size'), buyable = open && !none && (needs || Boolean(v && canBuy(v)));
  const words = !open ? 'Orders are paused' : none ? 'Sold out' : v && !canBuy(v) ? (size ? `Size ${size} is sold out` : 'Sold out') : 'Add to bag';
  const add = () => { if (v && canBuy(v)) return cart.add(v.id); if (!needs) return; setAsk(true); sizesRef.current?.querySelector('input')?.focus(); sizesRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const media = choice.media, stage = media[0], views = media.slice(1), a = p.attributes, few = fewLeft(v ?? undefined), resole = text(a.resole), back = hasSize ? promises.returns : promises.returnsOther ?? promises.returns;
  const line = ask && needs ? 'Choose a size first.' : v && !canBuy(v) ? `Size ${size ?? ''} is sold out in this leather.` : few ? `${few[0]!.toUpperCase()}${few.slice(1)}${size ? ` in ${size}` : ''}.` : size && mine === size && my?.cm ? `Your size, for a foot of ${cmText(my.cm)}.` : !size && mine && !stocked(leather, mine) ? `Your size, ${mine}, is sold out in this leather.` : text(a.fit) ? `Fit: ${text(a.fit)!.toLowerCase()}.` : '';
  const same = new Set(p.collections.filter((c) => c.slug !== 'all').map((c) => c.slug)), near = (x: Product) => Number(x.collections.some((c) => same.has(c.slug)));
  const related = products.filter((x) => x.id !== p.id && !soldOut(x)).sort((x, y) => near(y) - near(x)).slice(0, 4).map((x) => pairsOf(x)[0]!);
  return <>
    <article className="shoe">
      <div className={`stage${isCut(p) ? '' : ' photo'}`}>{stage ? <img key={stage.url} {...pictureProps(stage, { sizes: '(max-width: 899px) 100vw, 60vw', eager: true })} style={vars({ '--r': (stage.width ?? 1) / (stage.height ?? 1) })} /> : null}</div>
      <div className="edge">
        <div className="name"><h1 className={p.title.length > 18 ? 'long' : undefined}>{p.title}</h1><Price price={choice.price} compareAt={choice.compareAt} />{p.subtitle || p.description ? <p>{p.subtitle ? `${p.subtitle}. ` : ''}{p.description}</p> : null}</div>
        {p.options.map((o) => { const isSize = o.name === 'Size'; return <fieldset key={o.name} ref={isSize ? sizesRef : null} className={isSize ? 'sizes' : o.name === 'Leather' ? 'leathers' : 'others'}>
          <legend>{o.name}{!isSize && choice.selection[o.name] ? <span>: {choice.selection[o.name]!.toLowerCase()}</span> : null}</legend>
          <div className="opts">{o.values.map((value, i) => { const state = choice.state(o.name, value), id = `${o.name}${i}`.replace(/\W/g, ''), vt: Variant | undefined = isSize ? variantOf(p, leather, value) : undefined, note = state === 'sold_out' ? 'sold out' : isSize ? fewLeft(vt) : null, shot = o.name === 'Leather' ? shotOf(p, value) : undefined, swatch = optionMeta<{ swatch: string }>(p, o.name, value).swatch;
            return <label key={value} className={`${state}${shot ? ' pic' : ''}`}><input type="radio" name={o.name} value={value} aria-label={value} aria-describedby={note ? id : undefined} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => pick(o.name, value)} />
              <span className="opt">{shot ? <span className={`mini${isCut(p) ? '' : ' photo'}`}><img {...pictureProps({ ...shot, alt: '' }, { sizes: '130px' })} loading="eager" /></span> : swatch ? <i style={{ background: swatch }} /> : null}<span>{value}</span>{note ? <small id={id}>{note}</small> : null}</span></label>; })}</div>
          {isSize ? <p className={`say-size${ask && needs ? ' wrong' : ''}`} role="status">{line}</p> : null}
        </fieldset>; })}
        <div className="buy"><div ref={button}><button type="button" className="go wide" disabled={!buyable} onClick={add}>{words}</button></div>
          {!hasSize && few ? <p className="fine">{few}</p> : null}{hasSize ? <p><a className="quiet" href="#fit">Which size do I need?</a></p> : null}
          {promises.delivery ? <p className="fine"><Link href="/delivery">{promises.delivery}</Link></p> : null}{back ? <p className="fine"><Link href="/returns">{back}</Link></p> : null}</div>
      </div>
    </article>
    {views.length ? <section className={`views${!hasSize && views.length === 2 ? ' flat' : ''}`} aria-label={`More pictures of ${p.title}`}>{views.map((m) => { const [head = '', rest] = m.alt.split(': '), note = text(a[NOTES[head] ?? '']); return <figure key={m.url}><img {...pictureProps(m, { sizes: '(max-width: 699px) 100vw, 40vw' })} />{rest ? <figcaption><b>{head}</b>{note ? <span>{head === 'The pair' ? `Heel: ${note}` : note}</span> : null}</figcaption> : null}</figure>; })}</section> : null}
    {hasSize ? <section className="fit sheet" id="fit"><div><h2>{text(a.fit) ?? 'Which size to take'}</h2>{text(a.fitText) ? <p className="big">{text(a.fitText)}</p> : null}<Finder p={p} onSize={(s) => { pick('Size', s); sizesRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }} /></div>
      {rows.length ? <table><caption className="sr">Sizes by the length of a foot</caption><thead><tr><th scope="col">EU</th><th scope="col">UK, about</th><th scope="col">Foot up to</th></tr></thead><tbody>{rows.map((r) => <tr key={r.size} className={r.size === size ? 'on' : ''}><th scope="row">{r.size}</th><td>{r.uk}</td><td>{cmText(r.foot)}</td></tr>)}</tbody></table> : null}</section> : null}
    <section className="made sheet"><div><h2>{hasSize ? 'What it is made of' : 'What you get'}</h2><Facts list={[['Upper', a.upper], ['Lining', a.lining], ['Sole', a.sole], ['Heel', a.heel], ['Weight', a.weight], ['Inside', a.inside], ['How to use it', a.use]]} /></div>
      {resole ? <div><h2>{resole === 'Not possible' ? 'This sole cannot be changed' : resole === 'Front and heel only' ? 'New rubber when you need it' : 'New soles when you need them'}</h2>{text(a.resoleText) ? <p className="big">{text(a.resoleText)}</p> : null}{resole !== 'Not possible' ? <><ResolePrices only={resole === 'Front and heel only' ? 'half' : 'full'} /><p><Link className="quiet" href="/resoling">How resoling works</Link></p></> : null}</div> : null}</section>
    {hasSize ? <CareTips /> : null}
    {related.length ? <section className="more"><h2 className="on-paper">On the same shelf</h2><Shelf pairs={related} className="four" /></section> : null}
    <div className={`bar${passed && buyable ? ' on' : ''}`} inert={!passed || !buyable}><p><b>{p.title}</b><span>{size ? `Size ${size}, ` : ''}<Price price={choice.price} /></span></p><button type="button" className="go" onClick={add}>{needs ? 'Choose a size' : 'Add'}</button></div>
  </>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <Page title={waiting ? 'One moment' : 'This place on the shelf is empty'}><div className="read">{waiting ? <p>Looking for it.</p> : <><p>The page is gone, or it never was here.</p><p><Link className="go" href="/collections/all">See every shoe</Link></p></>}</div></Page>;
}
