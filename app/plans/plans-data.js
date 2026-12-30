/**
 * প্ল্যানের সব তথ্য এক জায়গায় — দাম বা নম্বর বদলাতে শুধু এই ফাইল বদলান।
 * (দাম: প্রতিযোগীর চেয়ে ~২৫% কম, ২০ নভেম্বর ২০২৬; পেইড প্লাস ২৯ নভেম্বর ২০২৬)
 * দোকান/কর্মচারীর সংখ্যা হাতে লেখা নয় — অ্যাডমিনের "প্ল্যানের সীমা" থেকে (site.limits; ১৩ ডিসেম্বর ২০২৬ থেকে পেইডে কর্মচারী ০)।
 */

// মেয়াদ অনুযায়ী দাম। price = মোট টাকা, perMonth = মাসে পড়ে, save = সাশ্রয়ের লেখা, off = ছাড়ের ব্যাজ
// plus = একই মেয়াদে পেইড প্লাসের দাম (মাসে ৳৯৯)
/** অঙ্ক → বাংলা অঙ্ক */
export const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

/**
 * দাম, ছাড়, ট্রায়াল ও সীমা এখন ডেটাবেস থেকে (১৩ ডিসেম্বর ২০২৬, মালিকের নির্দেশ) — অ্যাডমিন প্যানেলের
 * "প্ল্যানের দাম ও ছাড়" আর "প্ল্যানের সীমা" থেকে বদলায়, এখানে কোড বদলাতে হয় না (`app/siteInfo.js`)।
 * নিচের DEFAULT_SITE শুধু সার্ভার না পেলে ফেরত-সংখ্যা — অ্যাডমিনের `planPrices.ts` আর SQL `site_info()`-এর ডিফল্টের সাথে একই।
 * দাম = round(১ মাসের দাম × মাস × (১ − ছাড়/১০০))।
 */
export const MONTHS = [1, 3, 6, 12];
export const DEFAULT_SITE = {
  trialDays: 14,
  prices: {
    pro: { monthly: 59, discount: { 3: 6.8, 6: 15.5, 12: 22.5 } },
    plus: { monthly: 99, discount: { 3: 6.1, 6: 7.6, 12: 15.9 } },
  },
  limits: {
    free: { customers: 50, shops: 1, staff: 0, products: 10, photoEntries: 10 },
    pro: { customers: null, shops: 1, staff: 1, products: null, photoEntries: null },
    plus: { customers: null, shops: 2, staff: 2, products: null, photoEntries: null },
  },
  // প্ল্যান কিনলে প্রতি মাসের জন্য কয়টা ফ্রি SMS (৩০ ডিসেম্বর ২০২৬): শুধু ডেটাবেস থেকে। ফেরত-সংখ্যা ইচ্ছা করে ০,
  // সার্ভার না পেলে ভুল সংখ্যার কথা দেওয়ার চেয়ে না দেখানো ভালো
  smsGift: { pro: 0, plus: 0 },
  // কোন সুবিধা কোন প্ল্যানে খোলা (২১ ডিসেম্বর ২০২৬) — অ্যাপের src/plan/features.ts-এর ডিফল্টের সাথে একই
  features: {
    free: { profit: true, statementPdf: false, backupPdf: false, autoBackup: false },
    pro: { profit: true, statementPdf: true, backupPdf: true, autoBackup: false },
    plus: { profit: true, statementPdf: true, backupPdf: true, autoBackup: true },
  },
};

/** এক প্ল্যান, এক মেয়াদের দাম (টাকা, সংখ্যা) — পেমেন্ট জমাতেও এটাই (সার্ভারে) */
export function priceFor(pricing, months) {
  const d = months === 1 ? 0 : Number(pricing.discount?.[months] ?? 0);
  return Math.round(pricing.monthly * months * (1 - d / 100));
}

/** পাতায় দেখানোর জন্য এক প্ল্যান-মেয়াদের লেখা: দাম, মাসপ্রতি, সাশ্রয়, "x% ছাড়" (ছাড় নিচে গোল, বাড়িয়ে নয়) */
function priceView(pricing, months) {
  const price = priceFor(pricing, months);
  const full = pricing.monthly * months;
  const pct = months === 1 ? 0 : Math.floor(Number(pricing.discount?.[months] ?? 0));
  return {
    price: bn(price),
    perMonth: bn(Math.round(price / months)),
    save: full - price > 0 ? `৳${bn(full - price)} সাশ্রয়` : '',
    off: pct >= 1 ? `${bn(pct)}% ছাড়` : '',
  };
}

/** "+ ৩০টা ফ্রি SMS" (প্রতি মাসের সংখ্যা × মাস); ০ হলে ফাঁকা, তখন কোথাও দেখায় না */
const smsText = (perMonth, months) => (perMonth > 0 ? `+ ${bn(perMonth * months)}টা ফ্রি SMS` : '');

/** মেয়াদের তালিকা (প্ল্যান পাতা, পেমেন্ট পাতা): { months, label, price, perMonth, save, off, sms, plus: {...} } */
export function buildDurations(prices = DEFAULT_SITE.prices, smsGift = DEFAULT_SITE.smsGift) {
  return MONTHS.map((m) => ({
    months: m,
    label: `${bn(m)} মাস`,
    ...priceView(prices.pro, m),
    sms: smsText(smsGift.pro, m),
    plus: { ...priceView(prices.plus, m), sms: smsText(smsGift.plus, m) },
  }));
}

export const DEFAULT_MONTHS = 6; // পাতা খুললে আগে থেকে বাছাই করা মেয়াদ

// টাকা নেওয়া: ব্যাংক এশিয়ার বাংলা QR (৭ ডিসেম্বর ২০২৬ থেকে, মালিকের নির্দেশ — আগের পার্সোনাল বিকাশ নম্বর বাদ)।
// /plans আর /pay/<কোড> দুই পাতায় (PayQr.js)। ছবি public/assets/-এ; QR বদলালে দুটো ছবিই বদলাতে হবে।
export const PAY_QR = {
  image: "/assets/bangla-qr.webp",
  download: "/assets/bangla-qr.png",
  merchant: "KAMAL HOSSEN",
};

// পেমেন্টের পর ইউজার এই WhatsApp নম্বরে জানান (দেশের কোডসহ, + ছাড়া)
export const WHATSAPP_NUMBER = "8801537544645";
export const SUPPORT_EMAIL = "support@lendenhisab.com";

// কাস্টম প্ল্যান (২৯ নভেম্বর ২০২৬): পেইড প্লাসের চেয়ে বেশি দোকান/কর্মচারী/ক্রেতা লাগলে — দাম আলোচনায় ঠিক হয়,
// তারপর মালিক অ্যাডমিন প্যানেলে ওই মালিকের "কাস্টম" সংখ্যা বসান
/** সীমার লেখা: null = "যত খুশি", ০ = "—" */
const cap = (n, unit = '') => (n === null ? 'যত খুশি' : n === 0 ? '—' : `${bn(n)}${unit}`);

/** কর্মচারী কথায়: null = যত খুশি, ০ = নেই (অ্যাডমিন পেইডে ০ দিলে) */
export const staffWords = (n) => (n === null ? 'যত খুশি কর্মচারী' : n === 0 ? 'কর্মচারী নেই' : `${bn(n)} জন কর্মচারী`);

/** পেমেন্ট পাতার প্ল্যানের নিচের ছোট লাইন: "১ দোকান · ২ কর্মচারী" */
export const planSubLine = (c) =>
  `${c.shops === null ? 'যত খুশি' : bn(c.shops)} দোকান · ${c.staff === 0 ? 'কর্মচারী নেই' : `${c.staff === null ? 'যত খুশি' : bn(c.staff)} কর্মচারী`}`;

/** কাস্টম প্ল্যানের কার্ড (দাম লেখা নেই, WhatsApp-এ কথা বলে ঠিক হয়) */
export function customPlan(site = DEFAULT_SITE) {
  const p = site.limits.plus;
  return {
    title: 'আরও বড় ব্যবসা? কাস্টম প্ল্যান',
    text: `${bn(p.shops ?? 2)}টির বেশি দোকান, ${bn(p.staff ?? 2)} জনের বেশি কর্মচারী বা অনেক বেশি ক্রেতা লাগলে আপনার দোকানের মাপে প্ল্যান বানিয়ে দেব।`,
    message: 'আসসালামু আলাইকুম, আমি লেনদেন হিসাবের কাস্টম প্ল্যান সম্পর্কে জানতে চাই।\nকয়টা দোকান: \nকয়জন কর্মচারী: \nদোকান কোড: ',
  };
}

/** প্ল্যান-অনুযায়ী বদলানো সুবিধার সারি: `have` প্ল্যানে আছে, কিন্তু নিচের প্ল্যানে (`below`) নেই, শুধু সেগুলো */
export function switchLines(have, below = {}) {
  const added = (k) => have[k] && !below[k];
  const pdf = [added('statementPdf') && 'স্টেটমেন্ট', added('backupPdf') && 'ব্যাকআপ'].filter(Boolean).join(' ও ');
  return [
    added('profit') && 'আয়, খরচ ও আনুমানিক লাভ',
    pdf && `${pdf} PDF, যতবার ইচ্ছা`,
    added('autoBackup') && 'অটো ব্যাকআপ, গুগল ড্রাইভেও থাকে',
  ].filter(Boolean);
}

/** তিন কার্ডের সুবিধার তালিকা — সংখ্যা অ্যাডমিনের "প্ল্যানের সীমা" থেকে */
export function planFeatures(site = DEFAULT_SITE) {
  const { free, pro, plus } = site.limits;
  const f = site.features;
  const freeList = [
    `${cap(free.customers, ' জন')} পর্যন্ত ক্রেতা ও সরবরাহকারী`,
    `${cap(free.shops, 'টি')} দোকান`,
    'বাকি, জমা, আদায় বার্তা, রিমাইন্ডার',
    'দৈনিক হিসাব, মাল কেনা, কাজের খাতা',
    free.products === null ? 'স্টকে যত খুশি পণ্য' : `স্টকে ${bn(free.products)}টি পণ্য`,
    free.photoEntries === null ? 'এন্ট্রিতে ছবি' : `মাসে ${bn(free.photoEntries)}টি এন্ট্রিতে ছবি`,
    ...switchLines(f.free),
    'ইন্টারনেট ছাড়া চলে, নেট এলে সিংক',
  ];
  const paidList = [
    `${cap(pro.customers, ' জন')} ক্রেতা ও সরবরাহকারী`,
    `${cap(pro.shops, 'টি')} দোকান`,
    // পেইডে কর্মচারী ০ হলে সারিটাই নেই
    ...(pro.staff === 0 ? [] : [`${cap(pro.staff, ' জন')} কর্মচারী, আলাদা লগইন`]),
    ...switchLines(f.pro, f.free),
    'এন্ট্রিতে একাধিক ছবি ও ফাইল',
    'হিসাবের লিংকে ক্রেতা ছবি/ফাইলও দেখেন',
    'ভুল করে মোছা তথ্য ৩০ দিনের মধ্যে ফেরত',
    'ফ্রি প্ল্যানের সব সুবিধা',
  ];
  const plusList = [
    `${cap(plus.shops, 'টি')} দোকান`,
    `${cap(plus.staff, ' জন')} কর্মচারী, সব দোকান মিলিয়ে`,
    ...switchLines(f.plus, f.pro),
    'কর্মচারী কী কী করতে পারবে মালিক ঠিক করেন',
    'কর্মচারীর বাতিলের অনুরোধে মালিকের অনুমোদন',
    'পেইড প্ল্যানের সব সুবিধা',
  ];
  return { free: freeList, paid: paidList, plus: plusList };
}

/** তুলনা টেবিল: [নাম, ফ্রি, পেইড, পেইড প্লাস] */
export function compareRows(site = DEFAULT_SITE) {
  const { free, pro, plus } = site.limits;
  const f = site.features;
  const has = (name, k) => [name, ...['free', 'pro', 'plus'].map((p) => (f[p][k] ? '✓' : '—'))];
  const row = (name, k, unit) => [name, cap(free[k], unit), cap(pro[k], unit), cap(plus[k], unit)];
  return [
    row('ক্রেতা ও সরবরাহকারী', 'customers', ' জন'),
    row('দোকান', 'shops', 'টি'),
    row('কর্মচারী অ্যাকাউন্ট', 'staff', ' জন'),
    // ফ্রি SMS বন্ধ (০) থাকলে সারিটাই নেই
    ...(site.smsGift.pro || site.smsGift.plus
      ? [['প্রতি মাসে ফ্রি SMS', '—', cap(site.smsGift.pro, 'টা'), cap(site.smsGift.plus, 'টা')]]
      : []),
    row('স্টকের পণ্য', 'products', 'টি'),
    ['এন্ট্রিতে ছবি', free.photoEntries === null ? 'যত খুশি' : `মাসে ${bn(free.photoEntries)}টি এন্ট্রিতে`, 'একাধিক', 'একাধিক'],
    ['এন্ট্রিতে ফাইল (PDF)', '—', '✓', '✓'],
    ['দৈনিক হিসাব ও মাল কেনা', '✓', '✓', '✓'],
    ['কাজের খাতা ও কেনার তালিকা', '✓', '✓', '✓'],
    ['ক্রেতার হিসাবের লিংক', '✓', '✓', '✓'],
    ['হিসাবের লিংকে ছবি/ফাইল', '—', '✓', '✓'],
    ['আদায় বার্তা ও রিমাইন্ডার', '✓', '✓', '✓'],
    ['প্রতিবেদন ও মাসের হিসাব', '✓', '✓', '✓'],
    has('আনুমানিক লাভ', 'profit'),
    has('স্টেটমেন্ট PDF', 'statementPdf'),
    has('দোকানের ব্যাকআপ PDF', 'backupPdf'),
    has('অটো ব্যাকআপ ও গুগল ড্রাইভ', 'autoBackup'),
    ['মোছা তথ্য ফেরত (৩০ দিন)', '—', '✓', '✓'],
    ['ইন্টারনেট ছাড়া চলা ও সিংক', '✓', '✓', '✓'],
  ];
}

/** প্ল্যান নিয়ে প্রশ্ন — ট্রায়ালের দিন আর সীমা ডেটাবেস থেকে */
export function planFaq(site = DEFAULT_SITE) {
  const { pro, plus } = site.limits;
  return [
    [
      'ফ্রি ট্রায়াল কীভাবে নেব?',
      `অ্যাপের সেটিংসে প্ল্যানের পাতায় গিয়ে ট্রায়াল চালু করুন। ${bn(site.trialDays)} দিন পেইড প্লাসের সব সুবিধা (কর্মচারীসহ) ফ্রি। ট্রায়াল প্রতি মালিক একবারই নেওয়া যায়।`,
    ],
    [
      'টাকা পাঠানোর পর কতক্ষণে চালু হবে?',
      'আমাদের পাঠানো পেমেন্ট লিংকে TrxID জমা দিলে সাথে সাথে ৩ দিনের জন্য প্ল্যান চালু হয়, যাচাই হলে পুরো মেয়াদ বসে। এই পাতা থেকে WhatsApp-এ জানালে সাধারণত কয়েক ঘণ্টায়, সর্বোচ্চ ২৪ ঘণ্টায় চালু হয়। চালু হলে অ্যাপে খবর পাবেন।',
    ],
    [
      'মেয়াদ শেষ হলে কী হবে?',
      'কোনো হিসাব মুছে যাবে না। শেষের ৭ দিন আগে থেকে অ্যাপে মনে করিয়ে দেবে, আর শেষের পরও ২ দিন সব আগের মতো চলে। এরপর ফ্রি প্ল্যানের সীমার মধ্যে থাকলে কিছুই বদলায় না; সীমার বাইরে থাকলে শুধু আদায় লেখা যায়, নতুন বাকি ও নতুন ক্রেতা যোগ বন্ধ থাকে, আর কর্মচারী নতুন এন্ট্রি দিতে পারেন না। নবায়ন করলেই আবার সব চালু।',
    ],
    [
      'আগেভাগে নবায়ন করলে কি দিন নষ্ট হবে?',
      'না। নতুন মেয়াদ আগের মেয়াদ শেষ হওয়ার দিন থেকে যোগ হয়।',
    ],
    [
      'এক প্ল্যানে কয়টা দোকান আর কর্মচারী চালানো যায়?',
      `প্ল্যান মালিকের অ্যাকাউন্টে থাকে। পেইডে ${cap(pro.shops, 'টি')} দোকান, ${staffWords(pro.staff)}। পেইড প্লাসে ${cap(plus.shops, 'টি')} দোকান আর ${staffWords(plus.staff)}, সব দোকান মিলিয়ে। এর বেশি লাগলে WhatsApp-এ জানান।`,
    ],
    [
      'ভুল অঙ্কে বা অন্য অ্যাকাউন্টে টাকা গেলে?',
      'সঙ্গে সঙ্গে WhatsApp-এ বা support@lendenhisab.com-এ TrxID দিয়ে জানান, আমরা মিলিয়ে দেখে সমাধান করব।',
    ],
  ];
}
