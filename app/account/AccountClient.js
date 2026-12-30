'use client';
/**
 * আমার অ্যাকাউন্টের চলমান অংশ (ওয়েবসাইট ক্যানভাস ক১ লগইন, ক২ অ্যাকাউন্ট, ক৪ প্ল্যান কেনা)।
 * লগইন: Google (এক চাপে/বোতাম) বা ইমেইল-পাসওয়ার্ড — অ্যাপের একই অ্যাকাউন্ট। কেনা শুধু দোকানের মালিক।
 */
import { useCallback, useEffect, useState } from 'react';
import GoogleOneTap, { PENDING_KEY } from '@/components/GoogleOneTap';
import { DEFAULT_MONTHS, DEFAULT_SITE, bn, planSubLine } from '../plans/plans-data';
import { GOOGLE_CLIENT_ID, createOrder, createSmsOrder, loadAccount, submitQr, supa } from './supa';
import PayQr from '../plans/PayQr';

const PLAN_NAME = { pro: 'পেইড', plus: 'পেইড প্লাস', free: 'ফ্রি' };
const ERRORS = {
  not_owner: 'প্ল্যান নেন দোকানের মালিক। আপনি কর্মচারী হলে মালিককে জানান।',
  too_many: 'একটু পরে আবার চেষ্টা করুন।',
  not_ready: 'অনলাইনে টাকা দেওয়া এখনো চালু হয়নি। WhatsApp-এ যোগাযোগ করুন।',
  gateway: 'পেমেন্টের পাতা খোলা যায়নি। একটু পরে আবার চেষ্টা করুন।',
  login: 'আবার লগইন করুন।',
  // বাংলা QR (pay_request_submit-এর ফল)
  bad_input: 'TrxID আর মোবাইল নম্বর ঠিকমতো লিখুন।',
  dup_trx: 'এই TrxID আগেই জমা হয়েছে।',
  bad_link: 'এখন জমা দেওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
};

export function dhakaDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );
}

export default function AccountClient({ durations, limits = DEFAULT_SITE.limits }) {
  const client = supa();
  const [session, setSession] = useState(undefined); // undefined = জানা হচ্ছে
  const [acc, setAcc] = useState(null);
  const [accErr, setAccErr] = useState('');

  const [gErr, setGErr] = useState('');

  /** Google-এর টোকেন দিয়ে লগইন; সফল হলে onAuthStateChange পাতা বদলায় */
  const googleLogin = useCallback(
    async (credential, nonce) => {
      if (!client) return;
      setGErr('');
      setSession(undefined); // "লোড হচ্ছে…"
      const { data, error } = await client.auth.signInWithIdToken({
        provider: 'google',
        token: credential,
        ...(nonce ? { nonce } : {}),
      });
      if (error || !data?.session) {
        if (error) console.warn('Google লগইন:', error.message); // কারণ খুঁজতে (ব্রাউজারের Console)
        setGErr('Google দিয়ে লগইন হয়নি। আবার চেষ্টা করুন, বা অ্যাপে যে ইমেইল দিয়েছেন সেটা দিয়ে ঢুকুন।');
        setSession(null);
      } else setSession(data.session);
    },
    [client],
  );

  useEffect(() => {
    if (!client) return setSession(null);
    let pending = null;
    try {
      pending = sessionStorage.getItem(PENDING_KEY);
      if (pending) sessionStorage.removeItem(PENDING_KEY);
    } catch {
      pending = null;
    }
    if (pending) {
      let c = pending;
      let n;
      try {
        ({ c, n } = JSON.parse(pending));
      } catch {
        /* পুরোনো ধরন: শুধু টোকেন */
      }
      void googleLogin(c, n);
    }
    else
      client.auth
        .getSession()
        .then(({ data }) => setSession(data.session ?? null))
        .catch(() => setSession(null));
    const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s ?? null));
    return () => data.subscription.unsubscribe();
  }, [client, googleLogin]);

  const reload = useCallback(async () => {
    if (!session) return;
    setAccErr('');
    const r = await loadAccount(session.access_token);
    if (r?.ok) setAcc({ ...r.account, gateway: Boolean(r.gateway) });
    else setAccErr('তথ্য আনা যায়নি। পাতাটা আবার খুলুন।');
  }, [session]);

  useEffect(() => {
    if (session) void reload();
    else setAcc(null);
  }, [session, reload]);

  if (!client) {
    return (
      <Shell>
        <div className="lg-card" style={{ textAlign: 'center' }}>
          <p className="muted">অ্যাকাউন্টের পাতা এখনো চালু হয়নি। WhatsApp-এ যোগাযোগ করুন।</p>
        </div>
      </Shell>
    );
  }
  if (session === undefined) return <Shell><p className="muted" style={{ textAlign: 'center' }}>লোড হচ্ছে…</p></Shell>;
  if (!session) return <Login client={client} googleErr={gErr} onGoogle={googleLogin} />;

  return (
    <Shell>
      {accErr ? (
        <div style={{ textAlign: 'center' }}>
          <p className="pay-err">{accErr}</p>
          <button type="button" className="acc-logout" onClick={() => client.auth.signOut()}>
            লগআউট
          </button>
        </div>
      ) : !acc ? (
        <p className="muted" style={{ textAlign: 'center' }}>লোড হচ্ছে…</p>
      ) : (
        <>
          <div>
            <div className="muted small">আসসালামু আলাইকুম,</div>
            <h1 className="acc-name">{acc.name || acc.email}</h1>
            {acc.shops?.length ? (
              <div className="pay-shops">
                {acc.shops.map((s) => (
                  <span key={s.code} className="pay-shop">
                    {s.name} <span className="muted">· {s.code}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <PlanNow acc={acc} />
          {acc.owner ? (
            <BuyPlan token={session.access_token} durations={durations} limits={limits} current={acc} onDone={reload} />
          ) : (
            <div className="lg-card">
              <p style={{ margin: 0 }}>
                {acc.staff_of
                  ? `আপনি "${acc.staff_of}" দোকানের কর্মচারী — প্ল্যান নেন দোকানের মালিক।`
                  : 'এই অ্যাকাউন্টে কোনো দোকান নেই। আগে অ্যাপে খাতা খুলুন।'}
              </p>
            </div>
          )}
          {acc.owner && Array.isArray(acc.sms_packs) ? (
            <BuySms token={session.access_token} acc={acc} />
          ) : null}
          <Orders orders={acc.orders ?? []} />
          <button type="button" className="acc-logout" onClick={() => client.auth.signOut()}>
            লগআউট
          </button>
        </>
      )}
    </Shell>
  );
}

function Shell({ children }) {
  return <div className="pay acc">{children}</div>;
}

function PlanNow({ acc }) {
  const paid = (acc.plan === 'pro' || acc.plan === 'plus') && acc.until && new Date(acc.until) > new Date();
  const left = paid ? Math.ceil((new Date(acc.until) - Date.now()) / 86400000) : 0;
  return (
    <div className="lg-card">
      <div className="muted small">প্ল্যান</div>
      <div className="acc-plan">
        <b>{paid ? (acc.trial ? 'ট্রায়াল' : PLAN_NAME[acc.plan]) : 'ফ্রি'}</b>
        {paid ? <span className="acc-tag ok">চলছে</span> : null}
      </div>
      {paid ? (
        <div className="muted small">
          মেয়াদ {dhakaDate(acc.until)} পর্যন্ত ({bn(left)} দিন বাকি)
        </div>
      ) : acc.until ? (
        <div className="muted small">আগের মেয়াদ শেষ: {dhakaDate(acc.until)}</div>
      ) : null}
    </div>
  );
}

/**
 * প্ল্যান কেনা। দুই পথ (১৩ ডিসেম্বর ২০২৬, মালিকের প্রস্তাব):
 * - বাংলা QR: স্ক্যান করে দিয়ে TrxID জমা → সাথে সাথে ৩ দিনের সাময়িক প্ল্যান, যাচাই শেষে পুরো মেয়াদ
 *   (পেমেন্ট লিংকের একই নিয়ম; লগইন থাকায় আলাদা লিংক লাগে না)।
 * - অনলাইনে (PayStation): টাকা দিলেই পুরো মেয়াদ। secrets বসানো না থাকলে (acc.gateway false) দেখায় না।
 */
function BuyPlan({ token, durations, limits, current, onDone }) {
  const [plan, setPlan] = useState(current.plan === 'pro' ? 'pro' : 'plus');
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  const [method, setMethod] = useState(current.gateway ? 'gateway' : 'qr');
  const [trx, setTrx] = useState('');
  const [from, setFrom] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null); // { provisional }
  const dur = durations.find((d) => d.months === months) ?? durations[0];
  const price = plan === 'plus' ? dur.plus.price : dur.price;

  async function pay() {
    setBusy(true);
    setErr('');
    const r = await createOrder(token, plan, months);
    if (r?.ok && r.url) {
      window.location.href = r.url;
      return;
    }
    setErr(ERRORS[r?.error] ?? 'এখন হচ্ছে না। একটু পরে আবার চেষ্টা করুন।');
    setBusy(false);
  }

  async function sendQr(e) {
    e.preventDefault();
    const t = trx.replace(/[^0-9A-Za-z]/g, '').toUpperCase(); // ফাঁকা/ড্যাশ বাদ
    const f = from.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^0-9]/g, '');
    if (!/^[A-Z0-9]{6,20}$/.test(t)) return setErr('টাকা দেওয়ার মেসেজ থেকে TrxID ঠিকমতো লিখুন।');
    if (!/^(?:88)?01[3-9]\d{8}$/.test(f)) return setErr('যে নম্বর থেকে টাকা দিয়েছেন সেটা লিখুন (01XXXXXXXXX)।');
    setBusy(true);
    setErr('');
    const r = await submitQr(token, plan, months, t, f);
    setBusy(false);
    if (r?.ok) {
      setDone({ provisional: Boolean(r.provisional) });
      onDone?.(); // ওপরের "এখনকার প্ল্যান" হালনাগাদ
      return;
    }
    setErr(ERRORS[r?.error] ?? 'এখন জমা দেওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।');
  }

  if (done) {
    return (
      <div className="lg-card pay-done">
        <div className="pay-done-ic" aria-hidden="true">✓</div>
        {done.provisional ? (
          <>
            <h2>প্ল্যান চালু হয়েছে</h2>
            <p>
              আপনার {PLAN_NAME[plan]} প্ল্যান এখনই ৩ দিনের জন্য চালু। পেমেন্ট যাচাই হলে পুরো মেয়াদ ({dur.label}) বসবে আর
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
    <div className="lg-card">
      <b>{current.plan === 'free' ? 'প্ল্যান নিন' : 'মেয়াদ বাড়ান বা প্ল্যান বদলান'}</b>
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
            {d.label}{' '}
            {(plan === 'plus' ? d.plus.off : d.off) && <span className="off">{plan === 'plus' ? d.plus.off : d.off}</span>}
          </button>
        ))}
      </div>
      <div className="pay-total">
        মোট <b>৳{price}</b> <span className="muted">· {PLAN_NAME[plan]}, {dur.label}</span>
        {(plan === 'plus' ? dur.plus.sms : dur.sms) && <div className="sms-gift">{plan === 'plus' ? dur.plus.sms : dur.sms}</div>}
      </div>
      <p className="muted small" style={{ margin: '6px 0 0' }}>
        এখনকার মেয়াদ চললে নতুন মেয়াদ তার পর থেকে যোগ হবে।
      </p>

      {current.gateway ? (
        <div className="pay-plans acc-method" role="radiogroup" aria-label="যেভাবে দেবেন">
          <button type="button" role="radio" aria-checked={method === 'gateway'} onClick={() => { setMethod('gateway'); setErr(''); }}>
            <b>অনলাইনে</b>
            <span>সাথে সাথে পুরো মেয়াদ</span>
          </button>
          <button type="button" role="radio" aria-checked={method === 'qr'} onClick={() => { setMethod('qr'); setErr(''); }}>
            <b>বাংলা QR</b>
            <span>স্ক্যান করে TrxID দিন</span>
          </button>
        </div>
      ) : null}

      {method === 'gateway' ? (
        <>
          {err ? <p className="pay-err">{err}</p> : null}
          <button type="button" className="btn pay-submit" disabled={busy} onClick={pay}>
            {busy ? 'খোলা হচ্ছে…' : `পরিশোধ করুন · ৳${price}`}
          </button>
          <div className="acc-methods" aria-label="যেভাবে দেওয়া যায়">
            <span>বিকাশ</span>
            <span>নগদ</span>
            <span>রকেট</span>
            <span>উপায়</span>
            <span>কার্ড</span>
          </div>
          <p className="muted small" style={{ textAlign: 'center', margin: '6px 0 0' }}>
            PayStation-এর নিরাপদ পাতায় যাবেন
          </p>
        </>
      ) : (
        <form onSubmit={sendQr} className="acc-qr">
          <PayQr price={price} />
          <div className="form pay-fields">
            <label>
              TrxID
              <input type="text" autoComplete="off" autoCapitalize="characters" placeholder="যেমন: BHK7X2M9QP" required
                value={trx} onChange={(e) => setTrx(e.target.value.toUpperCase())} />
            </label>
            <label>
              যে নম্বর থেকে দিয়েছেন
              <input type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" required
                value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
          </div>
          {err ? <p className="pay-err">{err}</p> : null}
          <button type="submit" className="btn pay-submit" disabled={busy}>
            {busy ? 'জমা হচ্ছে…' : 'জমা দিন — প্ল্যান চালু করুন'}
          </button>
        </form>
      )}
    </div>
  );
}

/**
 * SMS কেনা (১৪ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত): অ্যাপ থেকে ক্রেতাকে SMS যায় এই ব্যালেন্স থেকে।
 * শুধু PayStation (সাথে সাথে যোগ হয়); বাংলা QR-এ SMS নয় (হাতে অনুমোদন লাগত)।
 */
function BuySms({ token, acc }) {
  const packs = acc.sms_packs;
  const [qty, setQty] = useState(packs[1]?.qty ?? packs[0]?.qty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pack = packs.find((p) => p.qty === qty) ?? packs[0];

  async function pay() {
    setBusy(true);
    setErr('');
    const r = await createSmsOrder(token, qty);
    if (r?.ok && r.url) {
      window.location.href = r.url;
      return;
    }
    setErr(ERRORS[r?.error] ?? 'এখন হচ্ছে না। একটু পরে আবার চেষ্টা করুন।');
    setBusy(false);
  }

  return (
    <div className="lg-card">
      <div className="acc-sms-head">
        <b>SMS কিনুন</b>
        <span className="acc-tag ok">ব্যালেন্স: {bn(acc.sms_balance ?? 0)}টা</span>
      </div>
      <p className="muted small" style={{ margin: '4px 0 10px' }}>
        অ্যাপের আদায় বার্তা থেকে ক্রেতার ফোনে সরাসরি SMS যাবে। বাংলায় ৭০ অক্ষরে ১টা SMS।
      </p>
      <div className="dur" role="radiogroup" aria-label="SMS প্যাক">
        {packs.map((p) => (
          <button key={p.qty} type="button" role="radio" aria-checked={p.qty === qty} onClick={() => setQty(p.qty)}>
            {bn(p.qty)}টা · ৳{bn(p.price)}
          </button>
        ))}
      </div>
      {acc.gateway ? (
        <button type="button" className="btn pay-submit" disabled={busy || !pack} onClick={pay}>
          {busy ? 'অপেক্ষা করুন…' : `৳${bn(pack?.price ?? 0)} দিয়ে কিনুন`}
        </button>
      ) : (
        <p className="muted small" style={{ margin: 0 }}>অনলাইনে টাকা দেওয়া শিগগির চালু হবে।</p>
      )}
      {err ? <p className="pay-err">{err}</p> : null}
    </div>
  );
}

function Orders({ orders }) {
  if (!orders.length) return null;
  const tag = { paid: ['ok', 'চালু হয়েছে'], pending: ['wa', 'অপেক্ষায়'], failed: ['lo', 'হয়নি'] };
  return (
    <div className="lg-card">
      <b>কেনার ইতিহাস</b>
      <div className="acc-orders">
        {orders.map((o) => {
          const [cls, text] = tag[o.status] ?? tag.pending;
          return (
            <div key={o.invoice} className="acc-order">
              <div>
                <b>
                  {o.kind === 'sms' ? `${bn(o.sms_qty)} SMS` : `${PLAN_NAME[o.plan]} · ${bn(o.months)} মাস`}
                </b>
                <div className="muted small">
                  {dhakaDate(o.created_at)} · ৳{bn(o.amount)}
                  {o.method ? ` · ${o.method}` : ''}
                </div>
              </div>
              <span className={`acc-tag ${cls}`}>{text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Login({ client, googleErr, onGoogle }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setErr('ইমেইল বা পাসওয়ার্ড মেলেনি।');
    setBusy(false);
  }

  return (
    <Shell>
      <h1 className="acc-name">আমার অ্যাকাউন্ট</h1>
      <p className="muted" style={{ margin: 0 }}>
        অ্যাপে যে অ্যাকাউন্টে আছেন, সেটা দিয়েই লগইন করুন। এখান থেকে প্ল্যান নিতে পারবেন।
      </p>
      <div className="lg-card acc-login">
        {GOOGLE_CLIENT_ID ? (
          <>
            {googleErr ? <p className="pay-err">{googleErr}</p> : null}
            <div id="g-btn" className="acc-gbtn" />
            <GoogleOneTap buttonId="g-btn" onLogin={onGoogle} />
            <div className="acc-or">অথবা ইমেইল দিয়ে</div>
          </>
        ) : null}
        <form onSubmit={submit} className="form pay-fields">
          <label>
            ইমেইল
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            পাসওয়ার্ড
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {err ? <p className="pay-err">{err}</p> : null}
          <button type="submit" className="btn pay-submit" disabled={busy}>
            {busy ? 'লগইন হচ্ছে…' : 'লগইন'}
          </button>
        </form>
        <p className="muted small" style={{ textAlign: 'center', margin: 0 }}>
          পাসওয়ার্ড ভুলে গেলে অ্যাপের লগইন পাতার "পাসওয়ার্ড ভুলে গেছেন?" থেকে নতুন করুন।
        </p>
      </div>
      <div className="lg-card">
        <span className="muted small">অ্যাকাউন্ট নেই? আগে অ্যাপ নামিয়ে খাতা খুলুন — অ্যাকাউন্ট খোলা শুধু অ্যাপে।</span>
      </div>
    </Shell>
  );
}
