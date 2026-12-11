/**
 * MOCK SEED DATA (Phase 1)
 * ------------------------------------------------------------------
 * Everything here is sample content so that every page and flow works
 * before the real catalogue exists. It is plain JavaScript with no
 * browser or Vite imports, so build scripts (sitemap) can read it too.
 *
 * Content rules applied:
 *  - Products are marked `isSample: true` and show a "Sample product" badge.
 *  - Ingredient amounts, prices and manufacturer details are placeholders.
 *  - Reviews are marked `isPlaceholder: true`; they are not real customers
 *    and are never emitted as structured data.
 *  - No copy claims to cure, treat or prevent PCOS or any disease.
 */

export const categories = [
  { id: 'cat-capsules', slug: 'capsules-tablets', name: 'Capsules & Tablets', description: 'Daily supplements in easy-to-take formats.' },
  { id: 'cat-drinks', slug: 'drink-mixes', name: 'Drink Mixes', description: 'Powders you stir into water or milk.' },
  { id: 'cat-gummies', slug: 'gummies', name: 'Gummies', description: 'Chewable supplements.' },
  { id: 'cat-teas', slug: 'herbal-teas', name: 'Herbal Teas', description: 'Caffeine-free herbal infusions.' },
  { id: 'cat-kits', slug: 'kits-bundles', name: 'Kits & Bundles', description: 'Curated sets that work together.' },
]

export const concerns = [
  { id: 'c-pcos', slug: 'pcos-wellness', name: 'PCOS Wellness', short: 'Nutritional support for women living with PCOS', icon: 'Flower2' },
  { id: 'c-cycle', slug: 'menstrual-cycle', name: 'Menstrual Cycle', short: 'Comfort and care through every phase', icon: 'Moon' },
  { id: 'c-hormone', slug: 'hormonal-balance', name: 'Hormonal Health', short: 'Everyday nutrients for hormonal wellbeing', icon: 'Sparkles' },
  { id: 'c-skin', slug: 'skin-hair', name: 'Skin & Hair', short: 'Beauty from within', icon: 'Gem' },
  { id: 'c-energy', slug: 'energy-mood', name: 'Energy & Mood', short: 'Feel more like yourself', icon: 'Sun' },
  { id: 'c-daily', slug: 'daily-wellness', name: 'Daily Wellness', short: 'Foundational nutrition', icon: 'Leaf' },
]

/** Standard volume discount used by most sample products. */
const STANDARD_TIERS = [
  { minQty: 1, discountPct: 0, label: 'Buy 1' },
  { minQty: 2, discountPct: 10, label: 'Buy 2' },
  { minQty: 3, discountPct: 15, label: 'Buy 3+' },
]

const PLACEHOLDER_MANUFACTURER = {
  name: '[Manufacturer name — to be provided]',
  address: '[Manufacturer address — to be provided]',
  license: '[Licence / registration number — to be provided]',
  countryOfOrigin: '[Country of origin — to be provided]',
}

const img = (name, n = 4) =>
  Array.from({ length: n }, (_, i) => ({ src: '', alt: `${name} — image ${i + 1}` }))

const baseProduct = {
  isSample: true,
  images: [],
  tiers: STANDARD_TIERS,
  warnings: [
    'Not for use by pregnant or breastfeeding women unless advised by a doctor.',
    'Consult your doctor before use if you have a medical condition or take medication.',
    'Do not exceed the recommended daily intake.',
    'Keep out of reach of children.',
  ],
  storage: 'Store in a cool, dry place below 25°C, away from direct sunlight. Keep the lid tightly closed.',
  shelfLife: '[Shelf life — to be confirmed]',
  manufacturer: PLACEHOLDER_MANUFACTURER,
  status: 'active',
}

export const products = [
  {
    ...baseProduct,
    id: 'p-ovabloom',
    slug: 'ovabloom-inositol-blend',
    name: 'Ovabloom Inositol Blend',
    categoryId: 'cat-drinks',
    concernIds: ['c-pcos', 'c-hormone', 'c-cycle'],
    short: 'A myo- and D-chiro-inositol drink mix with folate, created for women who want everyday nutritional support alongside their PCOS care.',
    description:
      'Ovabloom is an unflavoured powder that dissolves in water. It combines myo-inositol and D-chiro-inositol with folate and vitamin D3, nutrients commonly chosen by women looking after their hormonal wellbeing. It is designed to fit into a routine guided by your doctor; it is not a replacement for medical treatment.',
    images: img('Ovabloom Inositol Blend'),
    variants: [
      { id: 'v-ova-30', label: '30 sachets', sku: 'NV-OVA-30', stock: 42, priceDelta: 0 },
      { id: 'v-ova-60', label: '60 sachets', sku: 'NV-OVA-60', stock: 6, priceDelta: 700 },
    ],
    price: 899,
    mrp: 1099,
    benefits: [
      'Provides myo-inositol and D-chiro-inositol in a single daily serving',
      'Includes folate and vitamin D3, nutrients important for women',
      'Unflavoured and sugar-free, easy to add to your routine',
      'Vegetarian formula',
    ],
    ingredients: [
      { name: 'Myo-inositol', amount: '[TBC]', purpose: 'A B-vitamin-like compound naturally found in the body and in foods such as citrus and beans.' },
      { name: 'D-chiro-inositol', amount: '[TBC]', purpose: 'A form of inositol often paired with myo-inositol.' },
      { name: 'Folic acid (vitamin B9)', amount: '[TBC]', purpose: 'Contributes to normal blood formation and cell division.' },
      { name: 'Vitamin D3', amount: '[TBC]', purpose: 'Contributes to normal immune function and bone health.' },
    ],
    howToUse: ['Empty one sachet into 200 ml of water.', 'Stir well and drink, ideally at the same time each day.', 'Use consistently for best results, as part of a balanced diet.'],
    whoFor: ['Adult women looking for nutritional support alongside their PCOS care', 'Women who want to add inositol to a balanced diet'],
    tags: ['inositol', 'pcos', 'hormonal', 'sugar-free', 'vegetarian'],
    featured: true,
    bestseller: true,
    isNew: false,
    faqs: [
      { q: 'Can I take Ovabloom with my prescribed medication?', a: 'Please check with your doctor first. They know your health history and medication.' },
      { q: 'Does it have a taste?', a: 'It is unflavoured and dissolves in water. Some people notice a very mild sweetness from inositol.' },
    ],
  },
  {
    ...baseProduct,
    id: 'p-cycleease',
    slug: 'cycleease-comfort-capsules',
    name: 'CycleEase Comfort Capsules',
    categoryId: 'cat-capsules',
    concernIds: ['c-cycle', 'c-energy'],
    short: 'Magnesium, vitamin B6 and ginger extract in a capsule designed for the days around your period.',
    description:
      'CycleEase brings together magnesium, vitamin B6 and ginger root extract in a vegetarian capsule. Vitamin B6 contributes to the regulation of hormonal activity, and magnesium contributes to the reduction of tiredness and fatigue.',
    images: img('CycleEase Comfort Capsules'),
    variants: [
      { id: 'v-ce-30', label: '30 capsules', sku: 'NV-CE-30', stock: 58, priceDelta: 0 },
      { id: 'v-ce-60', label: '60 capsules', sku: 'NV-CE-60', stock: 21, priceDelta: 450 },
    ],
    price: 649,
    mrp: 799,
    benefits: [
      'Vitamin B6 contributes to the regulation of hormonal activity',
      'Magnesium contributes to the reduction of tiredness and fatigue',
      'With ginger root extract',
      'Vegetarian capsule',
    ],
    ingredients: [
      { name: 'Magnesium (as citrate)', amount: '[TBC]', purpose: 'Contributes to normal muscle function and reduction of tiredness.' },
      { name: 'Vitamin B6', amount: '[TBC]', purpose: 'Contributes to the regulation of hormonal activity.' },
      { name: 'Ginger root extract', amount: '[TBC]', purpose: 'A traditional botanical used in many cultures.' },
    ],
    howToUse: ['Take one capsule twice daily with food and water.', 'Start a few days before your period is expected.'],
    whoFor: ['Adult women who want nutritional support during their cycle'],
    tags: ['magnesium', 'period', 'cycle', 'b6'],
    featured: true,
    bestseller: true,
    isNew: false,
    faqs: [{ q: 'When should I start taking it?', a: 'Many people take it daily. You can also begin a few days before your period. Follow the label and your doctor\'s advice.' }],
  },
  {
    ...baseProduct,
    id: 'p-harmona',
    slug: 'harmona-daily-womens-multi',
    name: "Harmona Daily Women's Multi",
    categoryId: 'cat-capsules',
    concernIds: ['c-daily', 'c-hormone', 'c-energy'],
    short: "A once-a-day multivitamin and mineral tablet built around women's nutritional needs.",
    description:
      'Harmona is a daily multinutrient with iron, folate, vitamin D3, B-vitamins and zinc. It is designed to complement, not replace, a varied diet.',
    images: img("Harmona Daily Women's Multi"),
    variants: [{ id: 'v-ha-60', label: '60 tablets', sku: 'NV-HA-60', stock: 80, priceDelta: 0 }],
    price: 599,
    mrp: 699,
    benefits: ['Iron and folate for women\'s daily needs', 'Vitamin D3 and zinc contribute to normal immune function', 'B-vitamins contribute to normal energy-yielding metabolism'],
    ingredients: [
      { name: 'Iron', amount: '[TBC]', purpose: 'Contributes to normal formation of red blood cells.' },
      { name: 'Folic acid', amount: '[TBC]', purpose: 'Contributes to normal blood formation.' },
      { name: 'Vitamin D3', amount: '[TBC]', purpose: 'Contributes to normal immune function.' },
      { name: 'Zinc', amount: '[TBC]', purpose: 'Contributes to normal skin, hair and nails.' },
      { name: 'Vitamin B12', amount: '[TBC]', purpose: 'Contributes to reduction of tiredness and fatigue.' },
    ],
    howToUse: ['Take one tablet daily with breakfast.'],
    whoFor: ['Adult women looking for a daily nutritional foundation'],
    tags: ['multivitamin', 'iron', 'daily'],
    featured: true,
    bestseller: false,
    isNew: false,
    faqs: [],
  },
  {
    ...baseProduct,
    id: 'p-spearmint',
    slug: 'spearmint-calm-herbal-tea',
    name: 'Spearmint Calm Herbal Tea',
    categoryId: 'cat-teas',
    concernIds: ['c-pcos', 'c-skin'],
    short: 'Pure spearmint leaf with a hint of chamomile. Caffeine-free and refreshing, hot or iced.',
    description: 'A soothing, naturally caffeine-free blend of spearmint leaves and chamomile flowers, packed in biodegradable pyramid bags.',
    images: img('Spearmint Calm Herbal Tea'),
    variants: [
      { id: 'v-sp-20', label: '20 tea bags', sku: 'NV-SP-20', stock: 35, priceDelta: 0 },
      { id: 'v-sp-40', label: '40 tea bags', sku: 'NV-SP-40', stock: 0, priceDelta: 250 },
    ],
    price: 349,
    mrp: 399,
    benefits: ['Naturally caffeine-free', 'Refreshing spearmint flavour', 'Enjoy hot or iced'],
    ingredients: [
      { name: 'Spearmint leaf', amount: '[TBC]', purpose: 'Herbal infusion base with a fresh flavour.' },
      { name: 'Chamomile flower', amount: '[TBC]', purpose: 'Adds a gentle floral note.' },
    ],
    howToUse: ['Steep one bag in 200 ml of hot water for 5–7 minutes.', 'Enjoy up to two cups a day.'],
    whoFor: ['Anyone who enjoys a caffeine-free herbal tea'],
    tags: ['tea', 'spearmint', 'caffeine-free'],
    featured: false,
    bestseller: true,
    isNew: false,
    faqs: [],
  },
  {
    ...baseProduct,
    id: 'p-lunarest',
    slug: 'lunarest-magnesium-drink-mix',
    name: 'LunaRest Magnesium Drink Mix',
    categoryId: 'cat-drinks',
    concernIds: ['c-energy', 'c-cycle'],
    short: 'A berry-flavoured evening drink with magnesium glycinate and L-theanine for your wind-down routine.',
    description: 'LunaRest is a warm or cold evening drink with magnesium glycinate and L-theanine. Magnesium contributes to normal psychological function.',
    images: img('LunaRest Magnesium Drink Mix'),
    variants: [{ id: 'v-lr-30', label: '30 servings', sku: 'NV-LR-30', stock: 4, priceDelta: 0 }],
    price: 799,
    mrp: 949,
    benefits: ['Magnesium contributes to normal psychological function', 'Light berry flavour', 'No added sugar'],
    ingredients: [
      { name: 'Magnesium glycinate', amount: '[TBC]', purpose: 'A gentle form of magnesium.' },
      { name: 'L-theanine', amount: '[TBC]', purpose: 'An amino acid naturally found in tea leaves.' },
    ],
    howToUse: ['Mix one scoop into 200 ml of water or warm milk.', 'Drink 30–60 minutes before bed.'],
    whoFor: ['Adult women who want an evening wind-down drink'],
    tags: ['magnesium', 'evening', 'mood'],
    featured: true,
    bestseller: false,
    isNew: true,
    faqs: [],
  },
  {
    ...baseProduct,
    id: 'p-glow',
    slug: 'glow-within-biotin-gummies',
    name: 'Glow Within Biotin Gummies',
    categoryId: 'cat-gummies',
    concernIds: ['c-skin'],
    short: 'Pectin-based, gelatin-free gummies with biotin, zinc and vitamin E. Mixed berry flavour.',
    description: 'Glow Within gummies are made with pectin instead of gelatin. Biotin and zinc contribute to the maintenance of normal hair and skin.',
    images: img('Glow Within Biotin Gummies'),
    variants: [{ id: 'v-gw-60', label: '60 gummies', sku: 'NV-GW-60', stock: 120, priceDelta: 0 }],
    price: 699,
    mrp: 849,
    benefits: ['Biotin contributes to the maintenance of normal hair and skin', 'Zinc contributes to the maintenance of normal nails', 'Gelatin-free, vegetarian'],
    ingredients: [
      { name: 'Biotin', amount: '[TBC]', purpose: 'Contributes to normal hair and skin.' },
      { name: 'Zinc', amount: '[TBC]', purpose: 'Contributes to normal nails.' },
      { name: 'Vitamin E', amount: '[TBC]', purpose: 'Contributes to protection of cells from oxidative stress.' },
    ],
    howToUse: ['Chew two gummies daily.'],
    whoFor: ['Adults looking to support hair, skin and nails through nutrition'],
    tags: ['biotin', 'gummies', 'hair', 'skin'],
    featured: false,
    bestseller: false,
    isNew: true,
    faqs: [],
  },
  {
    ...baseProduct,
    id: 'p-ironbloom',
    slug: 'ironbloom-gentle-iron',
    name: 'IronBloom Gentle Iron',
    categoryId: 'cat-capsules',
    concernIds: ['c-energy', 'c-cycle', 'c-daily'],
    short: 'Iron bisglycinate with vitamin C and B12 in a capsule that is gentle on the stomach.',
    description: 'IronBloom uses iron bisglycinate, a form chosen for being gentle on the stomach, with vitamin C, which increases iron absorption.',
    images: img('IronBloom Gentle Iron'),
    variants: [{ id: 'v-ib-60', label: '60 capsules', sku: 'NV-IB-60', stock: 0, priceDelta: 0 }],
    price: 499,
    mrp: 599,
    benefits: ['Iron contributes to the reduction of tiredness and fatigue', 'Vitamin C increases iron absorption', 'Gentle form of iron'],
    ingredients: [
      { name: 'Iron (as bisglycinate)', amount: '[TBC]', purpose: 'Contributes to normal formation of red blood cells.' },
      { name: 'Vitamin C', amount: '[TBC]', purpose: 'Increases iron absorption.' },
      { name: 'Vitamin B12', amount: '[TBC]', purpose: 'Contributes to normal red blood cell formation.' },
    ],
    howToUse: ['Take one capsule daily with water, ideally away from tea or coffee.'],
    whoFor: ['Adult women who want to support their iron intake'],
    tags: ['iron', 'energy'],
    featured: false,
    bestseller: false,
    isNew: false,
    faqs: [],
  },
  {
    ...baseProduct,
    id: 'p-kit',
    slug: 'cycle-care-starter-kit',
    name: 'Cycle Care Starter Kit',
    categoryId: 'cat-kits',
    concernIds: ['c-cycle', 'c-pcos', 'c-hormone'],
    short: 'Ovabloom, CycleEase and Spearmint Calm tea together in one gift-ready box.',
    description: 'A starter set that brings three of our cycle-care essentials together, in a recyclable box.',
    images: img('Cycle Care Starter Kit'),
    variants: [{ id: 'v-kit-1', label: '1 kit', sku: 'NV-KIT-1', stock: 15, priceDelta: 0 }],
    price: 1699,
    mrp: 1897,
    tiers: [
      { minQty: 1, discountPct: 0, label: 'Buy 1' },
      { minQty: 2, discountPct: 8, label: 'Buy 2' },
      { minQty: 3, discountPct: 12, label: 'Buy 3+' },
    ],
    benefits: ['Three products in one box', 'Saves compared with buying separately', 'Gift-ready packaging'],
    ingredients: [{ name: 'See individual products', amount: '—', purpose: 'Each product in the kit lists its own ingredients.' }],
    howToUse: ['Follow the directions on each individual product.'],
    whoFor: ['Women starting a cycle-care routine', 'A thoughtful gift'],
    tags: ['kit', 'bundle', 'gift'],
    featured: true,
    bestseller: false,
    isNew: true,
    faqs: [],
  },
]

/* Placeholder reviews: clearly marked, never shown as real customers. */
const placeholderReview = (id, productId, rating, daysAgo) => ({
  id,
  productId,
  rating,
  title: 'Placeholder review',
  body: 'This is placeholder text that shows how a customer review will look. Real, verified customer reviews will replace it after launch.',
  author: 'Placeholder reviewer',
  verified: false,
  isPlaceholder: true,
  status: 'approved',
  createdAt: new Date(Date.UTC(2026, 10, 30) - daysAgo * 86400000).toISOString(),
})

export const reviews = products.flatMap((p, i) => [
  placeholderReview(`r-${p.id}-1`, p.id, 5, 3 + i),
  placeholderReview(`r-${p.id}-2`, p.id, 4, 10 + i),
  ...(i % 2 === 0 ? [placeholderReview(`r-${p.id}-3`, p.id, 3, 20 + i)] : []),
])

export const banners = [
  {
    id: 'b-1',
    eyebrow: 'New to Nutrivixa',
    title: 'Nutrition designed around your cycle',
    subtitle: 'Thoughtfully formulated supplements for women\'s hormonal health and everyday wellness.',
    cta: { label: 'Shop all products', to: '/shop' },
    image: { src: '', alt: 'Promotional banner — lifestyle image to be added' },
    active: true,
  },
  {
    id: 'b-2',
    eyebrow: 'Save more together',
    title: 'Buy 2, save 10%. Buy 3, save 15%.',
    subtitle: 'Volume savings apply automatically in your cart.',
    cta: { label: 'See offers', to: '/shop?sort=discount' },
    image: { src: '', alt: 'Offer banner — image to be added' },
    active: true,
  },
  {
    id: 'b-3',
    eyebrow: 'Learn',
    title: 'Understand your hormones, one read at a time',
    subtitle: 'Clear, practical articles on PCOS, the menstrual cycle and hormonal health.',
    cta: { label: 'Read the journal', to: '/blog' },
    image: { src: '', alt: 'Education banner — image to be added' },
    active: true,
  },
]

export const articleCategories = [
  { slug: 'pcos', name: 'PCOS' },
  { slug: 'menstrual-cycle', name: 'Menstrual Cycle' },
  { slug: 'hormonal-health', name: 'Hormonal Health' },
]

export const articles = [
  {
    id: 'a-1',
    slug: 'what-is-pcos',
    title: 'What is PCOS? A clear, calm introduction',
    category: 'pcos',
    excerpt: 'Polycystic ovary syndrome is common, varied and manageable with the right care team. Here is what the term actually means.',
    readMins: 5,
    publishedAt: '2026-11-20',
    image: { src: '', alt: 'Article cover — PCOS introduction' },
    body: [
      { type: 'p', text: 'Polycystic ovary syndrome (PCOS) is a common hormonal condition that affects people with ovaries, usually starting in the reproductive years. The name can be misleading: not everyone with PCOS has cysts, and having ovarian follicles visible on a scan does not on its own mean someone has PCOS.' },
      { type: 'h2', text: 'How is PCOS recognised?' },
      { type: 'p', text: 'Doctors usually look for a combination of features, such as irregular or absent periods, signs of higher androgen levels (for example excess hair growth or acne), and the appearance of the ovaries on an ultrasound. Because these features overlap with other conditions, diagnosis should always come from a qualified doctor.' },
      { type: 'h2', text: 'Why does it look different for everyone?' },
      { type: 'p', text: 'PCOS is a spectrum. Some people mainly notice changes to their cycle, others notice skin or hair changes, and some notice changes in weight or energy. Many people find their experience changes over time.' },
      { type: 'h2', text: 'What can help?' },
      { type: 'ul', items: ['Regular check-ins with a doctor or gynaecologist', 'A balanced, sustainable eating pattern', 'Movement you enjoy', 'Sleep and stress routines that work for you', 'Tracking your cycle so you can share patterns with your doctor'] },
      { type: 'p', text: 'Supplements can be part of a wider routine, but they are not a substitute for medical care. Always speak to your doctor before starting one.' },
    ],
  },
  {
    id: 'a-2',
    slug: 'four-phases-of-the-menstrual-cycle',
    title: 'The four phases of the menstrual cycle',
    category: 'menstrual-cycle',
    excerpt: 'Menstrual, follicular, ovulatory and luteal: a simple guide to what is happening in your body across the month.',
    readMins: 6,
    publishedAt: '2026-11-12',
    image: { src: '', alt: 'Article cover — menstrual cycle phases' },
    body: [
      { type: 'p', text: 'A menstrual cycle is counted from the first day of one period to the day before the next. A typical adult cycle lasts somewhere between 21 and 35 days, and it is normal for it to vary a little from month to month.' },
      { type: 'h2', text: '1. Menstrual phase' },
      { type: 'p', text: 'The lining of the uterus sheds, which is your period. Hormone levels are relatively low at this point.' },
      { type: 'h2', text: '2. Follicular phase' },
      { type: 'p', text: 'Starting on the first day of your period and continuing until ovulation, follicles in the ovaries mature and oestrogen gradually rises. Many people notice their energy lifting during this time.' },
      { type: 'h2', text: '3. Ovulation' },
      { type: 'p', text: 'A mature egg is released. This is a short window, usually around the middle of the cycle.' },
      { type: 'h2', text: '4. Luteal phase' },
      { type: 'p', text: 'Progesterone rises to prepare the uterus. If there is no pregnancy, hormone levels fall and the next period begins. Some people notice premenstrual changes in mood, sleep or appetite in this phase.' },
      { type: 'p', text: 'If your cycles are very irregular, very painful or very heavy, talk to a doctor. These are worth checking.' },
    ],
  },
  {
    id: 'a-3',
    slug: 'hormones-101',
    title: 'Hormones 101: the messengers behind how you feel',
    category: 'hormonal-health',
    excerpt: 'Oestrogen, progesterone, insulin, cortisol and thyroid hormones all talk to each other. Here is a friendly overview.',
    readMins: 5,
    publishedAt: '2026-11-04',
    image: { src: '', alt: 'Article cover — hormones overview' },
    body: [
      { type: 'p', text: 'Hormones are chemical messengers made by glands around the body. They travel through the blood and help coordinate things such as growth, metabolism, mood, sleep and reproduction.' },
      { type: 'h2', text: 'A few key players' },
      { type: 'ul', items: ['Oestrogen and progesterone: lead the menstrual cycle', 'Insulin: helps the body use glucose from food', 'Cortisol: part of the body\'s stress response and daily rhythm', 'Thyroid hormones: help set the pace of metabolism'] },
      { type: 'h2', text: 'Everyday foundations' },
      { type: 'p', text: 'Regular meals with protein and fibre, consistent sleep, movement and stress management all support overall wellbeing. If you notice persistent changes in your cycle, energy, weight or mood, a doctor can arrange the right tests.' },
    ],
  },
  {
    id: 'a-4',
    slug: 'eating-well-with-pcos',
    title: 'Eating well with PCOS: practical, non-restrictive ideas',
    category: 'pcos',
    excerpt: 'No crash diets. Simple ways to build balanced plates that keep you full and energised.',
    readMins: 4,
    publishedAt: '2026-10-28',
    image: { src: '', alt: 'Article cover — balanced meals' },
    body: [
      { type: 'p', text: 'There is no single "PCOS diet". What helps most people is a pattern of eating they can keep up, built on whole foods they enjoy.' },
      { type: 'h2', text: 'Build a balanced plate' },
      { type: 'ul', items: ['Half the plate: vegetables', 'A quarter: protein such as dal, paneer, eggs, fish or tofu', 'A quarter: whole grains such as millets, brown rice or whole-wheat roti', 'A little healthy fat: nuts, seeds or a drizzle of oil'] },
      { type: 'p', text: 'A registered dietitian can help you build a plan that suits your culture, budget and goals.' },
    ],
  },
  {
    id: 'a-5',
    slug: 'tracking-your-cycle',
    title: 'Why tracking your cycle is worth it',
    category: 'menstrual-cycle',
    excerpt: 'A few notes a day can help you and your doctor spot patterns. Here is what to record.',
    readMins: 3,
    publishedAt: '2026-10-15',
    image: { src: '', alt: 'Article cover — cycle tracking' },
    body: [
      { type: 'p', text: 'Tracking does not need an app. A notebook works too. The goal is to notice patterns over a few months.' },
      { type: 'h2', text: 'What to note' },
      { type: 'ul', items: ['The first day of each period', 'How heavy the flow is', 'Pain, mood, sleep and energy', 'Skin changes', 'Anything unusual'] },
      { type: 'p', text: 'Bring your notes to appointments. They make conversations with your doctor much easier.' },
    ],
  },
  {
    id: 'a-6',
    slug: 'sleep-and-hormones',
    title: 'Sleep and hormones: a two-way street',
    category: 'hormonal-health',
    excerpt: 'Poor sleep can affect how you feel across your cycle, and your cycle can affect your sleep.',
    readMins: 4,
    publishedAt: '2026-10-02',
    image: { src: '', alt: 'Article cover — sleep' },
    body: [
      { type: 'p', text: 'Many people notice their sleep changes in the days before their period. At the same time, short or broken sleep can make everything else feel harder.' },
      { type: 'h2', text: 'Small habits that help' },
      { type: 'ul', items: ['Keep a consistent wake-up time', 'Dim screens an hour before bed', 'Keep your room cool and dark', 'Limit caffeine after midday'] },
      { type: 'p', text: 'If you regularly struggle with sleep, speak to a doctor.' },
    ],
  },
]

export const faqs = [
  { id: 'f-1', category: 'Products', q: 'Are Nutrivixa products medicines?', a: 'No. Nutrivixa products are dietary supplements. They are not intended to diagnose, treat, cure or prevent any disease. Please consult your doctor before starting any supplement.' },
  { id: 'f-2', category: 'Products', q: 'Can I take more than one Nutrivixa product together?', a: 'Many people do, but check the ingredient lists for overlap and ask your doctor or pharmacist, especially if you take other supplements or medication.' },
  { id: 'f-3', category: 'Products', q: 'Are your products vegetarian?', a: 'Each product page lists whether the product is vegetarian. [Final dietary information to be confirmed by Nutrivixa.]' },
  { id: 'f-4', category: 'Orders', q: 'How do volume discounts work?', a: 'Buy 2 or more units of the same product and the tier discount is applied automatically in your cart. The product page shows the price per unit and your savings for each tier.' },
  { id: 'f-5', category: 'Orders', q: 'Which payment methods do you accept?', a: '[Payment methods to be confirmed. Online payments will be enabled in Phase 2.]' },
  { id: 'f-6', category: 'Shipping', q: 'How long does delivery take?', a: '[Delivery timelines to be confirmed.] You will see the estimate for your delivery method at checkout.' },
  { id: 'f-7', category: 'Shipping', q: 'Do you offer free shipping?', a: 'Free standard shipping applies above the threshold shown in your cart. [Threshold to be confirmed.]' },
  { id: 'f-8', category: 'Returns', q: 'Can I return a product?', a: 'You can request a return from My Account > Orders. Please read our Shipping & Returns policy for eligibility. [Policy text pending approval.]' },
  { id: 'f-9', category: 'Account', q: 'How do I delete my account?', a: 'Go to My Account > Delete account. We explain what is removed and ask you to confirm before anything is deleted.' },
]

export const coupons = [
  { id: 'cp-1', code: 'WELCOME10', type: 'percent', value: 10, minSubtotal: 0, active: true, description: 'Sample coupon: 10% off your first order' },
  { id: 'cp-2', code: 'NV100', type: 'flat', value: 100, minSubtotal: 999, active: true, description: 'Sample coupon: ₹100 off orders over ₹999' },
]

export const deliveryMethods = [
  { id: 'standard', name: 'Standard delivery', fee: 49, freeAbove: 499, eta: '[4–7 business days — to be confirmed]' },
  { id: 'express', name: 'Express delivery', fee: 99, freeAbove: null, eta: '[2–3 business days — to be confirmed]' },
]

export const paymentMethods = [
  { id: 'upi', name: 'UPI', note: 'Mock only. No payment is taken in Phase 1.' },
  { id: 'card', name: 'Credit / debit card', note: 'Mock only. No payment is taken in Phase 1.' },
  { id: 'cod', name: 'Cash on delivery', note: 'Mock only.' },
]

/** Default site settings. Admin > Site settings overrides these. */
export const settings = {
  siteName: 'Nutrivixa',
  whatsappNumber: '',
  whatsappGreeting: 'Hi Nutrivixa! ',
  supportEmail: '[support email — to be provided]',
  supportPhone: '[support phone — to be provided]',
  address: '[Registered address — to be provided]',
  mapEmbedUrl: '',
  businessHours: '[Business hours — to be provided]',
  social: { instagram: '', facebook: '', youtube: '', linkedin: '' },
  announcement: 'Free standard shipping on orders above ₹499 [threshold to be confirmed]',
  chatQuickQuestions: [
    'Which product is right for me?',
    'Where is my order?',
    'How do volume discounts work?',
    'I need help with a return',
  ],
}

/** Editable page content blocks (Admin > Page content). */
export const pageContent = {
  about: {
    story: '[Brand story — to be provided by Nutrivixa. Tell visitors why Nutrivixa was founded, who is behind it and what problem it set out to solve.]',
    vision: '[Vision statement — to be provided]',
    mission: '[Mission statement — to be provided]',
    values: [
      { title: 'Honest science', text: '[Describe how Nutrivixa chooses ingredients — to be provided]' },
      { title: 'Women first', text: '[Describe how products are designed for women — to be provided]' },
      { title: 'Transparency', text: '[Describe labelling and sourcing transparency — to be provided]' },
      { title: 'Care', text: '[Describe customer care commitments — to be provided]' },
    ],
    company: [
      { label: 'Registered name', value: '[To be provided]' },
      { label: 'Registration / CIN', value: '[To be provided]' },
      { label: 'GSTIN', value: '[To be provided]' },
      { label: 'FSSAI licence', value: '[To be provided]' },
      { label: 'Registered office', value: '[To be provided]' },
    ],
    process: [
      { title: 'Formulation', text: '[How formulas are developed — to be provided]' },
      { title: 'Sourcing', text: '[How ingredients are sourced and checked — to be provided]' },
      { title: 'Manufacturing', text: '[Where and how products are made — to be provided]' },
      { title: 'Testing & release', text: '[What testing is done before release — to be provided]' },
    ],
    quality: '[Quality standards — to be provided. Only list standards Nutrivixa actually meets.]',
    certifications: [
      { name: '[Certificate 1 — to be provided]', image: { src: '', alt: 'Certificate image to be added' } },
      { name: '[Certificate 2 — to be provided]', image: { src: '', alt: 'Certificate image to be added' } },
      { name: '[Certificate 3 — to be provided]', image: { src: '', alt: 'Certificate image to be added' } },
    ],
  },
}
