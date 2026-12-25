import type { SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';
import { SIZE_OF } from './sizes.ts';

const pic = (name: string, alt: string) => { const [width, height] = SIZE_OF[name]!; return { url: `/pictures/${name}-${width}.webp`, alt, width, height }; };
const EU = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
const LEATHER = { chestnut: ['Chestnut', '#7b3a22'], black: ['Black', '#1d1d21'], oxblood: ['Ox-blood', '#5c1a22'], stone: ['Stone', '#b9a797'] } as const;
type Leather = keyof typeof LEATHER;
/** What each picture after the first shows. The words are the caption under it. */
const VIEW = { pair: 'The pair', worn: 'Worn', top: 'From above', sole: 'The sole', near: 'Close up' } as const;

interface Shoe {
  slug: string; title: string; kind: string; line: string; price: number; was?: number; gram: number;
  /** For each leather: sizes that are sold out, sizes with two pairs left, and pictures besides side, pair and worn. */
  leathers: Partial<Record<Leather, { gone: number[]; few: number[]; more?: ('top' | 'sole' | 'near')[] }>>;
  fit: string; fitText: string; wear: string; space?: number; upper: string; lining: string; sole: string; heel: string;
  resole: 'New sole and heel' | 'Front and heel only' | 'Not possible';
}
const RESOLE = {
  'New sole and heel': 'The sole is stitched to the shoe, so it comes off and a new one goes on.',
  'Front and heel only': 'We can put new rubber under the front and the heel. The footbed stays the one that knows your foot.',
  'Not possible': 'This sole is moulded in one piece and cannot be changed. Wear the pair every second day and it lasts longer.',
};
const CALF = 'Undyed calf leather';
const shoe = (s: Shoe): SeedProduct => {
  const all = Object.entries(s.leathers) as [Leather, NonNullable<Shoe['leathers'][Leather]>][];
  return {
    slug: s.slug, title: s.title, subtitle: s.kind, description: s.line, productType: 'shoe',
    attributes: { cutout: true, fit: s.fit, fitText: s.fitText, wear: s.wear, space: s.space ?? 0, upper: s.upper, lining: s.lining, sole: s.sole, heel: s.heel, weight: `${s.gram} g a shoe in size 42`, resole: s.resole, resoleText: RESOLE[s.resole] },
    options: [{ name: 'Leather', values: all.map(([l]) => LEATHER[l][0]), valueMeta: { values: all.map(([l]) => ({ value: LEATHER[l][0], swatch: LEATHER[l][1] })) } }, { name: 'Size', values: EU.map(String) }],
    variants: all.flatMap(([l, o]) => EU.map((size) => ({ options: [LEATHER[l][0], String(size)], price: s.price * 100, ...(s.was ? { compareAt: s.was * 100 } : {}), stock: o.gone.includes(size) ? 0 : o.few.includes(size) ? 2 : 14, sku: `${s.slug.slice(0, 3)}-${l.slice(0, 2)}-${size}`.toUpperCase(), weightGrams: s.gram * 2 + 320 }))),
    media: all.flatMap(([l, o]) => {
      const colour = LEATHER[l][0].toLowerCase(), option = { name: 'Leather', value: LEATHER[l][0] as string };
      return [{ ...pic(`${s.slug}-${l}-side`, `${s.title} in ${colour}, from the side`), option }, ...(['pair', 'worn', ...(o.more ?? [])] as (keyof typeof VIEW)[]).map((v) => ({ ...pic(`${s.slug}-${l}-${v}`, `${VIEW[v]}: ${s.title} in ${colour}`), option }))];
    }),
  };
};

export default {
  settings: {
    storeName: 'Dunnock', contactEmail: 'hello@dunnock.example', currency: 'EUR', locale: 'en-IE', timeZone: 'Europe/Brussels', originCountry: 'BE',
    pickupEnabled: true, pickupName: 'The shop', pickupAddress: 'Voorbeeldstraat 8, 2000 Antwerp', pickupInstructions: 'Tuesday to Saturday, 10 to 18.', acceptingOrders: 'open', lowStockThreshold: 3, showStockQuantity: true,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [
    { name: 'Belgium, Netherlands, Luxembourg, France and Germany', areas: ['BE', 'NL', 'LU', 'FR', 'DE'].map((country) => ({ country })), rates: [{ name: 'Standard', kind: 'flat', amount: 800, freeOver: 15000, estimateMinDays: 2, estimateMaxDays: 4 }] },
    { name: 'Ireland', areas: [{ country: 'IE' }], rates: [{ name: 'Standard', kind: 'flat', amount: 800, freeOver: 15000, estimateMinDays: 3, estimateMaxDays: 6 }] },
  ],
  taxRates: [['BE', 210000], ['NL', 210000], ['LU', 170000], ['FR', 200000], ['DE', 190000], ['IE', 230000]].map(([country, ratePpm]) => ({ country: country as string, ratePpm: ratePpm as number, label: 'VAT', appliesToShipping: true })),
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    shoe({ slug: 'wren', title: 'Wren', kind: 'Derby shoe', price: 195, gram: 510, line: 'The one to start with. Three pairs of eyelets and a soft crepe sole.',
      leathers: { chestnut: { gone: [36, 45], few: [42], more: ['top', 'sole', 'near'] }, black: { gone: [46], few: [38, 39] }, oxblood: { gone: [36, 37, 46], few: [43] } },
      upper: 'Smooth cowhide, 1.8 mm, dyed through', lining: CALF, sole: 'Natural crepe rubber, stitched on', heel: '2.5 cm', resole: 'New sole and heel',
      fit: 'True to size', fitText: 'Take the size for your foot length. The laces open wide, so a high instep fits too.', wear: 'Stiff for the first three or four days, then it bends where you do.' }),
    shoe({ slug: 'rook', title: 'Rook', kind: 'Chelsea boot', price: 235, gram: 590, line: 'Pull it on and go out. Elastic at both sides, a loop at the heel.',
      leathers: { black: { gone: [36], few: [41, 44], more: ['sole'] }, chestnut: { gone: [37, 46], few: [40] } },
      upper: 'Smooth cowhide, 2 mm, dyed through', lining: CALF, sole: 'Rubber with a shallow tread, stitched on', heel: '3 cm', resole: 'New sole and heel',
      fit: 'Snug over the foot', fitText: 'Take your size. If your instep is high, take one size up. A little lift at the heel is normal in the first week.', wear: 'The elastic stays firm. The leather over the foot gives after about a week.' }),
    shoe({ slug: 'jay', title: 'Jay', kind: 'Loafer', price: 205, gram: 430, line: 'One plain strap, a round toe and a leather sole.',
      leathers: { oxblood: { gone: [36, 46], few: [41, 42], more: ['top', 'sole'] }, black: { gone: [], few: [39] } },
      upper: 'Polished cowhide, 1.6 mm', lining: CALF, sole: 'Leather, stitched on, with a rubber heel piece', heel: '2.5 cm', resole: 'New sole and heel',
      fit: 'Close at first', space: -0.3, fitText: 'It should hold your foot firmly when it is new, because there are no laces to tighten. Between two sizes, take the smaller one.', wear: 'Give it a week of short walks. Leather soles are slippery until the first scratches.' }),
    shoe({ slug: 'heron', title: 'Heron', kind: 'Lace-up boot', price: 265, gram: 720, line: 'For rain and long walks. Padded collar and a deep-cut sole.',
      leathers: { chestnut: { gone: [36, 37], few: [44], more: ['sole', 'near'] }, black: { gone: [46], few: [40, 41] } },
      upper: 'Oiled cowhide, 2.2 mm', lining: CALF, sole: 'Rubber with deep bars, stitched on', heel: '3.5 cm', resole: 'New sole and heel',
      fit: 'Room for a thick sock', fitText: 'Take your size for winter socks. With thin socks and a narrow foot, take one size down.', wear: 'Needs about two weeks. Lace the top loosely at first.' }),
    shoe({ slug: 'finch', title: 'Finch', kind: 'Bar shoe', price: 185, gram: 420, line: 'A round toe, one strap and a buckle that really opens.',
      leathers: { oxblood: { gone: [45, 46], few: [38], more: ['top'] }, black: { gone: [36], few: [37, 40] } },
      upper: 'Smooth cowhide, 1.6 mm', lining: CALF, sole: 'Rubber, stitched on, on a low block heel', heel: '3 cm', resole: 'New sole and heel',
      fit: 'True to size', fitText: 'Take the size for your foot length. The strap has several holes, so it fits with and without socks.', wear: 'Two or three days.' }),
    shoe({ slug: 'swift', title: 'Swift', kind: 'Trainer', price: 165, gram: 460, line: 'A plain leather trainer. Nothing written on it, inside or out.',
      leathers: { stone: { gone: [39], few: [42, 43], more: ['sole'] }, black: { gone: [36, 37], few: [45] } },
      upper: 'Smooth cowhide, 1.5 mm', lining: CALF, sole: 'Gum rubber cup, stitched round the edge', heel: '3 cm, flat', resole: 'Not possible',
      fit: 'True to size', fitText: 'Take the size for your foot length. The insole lifts out if you wear your own.', wear: 'Comfortable from the first day.' }),
    shoe({ slug: 'crake', title: 'Crake', kind: 'Chukka boot', price: 215, gram: 440, line: 'Soft nubuck on a light, white wedge sole.',
      leathers: { stone: { gone: [37, 44], few: [41], more: ['sole'] }, oxblood: { gone: [36, 45], few: [42, 43] } },
      upper: 'Nubuck cowhide, 1.8 mm', lining: CALF, sole: 'Light foam rubber wedge, stitched on', heel: '3 cm, flat', resole: 'New sole and heel',
      fit: 'A little wide', fitText: 'Take your size. With a narrow foot, take one size down.', wear: 'Comfortable from the first day. Pale nubuck shows water marks until it is dry again.' }),
    shoe({ slug: 'linnet', title: 'Linnet', kind: 'Sandal', price: 95, was: 125, gram: 310, line: 'Two wide straps that cross, and a buckle at the heel. At the end-of-summer price.',
      leathers: { chestnut: { gone: [36, 38, 41, 46], few: [40] }, black: { gone: [37, 42, 43], few: [39] } },
      upper: 'Smooth cowhide, 2 mm', lining: 'Leather footbed that takes the shape of your foot', sole: 'Rubber, glued and stitched', heel: '1.5 cm', resole: 'Front and heel only',
      fit: 'True to size', fitText: 'Your heel and toes should stop about half a centimetre before the edge.', wear: 'The footbed darkens and gets your print in the first weeks.' }),
    shoe({ slug: 'plover', title: 'Plover', kind: 'Moccasin', price: 155, gram: 290, line: 'Soft, grained and light, with a raised seam round the toe.',
      leathers: { stone: { gone: [36, 45, 46], few: [], more: ['top', 'near'] }, chestnut: { gone: [37], few: [43, 44] } },
      upper: 'Grained cowhide, 1.4 mm', lining: 'None at the front, suede at the heel', sole: 'Thin rubber, moulded', heel: '1 cm', resole: 'Not possible',
      fit: 'Gives a lot', space: -0.4, fitText: 'The leather stretches by about half a size. Between two sizes, take the smaller one.', wear: 'Soft from the first day.' }),
    shoe({ slug: 'dipper', title: 'Dipper', kind: 'Mule', price: 145, gram: 380, line: 'For the house, the garden and the shop on the corner.',
      leathers: { stone: { gone: [46], few: [37], more: ['top'] }, black: { gone: [40], few: [43] } },
      upper: 'Grained cowhide, 1.8 mm', lining: CALF, sole: 'Brown crepe rubber, stitched on', heel: '2 cm, flat', resole: 'New sole and heel',
      fit: 'Loose at the heel', fitText: 'Take your size. Your heel should reach the back edge and not hang over it.', wear: 'Comfortable from the first day.' }),
    shoe({ slug: 'merlin', title: 'Merlin', kind: 'Tall boot', price: 345, gram: 940, line: 'Up to just under the knee, with two tabs to pull it on.',
      leathers: { black: { gone: [36, 46], few: [39] }, chestnut: { gone: [44, 45, 46], few: [38, 41] } },
      upper: 'Smooth cowhide, 2 mm', lining: CALF, sole: 'Rubber with a shallow tread, stitched on', heel: '3 cm', resole: 'New sole and heel',
      fit: 'True to size', fitText: 'Take the size for your foot length. In size 40 the shaft is 38 cm round and 36 cm high.', wear: 'The shaft softens and drops into folds after about two weeks.' }),
    { slug: 'care-set', title: 'Care set', subtitle: 'Brush, wax and cloth', description: 'Enough for about a year of Sunday evenings.', productType: 'care',
      attributes: { cutout: true, inside: 'A horsehair brush, 75 ml of colourless wax in a tin, and a cotton cloth', use: 'Brush the dust off. Rub in a little wax with the cloth, wait ten minutes, then brush until it shines. For smooth leather, not for the nubuck of Crake.' },
      variants: [{ price: 2800, stock: 60, sku: 'CARE-SET', weightGrams: 380 }],
      media: [pic('care-set-side', 'A folded yellow cloth, an open tin of wax and a wooden brush'), pic('care-set', 'The care set on blue paper'), pic('resole', 'Two hands working on a shoe beside a cloth')] },
  ],
  collections: [
    { slug: 'all', position: 1, title: 'Everything', description: 'Eleven models, in sizes 36 to 46.', products: ['wren', 'rook', 'jay', 'heron', 'finch', 'swift', 'crake', 'linnet', 'plover', 'dipper', 'merlin', 'care-set'] },
    { slug: 'shoes', position: 2, title: 'Shoes', description: 'Low, with laces or a strap.', products: ['wren', 'finch', 'swift'] },
    { slug: 'boots', position: 3, title: 'Boots', description: 'From the ankle to the knee.', products: ['rook', 'heron', 'crake', 'merlin'] },
    { slug: 'slip-ons', position: 4, title: 'Slip-ons', description: 'Step in and go.', products: ['jay', 'plover', 'dipper'] },
    { slug: 'sandals', position: 5, title: 'Sandals', description: 'One model, and it does what a sandal should.', products: ['linnet'] },
    { slug: 'care', position: 6, title: 'Care', description: 'So that they last.', products: ['care-set'] },
  ],
  demoOrders: { count: 38, country: 'BE', cities: ['Antwerp', 'Ghent', 'Brussels', 'Leuven'], postcodes: ['2000', '9000', '1000', '3000'] },
} satisfies StoreSeed;
