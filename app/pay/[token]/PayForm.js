'use client';

/**
 * পেমেন্ট পাতার চলমান অংশ: প্ল্যান (পেইড/পেইড প্লাস) + মেয়াদ বাছাই → দাম, বাংলা QR,
 * TrxID ও নিজের নম্বর দিয়ে জমা। জমা হলে "প্ল্যান চালু হয়েছে — যাচাই হচ্ছে"।
 */
import { useActionState, useState } from 'react';
import { DEFAULT_MONTHS, DEFAULT_SITE, planSubLine } from '../../plans/plans-data';
import { submitPayment } from './actions';
import PayQr from '../../plans/PayQr';

/** durations = সার্ভারের দাম ও ছাড়, limits = প্ল্যানের সীমা (দুটোই ডেটাবেস থেকে, app/siteInfo.js) */
export default function PayForm({ token, durations, limits = DEFAULT_SITE.limits }) {
  const [plan, setPlan] = useState('pro');
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  // নিয়ন্ত্রিত ঘর: React-এর form action জমার পরে ফর্ম খালি করে দেয় — ভুল হলে লেখা যেন না হারায়
  const [trx, setTrx] = useState('');
  const [from, setFrom] = useState('');
  const [state, action, pending] = useActionState(submitPayment, null);

  const dur = durations.find((d) => d.months === months) ?? durations[0];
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


  return (
    <form action={action} className="pay-form">
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="months" value={months} />

      <div className="lg-card">
        <span className="pay-step">১</span> <b>প্ল্যান ও মেয়াদ বাছুন</b>
        <div className="pay-plans" role="radiogroup" aria-label="প্ল্যান">
          {[
            ['pro', 'পেইড', planSubLine(limits.pro)],
            ['plus', 'পেইড প্লাস', planSubLine(limits.plus)],
          ].map(([key, name, sub]) => (
            <button key={key} type="button" role="radio" aria-checked={plan === key} onClick={() => setPlan(key)}>
              <b>{name}</b>
              <span>{sub}</span>
            </button>
          ))}
        </div>
        <div className="dur" role="radiogroup" aria-label="মেয়াদ">
          {durations.map((d) => (
            <button key={d.months} type="button" role="radio" aria-checked={d.months === months} onClick={() => setMonths(d.months)}>
              {d.label} {(plan === 'plus' ? d.plus.off : d.off) && <span className="off">{plan === 'plus' ? d.plus.off : d.off}</span>}
            </button>
          ))}
        </div>
        <div className="pay-total">
          মোট <b>৳{price}</b> <span className="muted">· {planName}, {dur.label}</span>
          {(plan === 'plus' ? dur.plus.sms : dur.sms) && <div className="sms-gift">{plan === 'plus' ? dur.plus.sms : dur.sms}</div>}
        </div>
      </div>

      <div className="lg-card">
        <span className="pay-step">২</span> <b>QR স্ক্যান করে ৳{price} দিন</b>
        <PayQr price={price} />
      </div>

      <div className="lg-card">
        <span className="pay-step">৩</span> <b>টাকা দেওয়ার মেসেজ/রসিদ থেকে লিখুন</b>
        <div className="form pay-fields">
          <label>
            TrxID
            <input name="trx" type="text" autoComplete="off" autoCapitalize="characters" placeholder="যেমন: BHK7X2M9QP" required
              value={trx} onChange={(e) => setTrx(e.target.value.toUpperCase())} />
          </label>
          <label>
            আপনার মোবাইল নম্বর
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
