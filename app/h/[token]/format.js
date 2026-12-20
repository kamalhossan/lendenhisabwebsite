/**
 * ক্রেতার হিসাবের পাতার বাংলা লেখা — অঙ্ক, টাকা, তারিখ-সময় (অ্যাপের formatTaka/dayPart-এর মতো)।
 * সার্ভার ও ব্রাউজার দুই জায়গাতেই চলে।
 */
// ───────────── বাংলায় লেখা ─────────────

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bn = (v) => String(v).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

/** ৳১২,৩০০ (অ্যাপের formatTaka-র মতো লাখ-কোটির কমা) */
export function taka(n) {
  return `৳${bn(Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-IN'))}`;
}

const MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

/** "2026-12-03" → "ডিসেম্বর ২০২৬" (মাসের ভাগের শিরোনাম) */
export function monthTitle(isoDate) {
  const [y, m] = String(isoDate).split('-').map(Number);
  return `${MONTHS[m - 1] ?? ''} ${bn(y)}`;
}

/** বাংলাদেশের সময়ে ঘণ্টা-মিনিট (এন্ট্রির সময়) */
function dhakaParts(iso) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (t) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { h: get('hour') % 24, m: get('minute') };
}

/** অ্যাপের মতো দিনের ভাগ: ভোর/সকাল/দুপুর/বিকাল/সন্ধ্যা/রাত */
function dayPart(h) {
  if (h >= 4 && h < 6) return 'ভোর';
  if (h >= 6 && h < 12) return 'সকাল';
  if (h >= 12 && h < 15) return 'দুপুর';
  if (h >= 15 && h < 18) return 'বিকাল';
  if (h >= 18 && h < 20) return 'সন্ধ্যা';
  return 'রাত';
}

/** "৩ ডিসেম্বর, রাত ৮:১০" — তারিখ এন্ট্রির তারিখ, সময় লেখার সময় */
export function entryWhen(isoDate, createdAt) {
  const [, m, d] = String(isoDate).split('-').map(Number);
  const date = `${bn(d)} ${MONTHS[m - 1] ?? ''}`;
  if (!createdAt) return date;
  const { h, m: min } = dhakaParts(createdAt);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${date}, ${dayPart(h)} ${bn(h12)}:${bn(String(min).padStart(2, '0'))}`;
}

/** হালনাগাদের সময়: "আজ, রাত ৮:১০" / "৩ ডিসেম্বর, রাত ৮:১০" */
export function updatedWhen(iso) {
  if (!iso) return '';
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' });
  const day = fmt.format(new Date(iso));
  const today = fmt.format(new Date());
  const when = entryWhen(day, iso);
  return day === today ? `আজ, ${when.split(', ')[1]}` : when;
}

const PAY_LABELS = { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট' };

/** "bkash,nagad" → ['bkash','nagad'] (চেনা মাধ্যমগুলোই) */
export function payMethodKeys(methods) {
  return String(methods ?? '')
    .split(',')
    .map((m) => m.trim())
    .filter((m) => PAY_LABELS[m]);
}

/** 'bkash' → 'বিকাশ'; অচেনা হলে 'মোবাইল ব্যাংকিং' */
export function payName(key) {
  return PAY_LABELS[key] ?? 'মোবাইল ব্যাংকিং';
}

/** "bkash,nagad" → "বিকাশ/নগদ" */
export function payLabel(methods) {
  return String(methods ?? '')
    .split(',')
    .map((m) => PAY_LABELS[m.trim()])
    .filter(Boolean)
    .join('/');
}

/** 01712345678 → 01712-345678 */
export function prettyPhone(p) {
  const s = String(p ?? '');
  return /^01\d{9}$/.test(s) ? `${s.slice(0, 5)}-${s.slice(5)}` : s;
}
