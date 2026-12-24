const V3 = './assets/images/photos-v3/';
const VB = './assets/images/photos-vibrant/';

export const LINKS = {
  instagram: 'https://www.instagram.com/hachitakoyaki_yeg/',
  facebook: 'https://www.facebook.com/talk.about.takoyaki/',
  streetFood: 'https://streetfoodapp.com/edmonton/hachi-takoyaki',
  sms: '+15879901391',
  email: 'talkabouttakoyaki.ltd@gmail.com',
};

export const FILLINGS = [
  { id: 'original', name: 'Original Takoyaki', tag: 'House classic. Seafood.', inside: 'Tender diced octopus and red pickled ginger', img: V3 + 'takoyaki-3.jpg', seafood: true },
  { id: 'chizuyaki', name: 'Chizuyaki', tag: 'Cheesy favorite. No seafood, kid friendly.', inside: 'Molten melted cheese and red pickled ginger', img: VB + 'menu-chizuyaki.jpg', seafood: false },
  { id: 'kaniyaki', name: 'Kaniyaki', tag: 'Sweet crab. Seafood.', inside: 'Tender Japanese crab stick and red pickled ginger', img: VB + 'menu-kaniyaki.jpg', seafood: true },
  { id: 'veggieyaki', name: 'Veggieyaki', tag: 'Vegetarian friendly. No seafood.', inside: 'Savory mushrooms, sweet golden corn and red pickled ginger', img: VB + 'menu-veggieyaki.jpg', seafood: false },
  { id: 'loaded', name: 'Loaded Takoyaki', tag: 'All-in house special. Fan favorite.', inside: 'Octopus, crab stick, melty cheese, mushroom, sweet corn and red pickled ginger', img: V3 + 'craft-all-fillings.jpg', seafood: true },
];

export const MAYOS = [
  { id: 'classic', name: 'Classic Kewpie Mayo', short: 'Classic', color: '#FFF4D2' },
  { id: 'mild', name: 'Mild Mayo', short: 'Mild', color: '#F2A472' },
  { id: 'spicy', name: 'Spicy Mayo', short: 'Spicy', color: '#E64B28' },
  { id: 'garlic', name: 'Garlic Mayo', short: 'Garlic', color: '#E9C265' },
  { id: 'sesame', name: 'Sesame Mayo', short: 'Sesame', color: '#B88652' },
];

export const TOPPINGS = [
  { id: 'bonito', name: 'Bonito Flakes' },
  { id: 'aonori', name: 'Aonori Seaweed' },
  { id: 'cheese', name: '+ Cheese Sauce on top' },
];

export const SIZES = [4, 6, 8, 32];

export const DIPS = [
  ...MAYOS.map((m) => ({ id: m.id, name: m.short, color: m.color })),
  { id: 'cheese', name: 'Cheese Sauce', color: '#F2A324' },
];

// layers run bottom to top and colour the 3D cup
export const DRINKS = [
  { id: 'ube-matcha', name: 'Ube Matcha Cloud', layers: ['#F4EFE6', '#7E9B45', '#8D6BB8'] },
  { id: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', layers: ['#E8788A', '#F7DDDD', '#8CA653'] },
  { id: 'strawberry-ube', name: 'Strawberry Ube Cloud', layers: ['#E8788A', '#F7E4E4', '#8D6BB8'] },
  { id: 'honeydew', name: 'Honeydew Refresher', layers: ['#9CC86A', '#B5D988', '#D3EBB2'] },
  { id: 'peach', name: 'Peach Refresher', layers: ['#EE9B3C', '#F5B45C', '#FAD28E'] },
];

export const PRESETS = [
  { id: 'chef', name: "Chef's Classic", set: { filling: 'original', mayo: 'classic', toppings: ['bonito', 'aonori'], size: 6 } },
  { id: 'garlic', name: 'Garlic Cheese', set: { filling: 'chizuyaki', mayo: 'garlic', toppings: ['aonori', 'cheese'], size: 6 } },
  { id: 'veggie', name: 'Veggieyaki (No Bonito)', set: { filling: 'veggieyaki', mayo: 'sesame', toppings: ['aonori'], size: 6 } },
  { id: 'spicy', name: 'Spicy Loaded', set: { filling: 'loaded', mayo: 'spicy', toppings: ['bonito', 'aonori'], size: 8 } },
  { id: 'party', name: '32-Pc Party', set: { filling: 'original', mayo: 'classic', toppings: ['bonito', 'aonori'], size: 32 } },
];

export const FILTERS = [
  { id: 'all', name: 'All' },
  { id: 'best', name: 'Bestsellers' },
  { id: 'noseafood', name: 'No Seafood' },
  { id: 'halalgf', name: 'Halal & GF' },
  { id: 'veg', name: 'Vegetarian' },
];

export const DISHES = [
  { id: 'original', span: 'wide', name: 'Original Takoyaki', desc: 'Tender diced octopus and red pickled ginger under dark takoyaki glaze. The house classic.', meta: '4, 6, 8 or 32 pcs. Seafood.', img: V3 + 'takoyaki-slate-clean.jpg', alt: 'A tower of golden takoyaki on black slate', diet: ['best'], filling: 'original' },
  { id: 'loaded', span: 'mid', name: 'Loaded Takoyaki', desc: 'Octopus, crab stick, melty cheese, mushroom, sweet corn and pickled ginger, all in one bite.', meta: '4, 6, 8 or 32 pcs. Seafood.', img: V3 + 'inside-2.jpg', alt: 'A halved takoyaki showing the creamy filling', tight: true, diet: ['best'], filling: 'loaded' },
  { id: 'birria', span: 'full', name: 'Hachi Quesabirria Tacos', desc: 'Slow-braised Halal beef and crispy melted cheese, griddled golden. Dip it in the steaming consommé, squeeze the lime, repeat.', meta: 'Halal and gluten-free.', img: VB + 'menu-quesabirria.jpg', alt: 'A plate of quesabirria tacos with melted cheese, onion and cilantro', diet: ['best', 'noseafood', 'halalgf'], bag: 'birria' },
  { id: 'chizuyaki', name: 'Chizuyaki', desc: 'Molten melted cheese and pickled ginger. The one kids ask for again.', meta: '4, 6, 8 or 32 pcs. No seafood filling.', img: VB + 'menu-chizuyaki.jpg', alt: 'Chizuyaki with garlic mayo and melted cheese', diet: ['best', 'noseafood'], filling: 'chizuyaki' },
  { id: 'kaniyaki', name: 'Kaniyaki', desc: 'Sweet, tender Japanese crab stick and pickled ginger.', meta: '4, 6, 8 or 32 pcs. Seafood.', img: VB + 'menu-kaniyaki.jpg', alt: 'Glazed crab takoyaki on a wood board', diet: [], filling: 'kaniyaki' },
  { id: 'veggieyaki', name: 'Veggieyaki', desc: 'Savory mushrooms, sweet golden corn and pickled ginger. Ask for no bonito.', meta: '4, 6, 8 or 32 pcs. Vegetarian friendly.', img: VB + 'menu-veggieyaki.jpg', alt: 'Veggieyaki cooking with mushroom, corn and ginger', diet: ['noseafood', 'veg'], filling: 'veggieyaki' },
  { id: 'ube-matcha', name: 'Ube Matcha Cloud', desc: 'White milk, ceremonial matcha and a purple ube foam.', meta: 'Iced, 16 oz.', img: V3 + 'ube-matcha-clean.jpg', alt: 'Layered ube matcha drink', diet: ['best', 'noseafood', 'veg'], bag: 'ube-matcha' },
  { id: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', desc: 'Velvety matcha foam poured over cold strawberry milk.', meta: 'Iced, 16 oz.', img: V3 + 'matcha-strawberry-2.jpg', alt: 'Matcha foam being poured over strawberry milk', tight: true, diet: ['noseafood', 'veg'], bag: 'matcha-strawberry' },
  { id: 'strawberry-ube', name: 'Strawberry Ube Cloud', desc: 'Strawberry milk with ube foam on top. Pink, purple, gone.', meta: 'Iced, 16 oz.', img: VB + 'menu-strawberry-ube.jpg', alt: 'Strawberry ube cloud drink', diet: ['noseafood', 'veg'], bag: 'strawberry-ube' },
];

export const BAG_ITEMS = {
  birria: { key: 'birria', name: 'Hachi Quesabirria Tacos', detail: 'Halal and gluten-free, with consommé and lime' },
  'ube-matcha': { key: 'ube-matcha', name: 'Ube Matcha Cloud', detail: 'Iced, 16 oz' },
  'matcha-strawberry': { key: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', detail: 'Iced, 16 oz' },
  'strawberry-ube': { key: 'strawberry-ube', name: 'Strawberry Ube Cloud', detail: 'Iced, 16 oz' },
};
export const QUICK_ADDS = [
  { id: 'birria', label: '+ Quesabirria Tacos' },
  { id: 'ube-matcha', label: '+ Ube Matcha Cloud' },
  { id: 'matcha-strawberry', label: '+ Matcha Strawberry Cloud' },
];

export const VAULT = [
  { id: 'rolls', name: 'Hachi Rolls', desc: 'Crispy golden rolls, served steaming with creamy mayo.', img: V3 + 'rolls-2.jpg', alt: 'Chopsticks lifting a crispy Hachi Roll' },
  { id: 'soba', name: 'Hachi Soba', desc: 'Hot noodles with pickled ginger, mayo and bonito.', img: V3 + 'soba-2.jpg', alt: 'Chopsticks lifting Hachi Soba noodles', tight: true },
  { id: 'tiramisu', name: 'House Tiramisu', desc: 'Made in house, spooned out last.' },
  { id: 'glaze', name: 'Hachi Glaze', desc: 'Glossy glazed bites over fluffy rice with sesame and mayo.', img: V3 + 'glaze-2.jpg', alt: 'A glossy glazed bite over steamed rice', tight: true },
  { id: 'honeydew', name: 'Honeydew Refresher', desc: 'Chilled green honeydew over ice.', img: VB + 'menu-honeydew.jpg', alt: 'Honeydew Refresher over ice' },
  { id: 'peach', name: 'Peach Refresher', desc: 'Bright golden peach over ice.', img: VB + 'menu-peach.jpg', alt: 'Peach Refresher over ice' },
];

export const STEPS = [
  { title: 'Savory House Batter', text: 'Poured fresh onto oiled cast-iron pans for a crisp, delicate golden crust.', img: V3 + 'craft-1-batter.jpg', alt: 'Pouring batter into a cast-iron takoyaki pan' },
  { title: 'Fillings & Pickled Ginger', text: 'Loaded with octopus, crab, cheese or veggies, plus vibrant red pickled ginger inside every bite.', img: V3 + 'craft-2-ginger.jpg', alt: 'Sprinkling red pickled ginger over sizzling batter' },
  { title: 'Hand-Turned on Cast Iron', text: 'Flipped carefully until perfectly round, piping hot and caramelized all around.', img: V3 + 'craft-3-flip.jpg', alt: 'Lifting golden takoyaki off the griddle' },
  { title: 'Crowned to Order', text: 'Finished with dark takoyaki glaze, your choice of 5 house mayos, smoky dancing bonito, aonori or cheese.', img: V3 + 'craft-4-drizzle.jpg', alt: 'Drizzling three lines of mayo over takoyaki' },
];

// HANDOFF: add real dates to `stops`. Upcoming stops appear on their own and past ones hide.
// { date: '2027-05-14', start: '16:00', end: '20:00', place: 'Venue name', area: 'Edmonton', url: 'https://...' }
export const SCHEDULE = {
  stops: [],
  live: [
    { title: 'Street Food App YEG', text: "See when we're open and where we're parked.", href: LINKS.streetFood },
    { title: '@hachitakoyaki_yeg', text: 'New stops and last-minute changes go up here first.', href: LINKS.instagram },
    { title: 'Bring the truck to you', text: 'Offices, weddings, festivals and backyards.', href: '#catering' },
  ],
};

export const POPUPS = [
  { title: 'Kaleido Family Arts Festival', text: 'Cooking live on 118 Ave.', img: VB + 'takoyaki-griddle-steam.jpg', alt: 'Takoyaki steaming on the griddle' },
  { title: '32-piece office drops', text: 'Party Packs for Downtown YEG and St. Albert.', img: V3 + 'takoyaki-boat-clean.jpg', alt: 'A paper boat of takoyaki, half classic and half spicy mayo' },
  { title: 'Brewery patios, late', text: 'Halal birria pop-ups after dark.', img: V3 + 'birria-2.jpg', alt: 'Quesabirria taco and consommé', tight: true },
];

export const REVIEWS = [
  { quote: 'We ordered 32-piece Party Packs for our office lunch and every single piece vanished in ten minutes.', by: 'Downtown Edmonton Team' },
  { quote: 'The best takoyaki in town — hot, crispy on the outside, creamy inside, and packed with flavor!', by: 'Edmonton Customer, 5.0 ★' },
  { quote: 'The Garlic Mayo Chizuyaki + Strawberry Ube Cloud combo is unreal. We hunt down their truck every weekend!', by: 'YEG Street Food Fan' },
];

export const SERVICES = [
  { id: 'truck', name: 'Onsite Food Truck' },
  { id: 'packs', name: '32-Pc Party Packs' },
  { id: 'truck-drinks', name: 'Truck + Cloud Drinks' },
];
export const ADDONS = [
  { id: 'drinks', name: 'Cloud Drinks Bar' },
  { id: 'rolls', name: 'Hachi Rolls Platter' },
  { id: 'birria', name: 'Quesabirria Station' },
  { id: 'veg', name: 'Veg & Cheese Trays' },
];
export const PIECES_PER_GUEST = 5;
