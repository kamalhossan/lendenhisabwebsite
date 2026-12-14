'use client';
/**
 * ওয়েবসাইটের লগইন — অ্যাপের একই Supabase অ্যাকাউন্ট (১৩ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত)।
 * Vercel env (public, গোপন নয় — Supabase-এর anon key ব্রাউজারের জন্যই): NEXT_PUBLIC_SUPABASE_URL,
 * NEXT_PUBLIC_SUPABASE_ANON_KEY; Google-এর এক চাপে লগইনের জন্য NEXT_PUBLIC_GOOGLE_CLIENT_ID (অ্যাপের
 * EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID-এর একই মান)। মান কখনো রিপোতে নয় (রিপো public)।
 * কেনা/অ্যাকাউন্টের তথ্য Edge Function `web-checkout` থেকে (অ্যাপ প্রজেক্টের supabase/functions/web-checkout)।
 */
import { createClient } from '@supabase/supabase-js';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

let client = null;
/** একটাই client (লগইন ব্রাউজারে মনে থাকে); env না থাকলে null — পাতা "এখন চালু নেই" দেখায় */
export function supa() {
  if (!URL || !KEY) return null;
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

const fnUrl = () => `${URL}/functions/v1/web-checkout`;

async function call(method, body, token) {
  // Edge Function ডিপ্লয় না হলে বা নেট না থাকলে fetch নিজেই ভেঙে পড়ে (CORS) — তখনও পাতা যেন
  // "লোড হচ্ছে…"-তে আটকে না থাকে, ভুল হিসেবে ফেরত দেওয়া।
  try {
    const res = await fetch(method === 'GET' ? `${fnUrl()}?me=1` : fnUrl(), {
      method,
      headers: {
        apikey: KEY,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: method === 'GET' ? undefined : JSON.stringify(body),
    });
    return await res.json().catch(() => ({ ok: false, error: 'server' }));
  } catch {
    return { ok: false, error: 'network' };
  }
}

/** নাম, দোকান, প্ল্যান, শেষ কেনা */
export const loadAccount = (token) => call('GET', null, token);
/** PayStation-এর পাতার ঠিকানা */
export const createOrder = (token, plan, months) => call('POST', { action: 'create', plan, months }, token);
/** SMS প্যাক কেনা (PayStation) — দাম সার্ভারে sms_packs থেকে (অ্যাপ প্রজেক্টের patch-sms.sql) */
export const createSmsOrder = (token, qty) => call('POST', { action: 'create', kind: 'sms', qty }, token);
/** বাংলা QR-এ দেওয়া টাকার TrxID জমা — পেমেন্ট লিংকের মতো সাথে সাথে ৩ দিনের সাময়িক প্ল্যান */
export const submitQr = (token, plan, months, trx, from) =>
  call('POST', { action: 'qr', plan, months, trx, from }, token);
/** PayStation থেকে ফিরে যাচাই */
export const checkOrder = (invoice) => call('POST', { action: 'check', invoice });
