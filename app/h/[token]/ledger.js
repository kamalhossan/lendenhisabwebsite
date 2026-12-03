/**
 * ক্রেতার হিসাবের পাতার তথ্য আনা ও বাংলায় সাজানো (৩ ডিসেম্বর ২০২৬)।
 *
 * তথ্য আসে অ্যাপ প্রজেক্টের Edge Function `ledger-view` থেকে (supabase/functions/ledger-view):
 *   GET <LEDGER_API_URL>?t=<কোড>  →  { ok: true, ledger } বা 404
 * ঠিকানা Vercel-এর env `LEDGER_API_URL`-এ (সার্ভারে পড়া হয়, ব্রাউজারে যায় না; রিপো public বলে গিটে নয়)।
 * হিসাব সবসময় তাজা — কোনো ক্যাশ নয়।
 */
import { cache } from 'react';

const TOKEN_RE = /^[A-Za-z0-9]{8,16}$/;

/**
 * এক অনুরোধে metadata আর পাতা দুবার ডাকলেও সার্ভারে একবারই যায় (react cache)।
 * ফল: ledger অবজেক্ট, null (ভুল/বন্ধ লিংক), বা 'error' (সার্ভার সাড়া দেয়নি)।
 */
export const loadLedger = cache(async (token) => {
  if (!TOKEN_RE.test(token ?? '')) return null;
  const api = process.env.LEDGER_API_URL;
  if (!api) return 'error';
  try {
    const res = await fetch(`${api}?t=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (res.status === 404) return null;
    if (!res.ok) return 'error';
    const body = await res.json();
    return body?.ok ? body.ledger : null;
  } catch {
    return 'error';
  }
});
