/**
 * প্ল্যানের দাম, মেয়াদের ছাড়, ট্রায়ালের দিন আর প্ল্যানের সীমা — ডেটাবেস থেকে (১৩ ডিসেম্বর ২০২৬, মালিকের নির্দেশ)।
 *
 * কোথা থেকে: অ্যাপ প্রজেক্টের Edge Function `pay-link` › `GET <PAY_API_URL>?site=1` › SQL `site_info()`
 * (supabase/patch-site-info.sql)। ঠিকানা Vercel-এর env `PAY_API_URL` (পেমেন্টের পাতার সাথে একই; সার্ভারে পড়া হয়)।
 * অ্যাডমিন প্যানেলের "প্ল্যানের দাম ও ছাড়", "প্ল্যানের সীমা", "ট্রায়ালের দিন" বদলালে এখানে আসে।
 *
 * হোম/প্ল্যানের পাতা ঘণ্টায় একবার নতুন করে আনে (ISR, `revalidate`) — প্রতি ভিজিটে ডেটাবেস ডাকা হয় না।
 * পেমেন্ট জমার সময় `fresh` — সবসময় সর্বশেষ দাম। সার্ভার না পেলে plans-data.js-এর DEFAULT_SITE (সাইট কখনো ভাঙে না)।
 */
import { cache } from 'react';
import { DEFAULT_SITE, MONTHS } from './plans/plans-data';

export const SITE_REVALIDATE = 3600;

/** সার্ভারের সুইচের নাম → আমাদের নাম (plan_limits-এর ভেতরে ১/০) */
const FEATURE_KEYS = { feat_profit: 'profit', feat_statement_pdf: 'statementPdf', feat_backup_pdf: 'backupPdf', feat_auto_backup: 'autoBackup' };

const posInt = (v) => (Number.isInteger(v) && v > 0 ? v : null);
const capOrNull = (v, d) => (v === null ? null : Number.isInteger(v) && v >= 0 ? v : d);

/** সার্ভারের JSON → { trialDays, prices, limits, features }; খারাপ ঘরে ডিফল্ট */
export function normalizeSite(raw) {
  const out = structuredClone(DEFAULT_SITE);
  if (!raw || typeof raw !== 'object') return out;
  out.trialDays = posInt(raw.trial_days) ?? out.trialDays;
  for (const plan of ['pro', 'plus']) {
    const sms = posInt(raw.sms_gift?.[plan]);
    if (sms && sms <= 1000) out.smsGift[plan] = sms;
    const src = raw.plan_prices?.[plan];
    if (!src) continue;
    const monthly = posInt(src.monthly);
    if (monthly && monthly <= 100000) out.prices[plan].monthly = monthly;
    for (const m of MONTHS.slice(1)) {
      const d = Number(src.discount?.[String(m)]);
      if (src.discount && String(m) in src.discount && Number.isFinite(d) && d >= 0 && d <= 90) out.prices[plan].discount[m] = d;
    }
  }
  for (const plan of ['free', 'pro', 'plus']) {
    const src = raw.plan_limits?.[plan];
    if (!src) continue;
    const l = out.limits[plan];
    l.customers = 'customers' in src ? capOrNull(src.customers, l.customers) : l.customers;
    l.shops = 'shops' in src ? capOrNull(src.shops, l.shops) : l.shops;
    l.staff = 'staff' in src ? capOrNull(src.staff, l.staff) : l.staff;
    l.products = 'products' in src ? capOrNull(src.products, l.products) : l.products;
    l.photoEntries = 'photo_entries' in src ? capOrNull(src.photo_entries, l.photoEntries) : l.photoEntries;
    for (const [from, to] of Object.entries(FEATURE_KEYS)) {
      if (src[from] === 0 || src[from] === 1) out.features[plan][to] = src[from] === 1;
    }
  }
  return out;
}

async function fetchSite(fresh) {
  const api = process.env.PAY_API_URL;
  if (!api) return structuredClone(DEFAULT_SITE);
  try {
    const res = await fetch(`${api}?site=1`, fresh ? { cache: 'no-store' } : { next: { revalidate: SITE_REVALIDATE } });
    if (!res.ok) return structuredClone(DEFAULT_SITE);
    const body = await res.json();
    return normalizeSite(body?.ok ? body.site : null);
  } catch {
    return structuredClone(DEFAULT_SITE);
  }
}

/** পাতার জন্য (ঘণ্টায় একবার হালনাগাদ) */
export const loadSiteInfo = cache(() => fetchSite(false));

/** পেমেন্ট জমার জন্য — সবসময় সর্বশেষ দাম */
export const loadSiteInfoFresh = () => fetchSite(true);
