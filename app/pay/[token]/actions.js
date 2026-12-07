'use server';

import { DURATIONS } from '../../plans/plans-data';
import { submitPay, TOKEN_RE } from './payApi';

/** বাংলা অঙ্ক → সংখ্যা ("১৬৫" → 165) */
const bnToInt = (s) => Number(String(s).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)));

const ERRORS = {
  bad_link: 'এই লিংকের মেয়াদ শেষ। WhatsApp-এ নতুন লিংক চেয়ে নিন।',
  bad_input: 'TrxID আর মোবাইল নম্বর ঠিকমতো লিখুন।',
  dup_trx: 'এই TrxID আগেই জমা হয়েছে।',
  too_many: 'আগের অনুরোধগুলো যাচাই হচ্ছে — একটু অপেক্ষা করুন।',
  server: 'এখন জমা দেওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
};

/**
 * পেমেন্টের তথ্য জমা (useActionState)। দাম ব্রাউজার থেকে নয়, এখানে plans-data থেকে বসে —
 * তাই কেউ পাতা বদলে কম টাকা লিখতে পারে না (তবু অ্যাডমিন ব্যাংকের হিসাবে আসল টাকা মিলিয়ে দেখেন)।
 */
export async function submitPayment(_prev, form) {
  const token = String(form.get('t') ?? '');
  const plan = form.get('plan') === 'plus' ? 'plus' : 'pro';
  const months = Number(form.get('months'));
  const dur = DURATIONS.find((d) => d.months === months);
  const trx = String(form.get('trx') ?? '').replace(/[^0-9A-Za-z]/g, '').toUpperCase(); // ফাঁকা/ড্যাশ বাদ
  const from = String(form.get('from') ?? '').replace(/[^0-9০-৯]/g, '');
  const fromEn = from.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  if (!TOKEN_RE.test(token)) return { error: ERRORS.bad_link };
  if (!dur) return { error: 'মেয়াদ বাছুন।' };
  if (!/^[A-Z0-9]{6,20}$/.test(trx)) return { error: 'টাকা দেওয়ার মেসেজ থেকে TrxID ঠিকমতো লিখুন।' };
  if (!/^(?:88)?01[3-9]\d{8}$/.test(fromEn)) return { error: 'আপনার মোবাইল নম্বর লিখুন (01XXXXXXXXX)।' };
  const amount = bnToInt(plan === 'plus' ? dur.plus.price : dur.price);
  const r = await submitPay({ t: token, plan, months, amount, trx, from: fromEn });
  if (r === 'ok' || r === 'ok_prov') return { ok: true, provisional: r === 'ok_prov' };
  return { error: ERRORS[r] ?? ERRORS.server };
}
