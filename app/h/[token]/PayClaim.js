'use client';

/**
 * "টাকা পাঠিয়েছি" (২০ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত; অ্যাপের history §৬১)।
 * ক্রেতা দোকানের বিকাশ/নগদে নিজে টাকা পাঠিয়ে এখানে অঙ্ক + TrxID দেন → দোকানদারের অ্যাপে পুশ →
 * তিনি মিলিয়ে কনফার্ম করলে খাতায় জমা বসে। ততক্ষণ এখানে "যাচাই হচ্ছে"।
 * টাকা আমাদের কাছে আসে না, আমরা যাচাইও করি না।
 */
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { entryWhen, payName, taka } from './format';

// বাংলা বিভক্তি: বিকাশে / নগদে / রকেটে, বিকাশের / নগদের / রকেটের
const IN = { bkash: 'বিকাশে', nagad: 'নগদে', rocket: 'রকেটে' };
const OF = { bkash: 'বিকাশের', nagad: 'নগদের', rocket: 'রকেটের' };

const ERRORS = {
  amount: 'টাকার অঙ্ক ঠিক করে লিখুন।',
  trx: 'TrxID ঠিক করে লিখুন (বিকাশ/নগদের SMS-এ থাকে, ৮–১০ অক্ষর)।',
  dup: 'এই TrxID আগেই জানানো হয়েছে।',
  many: 'আগের জানানোগুলো এখনো যাচাই হচ্ছে। দোকানদার দেখা পর্যন্ত অপেক্ষা করুন।',
  no_pay: 'দোকানের নম্বর এখন বন্ধ। দোকানদারের সাথে কথা বলুন।',
  link: 'এই লিংকটা আর চালু নেই।',
};

/** বাংলা অঙ্ক → ইংরেজি, শুধু অঙ্ক রাখা */
function digitsOnly(s) {
  return String(s ?? '')
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/[^0-9]/g, '');
}

export function ClaimList({ claims }) {
  if (!claims?.length) return null;
  return (
    <div className="lg-card lg-list">
      {claims.map((c) => {
        const pending = c.status === 'pending';
        return (
          <div key={c.id} className="lg-row lg-claim">
            <div className="lg-grow">
              <b className="lg-row-title">
                {IN[c.method] ?? 'মোবাইলে'} পাঠানো {taka(c.amount)}
              </b>
              <div className="muted lg-when">
                TrxID {c.trx_id} · {entryWhen(String(c.at).slice(0, 10), c.at)}
              </div>
            </div>
            <span className={`lg-badge ${pending ? 'wait' : 'no'}`}>{pending ? 'যাচাই হচ্ছে' : 'মেলেনি'}</span>
          </div>
        );
      })}
    </div>
  );
}

export function PayClaimForm({ token, methods, due, shopName }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(due > 0 ? String(due) : '');
  const [method, setMethod] = useState(methods[0] ?? 'bkash');
  const [trx, setTrx] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="lg-card lg-claim-done">
        <b>জানানো হয়েছে ✓</b>
        <span className="muted small">{shopName} মিলিয়ে দেখলে আপনার হিসাবে জমা হবে।</span>
      </div>
    );
  }
  if (!open) {
    return (
      <button type="button" className="lg-claim-btn" onClick={() => setOpen(true)}>
        টাকা পাঠিয়েছি — দোকানদারকে জানান
      </button>
    );
  }

  async function submit(e) {
    e.preventDefault();
    const n = Number(digitsOnly(amount));
    if (!n) return setError(ERRORS.amount);
    if (!/^[A-Za-z0-9]{6,20}$/.test(trx.trim())) return setError(ERRORS.trx);
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/h/${token}/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: n, method, trx: trx.trim() }),
      });
      const out = await res.json().catch(() => null);
      if (out?.ok) {
        setDone(true);
        router.refresh();
      } else {
        setError(ERRORS[out?.error] ?? 'এখন জানানো যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।');
      }
    } catch {
      setError('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।');
    }
    setBusy(false);
  }

  return (
    <form className="lg-card lg-claim-form" onSubmit={submit}>
      <b>কত টাকা পাঠিয়েছেন?</b>
      <label className="lg-field">
        <span>টাকা</span>
        <input
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="যেমন ৫০০"
          autoComplete="off"
        />
      </label>
      {methods.length > 1 ? (
        <div className="lg-seg" role="radiogroup" aria-label="কোথায় পাঠিয়েছেন">
          {methods.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={method === m}
              className={method === m ? 'on' : ''}
              onClick={() => setMethod(m)}
            >
              {payName(m)}
            </button>
          ))}
        </div>
      ) : null}
      <label className="lg-field">
        <span>TrxID</span>
        <input
          value={trx}
          onChange={(e) => setTrx(e.target.value.toUpperCase())}
          placeholder="যেমন BK83HD72KS"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
        />
      </label>
      <span className="muted small">
        {OF[method] ?? 'মোবাইল ব্যাংকিংয়ের'} SMS বা অ্যাপের লেনদেনে TrxID থাকে। দোকানদার মিলিয়ে দেখলে হিসাবে জমা হবে।
      </span>
      {error ? <span className="lg-err">{error}</span> : null}
      <div className="lg-claim-actions">
        <button type="button" className="lg-chip" onClick={() => setOpen(false)} disabled={busy}>
          বাদ দিন
        </button>
        <button type="submit" className="lg-claim-btn" disabled={busy}>
          {busy ? 'পাঠানো হচ্ছে…' : Number(digitsOnly(amount)) ? `${taka(Number(digitsOnly(amount)))} জানান` : 'জানান'}
        </button>
      </div>
    </form>
  );
}
