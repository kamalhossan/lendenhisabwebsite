'use client';

/**
 * প্ল্যান পাতার চলমান অংশ (ব্রাউজারে চলে):
 * মেয়াদ বাছাই → দাম বদল, পেইড/পেইড প্লাস বাছাই, বাংলা QR, দোকান কোড/TrxID দিয়ে WhatsApp মেসেজ তৈরি।
 */
import { useMemo, useState } from 'react';
import PayQr from './PayQr';
import { bn, DEFAULT_MONTHS, WHATSAPP_NUMBER, SUPPORT_EMAIL } from './plans-data';

/**
 * children = মাঝখানে দেখানোর অংশ (তুলনা টেবিল), সার্ভারেই তৈরি হয়।
 * durations/features/custom/trialDays সার্ভার থেকে আসে (ডেটাবেসের দাম, ছাড় ও সীমা — app/siteInfo.js)।
 */
export default function PlanPicker({ children, durations, features, custom, trialDays }) {
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  // কোন প্ল্যান কিনবেন: 'pro' = পেইড, 'plus' = পেইড প্লাস (কার্ডের বোতামে বদলায়)
  const [tier, setTier] = useState('pro');
  const [shopCode, setShopCode] = useState('');
  const [trxId, setTrxId] = useState('');
  const [fromNumber, setFromNumber] = useState('');

  const dur = durations.find((d) => d.months === months) ?? durations[0];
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
        `TrxID: ${trxId.trim() || '—'}`,
        `যে নম্বর থেকে পাঠিয়েছি: ${fromNumber.trim() || '—'}`,
      ].join('\n'),
    [plan.label, plan.price, tierName, shopCode, trxId, fromNumber],
  );
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const mailLink = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('পেইড প্ল্যান — পেমেন্ট')}&body=${encodeURIComponent(message)}`;


  return (
    <>
      {/* ২. মেয়াদ বাছাই + দুই প্ল্যানের কার্ড */}
      <section className="tight">
        <div className="wrap">
          <div className="dur" role="radiogroup" aria-label="মেয়াদ বাছাই করুন">
            {durations.map((d) => (
              <button
                key={d.months}
                type="button"
                role="radio"
                aria-checked={d.months === months}
                onClick={() => setMonths(d.months)}
              >
                {d.label} {(tier === 'plus' ? d.plus.off : d.off) && <span className="off">{tier === 'plus' ? d.plus.off : d.off}</span>}
              </button>
            ))}
          </div>

          <div className="plans three">
            <div className="card plan">
              <h3>ফ্রি</h3>
              <div className="big-price">৳০ <small>সবসময়</small></div>
              <ul>{features.free.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn soft" href="/#download">ফ্রি শুরু করুন</a>
            </div>

            <div className={`card plan${tier === 'pro' ? ' pro' : ''}`}>
              <h3>পেইড <span className="tag">সবচেয়ে জনপ্রিয়</span></h3>
              <div className="big-price">৳{dur.price} <small>{dur.label}</small></div>
              <div className="per">
                মাসে ৳{dur.perMonth} {dur.save && <span className="save">{dur.save}</span>}
                {dur.sms && <div className="sms-gift">{dur.sms}</div>}
              </div>
              <ul>{features.paid.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn" href="#pay" onClick={() => setTier('pro')}>এই প্ল্যান নিন</a>
            </div>

            <div className={`card plan${tier === 'plus' ? ' pro' : ''}`}>
              <h3>পেইড প্লাস <span className="tag">বড় ব্যবসার জন্য</span></h3>
              <div className="big-price">৳{dur.plus.price} <small>{dur.label}</small></div>
              <div className="per">
                মাসে ৳{dur.plus.perMonth} {dur.plus.save && <span className="save">{dur.plus.save}</span>}
                {dur.plus.sms && <div className="sms-gift">{dur.plus.sms}</div>}
              </div>
              <ul>{features.plus.map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn" href="#pay" onClick={() => setTier('plus')}>এই প্ল্যান নিন</a>
            </div>
          </div>
          {/* কাস্টম প্ল্যান: দাম লেখা নেই, WhatsApp-এ কথা বলে ঠিক হয় */}
          <div className="card plan custom">
            <div>
              <h3>{custom.title}</h3>
              <p className="muted">{custom.text}</p>
            </div>
            <a
              className="btn wa"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(custom.message)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp-এ কথা বলুন
            </a>
          </div>
          <p className="note">প্রথমে অ্যাপ থেকে {bn(trialDays)} দিনের ফ্রি ট্রায়াল নিয়ে দেখুন। ভালো লাগলে তারপর কিনুন।</p>
        </div>
      </section>

      {/* ৩. তুলনা টেবিল */}
      {children}

      {/* ৪. কেনার তিন ধাপ */}
      <PaySteps
        plan={plan}
        tierName={tierName}
        fields={{ shopCode, setShopCode, trxId, setTrxId, fromNumber, setFromNumber }}
        waLink={waLink}
        mailLink={mailLink}
      />
    </>
  );
}

/** বাংলা QR-এ কেনার ৩ ধাপ */
function PaySteps({ plan, tierName, fields, waLink, mailLink }) {
  return (
    <section id="pay">
      <div className="wrap">
        <div className="sec-head">
          <h2>কীভাবে কিনবেন</h2>
          <p>QR স্ক্যান করে টাকা দিয়ে WhatsApp-এ জানান। ২৪ ঘণ্টার মধ্যে প্ল্যান চালু হবে।</p>
        </div>

        <div className="paybox">
          <div className="card pstep">
            <span className="num">১</span>
            <div>
              <h3>QR স্ক্যান করে টাকা দিন</h3>
              <p>{tierName}, {plan.label} — <b>৳{plan.price}</b></p>
              <PayQr price={plan.price} />
            </div>
          </div>

          <div className="card pstep">
            <span className="num">২</span>
            <div>
              <h3>তথ্য লিখুন</h3>
              <p>অ্যাপের সেটিংসে আপনার দোকান কোড আছে। টাকা দেওয়ার পরের মেসেজ বা রসিদ থেকে TrxID নিন।</p>
              <div className="form">
                <label>দোকান কোড
                  <input type="text" autoComplete="off" placeholder="যেমন: RS1234"
                    value={fields.shopCode} onChange={(e) => fields.setShopCode(e.target.value)} />
                </label>
                <label>TrxID
                  <input type="text" autoComplete="off" placeholder="যেমন: BHK7X2M9QP"
                    value={fields.trxId} onChange={(e) => fields.setTrxId(e.target.value)} />
                </label>
                <label>আপনার মোবাইল নম্বর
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
