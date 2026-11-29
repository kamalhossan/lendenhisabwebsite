'use client';

/**
 * প্ল্যান পাতার চলমান অংশ (ব্রাউজারে চলে):
 * মেয়াদ বাছাই → দাম বদল, পেইড/পেইড প্লাস বাছাই, বিকাশ নম্বর কপি, দোকান কোড/TrxID দিয়ে WhatsApp মেসেজ তৈরি।
 */
import { useMemo, useState } from 'react';
import {
  DURATIONS, DEFAULT_MONTHS, BKASH_NUMBER, WHATSAPP_NUMBER, SUPPORT_EMAIL,
  FREE_FEATURES, PAID_FEATURES, PLUS_FEATURES, CUSTOM_PLAN,
} from './plans-data';

/** children = মাঝখানে দেখানোর অংশ (তুলনা টেবিল), সার্ভারেই তৈরি হয় */
export default function PlanPicker({ children }) {
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  // কোন প্ল্যান কিনবেন: 'pro' = পেইড, 'plus' = পেইড প্লাস (কার্ডের বোতামে বদলায়)
  const [tier, setTier] = useState('pro');
  const [shopCode, setShopCode] = useState('');
  const [trxId, setTrxId] = useState('');
  const [fromNumber, setFromNumber] = useState('');
  const [copied, setCopied] = useState(false);

  const dur = DURATIONS.find((d) => d.months === months);
  const tierName = tier === 'plus' ? 'পেইড প্লাস' : 'পেইড';
  // বাছা প্ল্যান ও মেয়াদের দাম (কেনার ধাপ ও মেসেজে)
  const plan = { label: dur.label, price: tier === 'plus' ? dur.plus.price : dur.price };

  // WhatsApp/ইমেইলে যে মেসেজ যাবে
  const message = useMemo(
    () =>
      [
        'আসসালামু আলাইকুম, আমি লেনদেন হিসাবের পেইড প্ল্যান নিতে চাই।',
        `প্ল্যান: ${tierName}`,
        `মেয়াদ: ${plan.label}`,
        `টাকা: ৳${plan.price}`,
        `দোকান কোড: ${shopCode.trim() || '—'}`,
        `বিকাশ TrxID: ${trxId.trim() || '—'}`,
        `যে নম্বর থেকে পাঠিয়েছি: ${fromNumber.trim() || '—'}`,
      ].join('\n'),
    [plan.label, plan.price, tierName, shopCode, trxId, fromNumber],
  );
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const mailLink = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('পেইড প্ল্যান — পেমেন্ট')}&body=${encodeURIComponent(message)}`;

  function copyNumber() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(BKASH_NUMBER).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      {/* ২. মেয়াদ বাছাই + দুই প্ল্যানের কার্ড */}
      <section className="tight">
        <div className="wrap">
          <div className="dur" role="radiogroup" aria-label="মেয়াদ বাছাই করুন">
            {DURATIONS.map((d) => (
              <button
                key={d.months}
                type="button"
                role="radio"
                aria-checked={d.months === months}
                onClick={() => setMonths(d.months)}
              >
                {d.label} {d.off && <span className="off">{d.off}</span>}
              </button>
            ))}
          </div>

          <div className="plans three">
            <div className="card plan">
              <h3>ফ্রি</h3>
              <div className="big-price">৳০ <small>সবসময়</small></div>
              <ul>{FREE_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn soft" href="/#download">ফ্রি শুরু করুন</a>
            </div>

            <div className={`card plan${tier === 'pro' ? ' pro' : ''}`}>
              <h3>পেইড <span className="tag">সবচেয়ে জনপ্রিয়</span></h3>
              <div className="big-price">৳{dur.price} <small>{dur.label}</small></div>
              <div className="per">
                মাসে ৳{dur.perMonth} {dur.save && <span className="save">{dur.save}</span>}
              </div>
              <ul>{PAID_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn" href="#pay" onClick={() => setTier('pro')}>এই প্ল্যান নিন</a>
            </div>

            <div className={`card plan${tier === 'plus' ? ' pro' : ''}`}>
              <h3>পেইড প্লাস <span className="tag">বড় ব্যবসার জন্য</span></h3>
              <div className="big-price">৳{dur.plus.price} <small>{dur.label}</small></div>
              <div className="per">
                মাসে ৳{dur.plus.perMonth} {dur.plus.save && <span className="save">{dur.plus.save}</span>}
              </div>
              <ul>{PLUS_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn" href="#pay" onClick={() => setTier('plus')}>এই প্ল্যান নিন</a>
            </div>
          </div>
          {/* কাস্টম প্ল্যান: দাম লেখা নেই, WhatsApp-এ কথা বলে ঠিক হয় */}
          <div className="card plan custom">
            <div>
              <h3>{CUSTOM_PLAN.title}</h3>
              <p className="muted">{CUSTOM_PLAN.text}</p>
            </div>
            <a
              className="btn wa"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(CUSTOM_PLAN.message)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp-এ কথা বলুন
            </a>
          </div>
          <p className="note">প্রথমে অ্যাপ থেকে ১ মাসের ফ্রি ট্রায়াল নিয়ে দেখুন। ভালো লাগলে তারপর কিনুন।</p>
        </div>
      </section>

      {/* ৩. তুলনা টেবিল */}
      {children}

      {/* ৪. কেনার তিন ধাপ */}
      <PaySteps
        plan={plan}
        tierName={tierName}
        copied={copied}
        onCopy={copyNumber}
        fields={{ shopCode, setShopCode, trxId, setTrxId, fromNumber, setFromNumber }}
        waLink={waLink}
        mailLink={mailLink}
      />
    </>
  );
}

/** বিকাশে কেনার ৩ ধাপ */
function PaySteps({ plan, tierName, copied, onCopy, fields, waLink, mailLink }) {
  return (
    <section id="pay">
      <div className="wrap">
        <div className="sec-head">
          <h2>কীভাবে কিনবেন</h2>
          <p>বিকাশে টাকা পাঠিয়ে WhatsApp-এ জানান। ২৪ ঘণ্টার মধ্যে প্ল্যান চালু হবে।</p>
        </div>

        <div className="paybox">
          <div className="card pstep">
            <span className="num">১</span>
            <div>
              <h3>বিকাশে টাকা পাঠান</h3>
              <p>বিকাশ অ্যাপে <b>Send Money</b> করে নিচের নম্বরে <b>৳{plan.price}</b> পাঠান ({tierName}, {plan.label})।</p>
              <div className="bkash">
                <span className="bk-label">বিকাশ (পার্সোনাল)</span>
                <b>{BKASH_NUMBER}</b>
                <button type="button" className="btn sm soft" onClick={onCopy}>
                  {copied ? 'কপি হয়েছে ✓' : 'কপি'}
                </button>
              </div>
            </div>
          </div>

          <div className="card pstep">
            <span className="num">২</span>
            <div>
              <h3>তথ্য লিখুন</h3>
              <p>অ্যাপের সেটিংসে আপনার দোকান কোড আছে। বিকাশের মেসেজ থেকে TrxID নিন।</p>
              <div className="form">
                <label>দোকান কোড
                  <input type="text" autoComplete="off" placeholder="যেমন: RS1234"
                    value={fields.shopCode} onChange={(e) => fields.setShopCode(e.target.value)} />
                </label>
                <label>বিকাশ TrxID
                  <input type="text" autoComplete="off" placeholder="যেমন: BHK7X2M9QP"
                    value={fields.trxId} onChange={(e) => fields.setTrxId(e.target.value)} />
                </label>
                <label>যে নম্বর থেকে পাঠালেন
                  <input type="tel" inputMode="numeric" placeholder="01XXXXXXXXX"
                    value={fields.fromNumber} onChange={(e) => fields.setFromNumber(e.target.value)} />
                </label>
              </div>
            </div>
          </div>

          <div className="card pstep">
            <span className="num">৩</span>
            <div>
              <h3>WhatsApp-এ জানান</h3>
              <p>বোতামে চাপ দিলে WhatsApp খুলবে, মেসেজ লেখা থাকবে। শুধু পাঠিয়ে দিন।</p>
              <a className="btn wa" href={waLink} target="_blank" rel="noopener noreferrer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" /></svg>
                WhatsApp-এ পাঠান
              </a>
              <p className="small muted" style={{ marginTop: 8 }}>
                WhatsApp নেই? <a href={mailLink}>ইমেইলে জানান</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
