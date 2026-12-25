import { Link, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import { Finder, Page, Price, RichText, Shelf, Standing, hrefOf, usePairs, vars, type Rich } from './parts.tsx';

type Ref = { product: string; leather?: string };
type Tag = Ref & { x?: number; y?: number };
interface Resoling { title: string; body?: string; price: string; time: string; halfPrice: string; halfTime: string; picture?: Picture; steps?: Rich }

/** A further shelf. Without a title it simply follows the one above. */
function More({ id }: { id: 'second' | 'third' }) {
  const { title, pairs } = useSection<{ title?: string; pairs?: Ref[] }>(id), list = usePairs(pairs);
  return list.length ? <section className="more" aria-label={title || 'More shoes'} {...sectionProps(id)}>{title ? <h2 className="on-paper">{title}</h2> : null}<Shelf pairs={list} /></section> : null;
}
/** A name and a price beside a shoe in a photograph. */
function Tags({ list, className }: { list: Tag[] | undefined; className: string }) {
  const { product } = useStore(), pairs = usePairs(list), known = (list ?? []).filter((t) => product(t.product));
  return <ul className={`tags ${className}`}>{pairs.map((pair, i) => <li key={i} style={vars({ '--x': `${known[i]?.x ?? 10}%`, '--y': `${known[i]?.y ?? 80}%` })}><Link href={hrefOf(pair)}><b>{pair.p.title}</b><Price price={pair.p.priceRange.min} />{pair.leather ? <span className="sr"> in {pair.leather.toLowerCase()}</span> : null}</Link></li>)}</ul>;
}
export function useResoling() {
  const s = useSection<Resoling>('resoling'), { products } = useStore(), shoes = products.filter((p) => p.productType === 'shoe');
  return { ...s, can: shoes.filter((p) => p.attributes.resole === 'New sole and heel').length, of: shoes.length };
}
/** What resoling costs. The same few words on the first page, on every shoe and on its own page. */
export function ResolePrices({ only }: { only?: 'full' | 'half' }) {
  const s = useResoling();
  return <dl className="rates">{only !== 'half' ? <div><dt>New soles and heels</dt><dd><b>{s.price}</b> {s.time}</dd></div> : null}{only !== 'full' ? <div><dt>New rubber, front and heel</dt><dd><b>{s.halfPrice}</b> {s.halfTime}</dd></div> : null}</dl>;
}
export function CareTips() {
  const { tips } = useSection<{ tips?: { title: string; body: string }[] }>('care');
  return tips?.length ? <section className="tips" aria-label="Looking after them" {...sectionProps('care')}>{tips.map((t, i) => <div key={i}><h3>{t.title}</h3><p>{t.body}</p></div>)}</section> : null;
}

export function Home() {
  const { info, product } = useStore(), opening = useSection<{ title: string; pairs?: Ref[] }>('opening'), first = usePairs(opening.pairs), foot = useSection<{ title: string; body?: string; picture?: Picture }>('foot');
  const people = useSection<{ wide?: Picture; wideTags?: Tag[]; tall?: Picture; tallTags?: Tag[] }>('people'), soles = useSection<{ title: string; body?: string; list?: (Ref & { name: string; body?: string; picture: Picture })[] }>('soles'), under = (soles.list ?? []).filter((s) => product(s.product)), pairs = usePairs(under), mend = useResoling();
  useHead({ title: `${info.storeName}: ${opening.title}`, description: opening.title, image: people.wide?.url ?? null });
  return <>
    <section className="opening" {...sectionProps('opening')}><h1>{opening.title}</h1>{first.length ? <Shelf pairs={first} eager /> : <div className="sheet empty"><p>The shelf is empty at the moment.</p></div>}</section>
    <More id="second" />
    <section className="footsize sheet" {...sectionProps('foot')}><div><h2>{foot.title}</h2>{foot.body ? <p className="big">{foot.body}</p> : null}<Finder /></div>{foot.picture ? <img {...pictureProps(foot.picture, { sizes: '(max-width: 899px) 100vw, 52vw' })} /> : null}</section>
    <More id="third" />
    {people.wide ? <section className="people" aria-label="Shoes being worn" {...sectionProps('people')}><div className="p-wide"><img {...pictureProps(people.wide, { sizes: '100vw' })} /><Tags list={people.wideTags} className="t-wide" /></div>
      <div className="p-tall"><img {...pictureProps(people.tall ?? people.wide, { sizes: '100vw' })} /><Tags list={people.tall ? people.tallTags : people.wideTags} className="t-tall" /></div></section> : null}
    {pairs.length ? <section className="over" {...sectionProps('soles')}><div className="on-paper"><h2>{soles.title}</h2>{soles.body ? <p className="big">{soles.body}</p> : null}</div>
      <ul className="shelf">{pairs.map((x, i) => <Standing key={i} pair={x} picture={under[i]!.picture}><b className="n">{under[i]!.name}</b><span className="k">{under[i]!.body}</span><span className="see">See {x.p.title}</span></Standing>)}</ul></section> : null}
    <section className="mend sheet" {...sectionProps('resoling')}><div><h2>{mend.title}</h2>{mend.body ? <p className="big">{mend.body}</p> : null}<ResolePrices />{mend.of ? <p className="fine">New soles are possible on {mend.can} of our {mend.of} models. <Link href="/resoling">How resoling works</Link></p> : null}</div>{mend.picture ? <img {...pictureProps(mend.picture, { sizes: '(max-width: 899px) 100vw, 52vw' })} /> : null}</section>
    <CareTips />
  </>;
}
export function About() {
  const { info } = useStore(), s = useSection<{ title: string; body?: Rich; picture?: Picture }>('about');
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title });
  return <Page title={s.title} id="about" className="two"><div className="read"><RichText value={s.body ?? []} /><p><Link className="go" href="/collections/all">See every shoe</Link></p></div>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 899px) 100vw, 45vw', eager: true })} /> : null}</Page>;
}
export function ResolingPage() {
  const { info, products } = useStore(), s = useResoling(), can = products.filter((p) => p.attributes.resole === 'New sole and heel').flatMap((p) => { const leather = p.options.find((o) => o.name === 'Leather')?.values[0] ?? null; return [{ p, leather }]; });
  useHead({ title: `Resoling | ${info.storeName}`, description: s.body ?? s.title });
  return <><Page title={s.title} id="resoling" className="two"><div className="read">{s.body ? <p className="big">{s.body}</p> : null}<ResolePrices /><RichText value={s.steps ?? []} />{info.contactEmail ? <p><a className="go" href={`mailto:${info.contactEmail}?subject=New%20soles`}>Write to us about new soles</a></p> : null}</div>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 899px) 100vw, 45vw', eager: true })} /> : null}</Page>
    {can.length ? <section className="more"><h2 className="on-paper">These can have new soles</h2><Shelf pairs={can} className="four" /></section> : null}<CareTips /></>;
}
