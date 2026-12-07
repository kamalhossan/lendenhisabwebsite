'use client';

/**
 * পেমেন্ট পাতার চলমান অংশ: প্ল্যান (পেইড/পেইড প্লাস) + মেয়াদ বাছাই → দাম, বিকাশ নম্বর কপি,
 * TrxID ও নিজের নম্বর দিয়ে জমা। জমা হলে "প্ল্যান চালু হয়েছে — যাচাই হচ্ছে"।
 */
import { useActionState, useState } from 'react';
import { DURATIONS, DEFAULT_MONTHS } from '../../plans/plans-data';
import { submitPayment } from './actions';

export default function PayForm({ token, bkash }) {
  const [plan, setPlan] = useState('pro');
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  const [copied, setCopied] = useState(false);
  // নিয়ন্ত্রিত ঘর: React-এর form action জমার পরে ফর্ম খালি করে দেয় — ভুল হলে লেখা যেন না হারায়
  const [trx, setTrx] = useState('');
  const [from, setFrom] = useState('');
  const [state, action, pending] = useActionState(submitPayment, null);

  const dur = DURATIONS.find((d) => d.months === months);
  const price = plan === 'plus' ? dur.plus.price : dur.price;
  const planName = plan === 'plus' ? 'পেইড প্লাস' : 'পেইড';

  if (state?.ok) {
    return (
      <div className="lg-card pay-done">
        <div className="pay-done-ic" aria-hidden="true">✓</div>
        {state.provisional ? (
          <>
            <h2>প্ল্যান চালু হয়েছে</h2>
            <p>
              আপনার {planName} প্ল্যান এখনই ৩ দিনের জন্য চালু। পেমেন্ট যাচাই হলে পুরো মেয়াদ ({dur.label}) বসবে আর
              অ্যাপে খবর পাবেন। অ্যাপটা একবার বন্ধ করে আবার খুলুন।
            </p>
            <p className="small muted">TrxID ভুল হলে প্ল্যান আগের অবস্থায় ফিরে যাবে।</p>
          </>
        ) : (
          <>
            <h2>পেমেন্ট জমা হয়েছে</h2>
            <p>
              আপনার এখনকার প্ল্যান চলছে। পেমেন্ট যাচাই হলে নতুন মেয়াদ ({dur.label}) তার সাথে যোগ হবে আর অ্যাপে খবর
              পাবেন।
            </p>
          </>
        )}
      </div>
    );
  }

  function copy() {
    navigator.clipboard?.writeText(bkash).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <form action={action} className="pay-form">
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="months" value={months} />

      <div className="lg-card">
        <span className="pay-step">১</span> <b>প্ল্যান ও মেয়াদ বাছুন</b>
        <div className="pay-plans" role="radiogroup" aria-label="প্ল্যান">
          {[
            ['pro', 'পেইড', '১ দোকান · ১ কর্মচারী'],
            ['plus', 'পেইড প্লাস', '২ দোকান · ২ কর্মচারী'],
          ].map(([key, name, sub]) => (
            <button key={key} type="button" role="radio" aria-checked={plan === key} onClick={() => setPlan(key)}>
              <b>{name}</b>
              <span>{sub}</span>
            </button>
          ))}
        </div>
        <div className="dur" role="radiogroup" aria-label="মেয়াদ">
          {DURATIONS.map((d) => (
            <button key={d.months} type="button" role="radio" aria-checked={d.months === months} onClick={() => setMonths(d.months)}>
              {d.label} {d.off && <span className="off">{d.off}</span>}
            </button>
          ))}
        </div>
        <div className="pay-total">
          মোট <b>৳{price}</b> <span className="muted">· {planName}, {dur.label}</span>
        </div>
      </div>

      <div className="lg-card">
        <span className="pay-step">২</span> <b>বিকাশে Send Money করুন</b>
        <div className="bkash">
          <span className="bk-label">বিকাশ (পার্সোনাল) — ৳{price} পাঠান</span>
          <b>{bkash}</b>
          <button type="button" className="btn sm soft" onClick={copy}>
            {copied ? 'কপি হয়েছে ✓' : 'কপি'}
          </button>
        </div>
      </div>

      <div className="lg-card">
        <span className="pay-step">৩</span> <b>বিকাশের মেসেজ থেকে লিখুন</b>
        <div className="form pay-fields">
          <label>
            TrxID
            <input name="trx" type="text" autoComplete="off" autoCapitalize="characters" placeholder="যেমন: BHK7X2M9QP" required
              value={trx} onChange={(e) => setTrx(e.target.value.toUpperCase())} />
          </label>
          <label>
            যে বিকাশ নম্বর থেকে পাঠালেন
            <input name="from" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" required
              value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
        </div>
        {state?.error ? <p className="pay-err">{state.error}</p> : null}
        <button type="submit" className="btn pay-submit" disabled={pending}>
          {pending ? 'জমা হচ্ছে…' : 'জমা দিন — প্ল্যান চালু করুন'}
        </button>
      </div>
    </form>
  );
}
