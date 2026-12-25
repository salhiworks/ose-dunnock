import { boolean, color, defineStorefront, group, image, link, list, number, productRef, richText, select, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const product = productRef({ label: 'Product', required: true });
const leather = text({ label: 'Leather', max: 40, help: 'Exactly as in the product. The picture, the words and the link then belong to this leather. Leave it empty for the first one.' });
const pairs = (label: string, max = 12) => list(group({ product, leather }), { label, min: 1, max, help: 'Six fill one shelf on a computer.' });
const across = (label: string) => number({ label, min: 0, max: 100, unit: '%' });
const tags = (label: string) => list(group({ product, leather, x: across('From the left'), y: across('From the top') }), { label, min: 0, max: 6, help: 'Each shows a name and a price and opens the product. Give the place in the picture in percent.' });

export default defineStorefront({
  id: 'dunnock', name: 'Dunnock', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: {
      links: list(link({ label: 'Link', allow: ['internal'], labelMax: 14 }), { label: 'Links', min: 1, max: 6, help: 'All of them stay visible on a phone, so keep the words short.' }),
    } },
    opening: { kind: 'section', label: 'First shelf', fields: {
      title: text({ label: 'Title', max: 90, required: true }), pairs: pairs('Shoes on the first shelf'),
    } },
    second: { kind: 'section', label: 'Second shelf', fields: { title: text({ label: 'Title', max: 60 }), pairs: pairs('Shoes on the second shelf') } },
    foot: { kind: 'section', label: 'Find a size', fields: {
      title: text({ label: 'Title', max: 70, required: true }), body: text({ label: 'Text', max: 240, multiline: true }),
      picture: image({ label: 'Picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
    } },
    third: { kind: 'section', label: 'Third shelf', fields: { title: text({ label: 'Title', max: 60 }), pairs: pairs('Shoes on the third shelf') } },
    people: { kind: 'section', label: 'Shoes being worn', fields: {
      wide: image({ label: 'Wide picture', aspect: '16:9', minWidth: 2000, alt: 'required' }), wideTags: tags('Tags in the wide picture'),
      tall: image({ label: 'Picture for phones', aspect: '4:5', minWidth: 1200, alt: 'required' }), tallTags: tags('Tags in the picture for phones'),
    } },
    soles: { kind: 'section', label: 'Shoes turned over', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: text({ label: 'Text', max: 200, multiline: true }),
      list: list(group({ name: text({ label: 'Kind of sole', max: 40, required: true }), body: text({ label: 'What it is good for', max: 120 }), product, leather, picture: image({ label: 'Picture of the sole, without a background', aspect: '1:1', minWidth: 800, alt: 'required', required: true }) }), { label: 'Soles', min: 0, max: 6 }),
    } },
    resoling: { kind: 'section', label: 'Resoling', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: text({ label: 'Text', max: 400, multiline: true }),
      price: text({ label: 'Price of new soles and heels', max: 20, required: true, help: 'Shown on the first page, on every product and on the resoling page.' }), time: text({ label: 'How long that takes', max: 40, required: true }),
      halfPrice: text({ label: 'Price of new rubber at the front and heel', max: 20, required: true }), halfTime: text({ label: 'How long that takes', max: 40, required: true }),
      picture: image({ label: 'Picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
      steps: richText({ label: 'How it works, on its own page', max: 2000, marks: ['bold', 'italic', 'link'] }),
    } },
    care: { kind: 'section', label: 'Looking after them', fields: {
      tips: list(group({ title: text({ label: 'When', max: 40, required: true }), body: text({ label: 'What to do', max: 200, required: true, multiline: true }) }), { label: 'Tips', min: 1, max: 4 }),
    } },
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 70 }), returns: text({ label: 'Returns, in one line', max: 70 }), returnsOther: text({ label: 'Returns, for things without sizes', max: 70 }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1200, alt: 'required' }),
    } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 120 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'opening', 'second', 'foot', 'third', 'people', 'soles', 'resoling', 'care', 'footer'] },
    about: { path: '/about', sections: ['about'] }, resoling: { path: '/resoling', sections: ['resoling', 'care'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    shoe: {
      label: 'Shoe',
      attributes: {
        cutout: boolean({ label: 'The side pictures have no background', help: 'The first picture of each leather then stands on the blue paper. Switch it off for ordinary photographs.' }),
        fit: text({ label: 'Fit, in a few words', max: 40, help: 'For example: True to size.' }), fitText: text({ label: 'Which size to take', max: 240, multiline: true }), wear: text({ label: 'Wearing them in', max: 160 }),
        space: number({ label: 'Leather that gives', min: -1, max: 0, unit: 'cm', help: 'How much longer than the size a foot may be, as a minus number. The size finder uses it: 0 for most shoes, -0.4 for very soft ones.' }),
        upper: text({ label: 'Upper', max: 90 }), lining: text({ label: 'Lining', max: 90 }), sole: text({ label: 'Sole', max: 90 }), heel: text({ label: 'Heel', max: 40 }), weight: text({ label: 'Weight', max: 50 }),
        resole: select(['New sole and heel', 'Front and heel only', 'Not possible'], { label: 'Resoling', filterable: true }), resoleText: text({ label: 'About resoling this shoe', max: 240, multiline: true }),
      },
      options: { Leather: { required: true, meta: { swatch: color({ label: 'Colour of the leather' }) } }, Size: { required: true } },
      gallery: { by: 'Leather', aspect: '4:5', minWidth: 800 },
    },
    care: {
      label: 'Shoe care',
      attributes: { cutout: boolean({ label: 'The first picture has no background' }), inside: text({ label: 'What is in it', max: 160 }), use: text({ label: 'How to use it', max: 240, multiline: true }) },
      gallery: { by: null, aspect: '4:3', minWidth: 800 },
    },
  },
  buyingAids: {
    sizes: {
      label: 'Size table', appliesTo: ['shoe'], reads: ['options.Size', 'attributes.space'],
      data: { rows: list(group({
        size: text({ label: 'Size', max: 8, required: true, help: 'Exactly as in the product option Size.' }), foot: number({ label: 'Longest foot', min: 10, max: 40, unit: 'cm', required: true }), uk: text({ label: 'UK, about', max: 8 }),
      }), { label: 'Sizes, small to large', min: 1, max: 30 }) },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#6d1a26', '#1f3f6d', '#1d4a3c', '#6a3314', '#15222d'], on: ['#ffffff', '#bcd6e1'], text: ['#ffffff'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Narrow', 'Normal'] },
    corners: { kind: 'choice', options: ['Straight', 'Soft'] },
  },
});
