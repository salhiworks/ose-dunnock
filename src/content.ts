import type { Picture } from '@profitstudio/online-store-engine/react';
import { SIZE_OF } from './sizes.ts';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, alt: string, more: Partial<Picture> = {}): Picture => { const [width, height] = SIZE_OF[name]!; return { url: `/pictures/${name}-${width}.webp`, alt, width, height, ...more }; };
const pair = (product: string, leather = '') => ({ product, leather });
const tag = (product: string, leather: string, x: number, y: number) => ({ product, leather, x, y });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';

export default {
  sections: {
    header: { links: [{ href: '/collections/shoes', label: 'Shoes' }, { href: '/collections/boots', label: 'Boots' }, { href: '/collections/slip-ons', label: 'Slip-ons' }, { href: '/collections/sandals', label: 'Sandals' }, { href: '/collections/care', label: 'Care' }] },
    opening: { title: 'Leather shoes for every day. New soles when you need them.', pairs: [pair('wren', 'Chestnut'), pair('rook', 'Black'), pair('jay', 'Ox-blood'), pair('heron', 'Chestnut'), pair('finch', 'Ox-blood'), pair('swift', 'Stone')] },
    second: { title: '', pairs: [pair('crake', 'Stone'), pair('linnet', 'Chestnut'), pair('plover', 'Stone'), pair('rook', 'Chestnut'), pair('dipper', 'Stone'), pair('wren', 'Black')] },
    foot: { title: 'Your size, from the length of your foot', body: 'Stand on a sheet of paper. Mark the back of your heel and your longest toe, then measure between the two lines.', picture: pic('measure', 'A bare foot on a sheet of white paper, with a pencil line at the big toe and one at the heel') },
    third: { title: '', pairs: [pair('merlin', 'Black'), pair('swift', 'Black'), pair('merlin', 'Chestnut'), pair('heron', 'Black'), pair('crake', 'Ox-blood'), pair('care-set')] },
    people: {
      wide: pic('legs-wide', 'Four people from the knee down, in Finch, Wren, Rook and Swift'), wideTags: [tag('finch', 'Ox-blood', 10.5, 82), tag('wren', 'Chestnut', 34, 82), tag('rook', 'Black', 57.5, 82), tag('swift', 'Stone', 80.5, 86)],
      tall: pic('legs-tall', 'Two people walking, from the knee down, in Wren and Finch'), tallTags: [tag('wren', 'Chestnut', 5, 86), tag('finch', 'Ox-blood', 55, 84)],
    },
    soles: {
      title: 'Turn them over', body: 'What is under your foot decides how a shoe walks, and whether it can be made new.',
      list: [
        { name: 'Crepe rubber', body: 'Soft and springy. Also under Dipper.', product: 'wren', leather: 'Chestnut', picture: pic('wren-chestnut-sole-up', 'The honey-coloured crepe sole of Wren') },
        { name: 'Leather', body: 'Thin and light. Best on dry days.', product: 'jay', leather: 'Ox-blood', picture: pic('jay-oxblood-sole-up', 'The brown leather sole of Jay') },
        { name: 'Rubber, deep bars', body: 'Holds on mud and wet leaves.', product: 'heron', leather: 'Chestnut', picture: pic('heron-chestnut-sole-up', 'The dark sole of Heron with deep bars') },
        { name: 'Rubber, shallow tread', body: 'For streets in any weather. Also under Merlin.', product: 'rook', leather: 'Black', picture: pic('rook-black-sole-up', 'The black rubber sole of Rook') },
        { name: 'White wedge', body: 'Foam rubber, the lightest of the six.', product: 'crake', leather: 'Stone', picture: pic('crake-stone-sole-up', 'The white wedge sole of Crake') },
        { name: 'Gum cup', body: 'One moulded piece. It cannot be changed.', product: 'swift', leather: 'Stone', picture: pic('swift-stone-sole-up', 'The gum rubber sole of Swift') },
      ],
    },
    resoling: {
      title: 'A worn sole is not the end', body: 'When the sole is stitched on, it comes off and a new one goes on. Most pairs can have it done two or three times.',
      price: '€70', time: 'about three weeks', halfPrice: '€35', halfTime: 'about two weeks',
      picture: pic('resole', 'Two hands press a new crepe sole onto a chestnut Wren; the old sole lies beside it'),
      steps: p('Turn the shoe over. If the sole is thin but the leather above it is still whole, it is the right moment. Do not wait for a hole.', 'Write to us with the name of the model and your size. You get an address label, and we send the pair back with new soles, new heels and a coat of wax.', SAMPLE),
    },
    care: { tips: [
      { title: 'After every wear', body: 'Brush off the dust and put crumpled paper or a shoe tree inside. Give the pair a day of rest.' },
      { title: 'When they are wet', body: 'Let them dry in the room, never on a heater. Fill them with paper.' },
      { title: 'Once a month', body: 'Rub in a little colourless wax with the cloth, wait ten minutes, then brush.' },
    ] },
    promises: { delivery: '2 to 4 working days. €8, free from €150', returns: 'Try them on indoors, 30 days to send them back', returnsOther: '30 days to send it back' },
    about: {
      title: 'A small brown bird', picture: pic('heron-chestnut-worn', 'Heron in chestnut, worn with olive trousers and thick socks'),
      body: p('A dunnock is a small brown bird that most people walk past. We like things that do their work and do not ask to be looked at. All our models have the name of a bird.', 'There are eleven of them, in two or three leathers each, and in sizes 36 to 46 for everyone. When a sole is worn, we would rather put a new one on than sell you another pair.', 'Dunnock is a demo shop. The brand is made up, nothing is sold or sent, and the pictures were generated with AI.'),
    },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'We pack on weekdays. An order takes two to four working days to Belgium, the Netherlands, Luxembourg, France and Germany, and three to six to Ireland.', 'Delivery costs €8 and is free from €150. You see the exact price before you order.', 'You can also collect your order from the shop. We write when it is ready.') },
    returns: { title: 'Sending them back', body: p(SAMPLE, 'You have 30 days. Try the shoes on indoors, on a carpet or a clean floor. If they do not fit, send them back in their box and we return the full price.', 'Want another size? Order it now and send the first pair back. That is faster than an exchange, and the size is sure to be there.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'Your bag and your shoe size stay in your own browser. We see the size only when you order.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT. An order is accepted when we confirm it by email.', 'Leather is a natural material. Colour and grain differ a little from pair to pair.') },
    footer: { line: 'Shoes named after birds that nobody notices.' },
  },
  aids: {
    sizes: { rows: ([['36', 22.7, '3'], ['37', 23.3, '4'], ['38', 24, '5'], ['39', 24.7, '5½'], ['40', 25.3, '6½'], ['41', 26, '7'], ['42', 26.7, '8'], ['43', 27.3, '9'], ['44', 28, '9½'], ['45', 28.7, '10½'], ['46', 29.3, '11']] as [string, number, string][]).map(([size, foot, uk]) => ({ size, foot, uk })) },
  },
  theme: { accent: '#6d1a26', fonts: 'Narrow', corners: 'Straight' },
};
