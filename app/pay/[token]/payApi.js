/**
 * পেমেন্ট লিংকের তথ্য আনা ও অনুরোধ জমা (৭ ডিসেম্বর ২০২৬)।
 *
 * অ্যাপ প্রজেক্টের Edge Function `pay-link` (supabase/functions/pay-link) — ঠিকানা Vercel-এর env `PAY_API_URL`-এ
 * (সার্ভারে পড়া হয়, ব্রাউজারে যায় না; রিপো public বলে গিটে নয়)।
 *   GET  <PAY_API_URL>?t=<কোড>  →  { ok: true, info }
 *   POST <PAY_API_URL>  { t, plan, months, amount, trx, from }  →  { ok, provisional } বা { ok: false, error }
 */
import { cache } from 'react';

export const TOKEN_RE = /^[a-z0-9]{12}$/;

/** ফল: info অবজেক্ট, null (ভুল/মেয়াদ শেষ লিংক), বা 'error' (সার্ভার সাড়া দেয়নি) */
export const loadPayInfo = cache(async (token) => {
  if (!TOKEN_RE.test(token ?? '')) return null;
  const api = process.env.PAY_API_URL;
  if (!api) return 'error';
  try {
    const res = await fetch(`${api}?t=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (res.status === 404) return null;
    if (!res.ok) return 'error';
    const body = await res.json();
    return body?.ok ? body.info : null;
  } catch {
    return 'error';
  }
});

/** অনুরোধ জমা; ফল 'ok_prov' (৩ দিনের প্ল্যান চালু), 'ok' (আগের মেয়াদ চলছে) বা ত্রুটির চাবি */
export async function submitPay(payload) {
  const api = process.env.PAY_API_URL;
  if (!api) return 'server';
  try {
    const res = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const body = await res.json().catch(() => null);
    if (body?.ok) return body.provisional ? 'ok_prov' : 'ok';
    return body?.error || 'server';
  } catch {
    return 'server';
  }
}
