import { loadPayInfo } from './payApi';
import PayForm from './PayForm';
import { buildDurations } from '../../plans/plans-data';
import { loadSiteInfoFresh } from '../../siteInfo';

/**
 * প্ল্যানের টাকা দেওয়ার পাতা — lendenhisab.com/pay/<কোড> (৭ ডিসেম্বর ২০২৬)।
 * অ্যাডমিন প্যানেল থেকে মালিকের নামে লিংক বানিয়ে WhatsApp-এ পাঠানো হয় — অ্যাকাউন্ট লিংকেই বসানো, তাই
 * দোকানের কোড টাইপ করতে হয় না (মালিকের সিদ্ধান্ত)। প্ল্যান ও মেয়াদ বাছুন → বাংলা QR-এ টাকা দিন → TrxID দিন →
 * সাথে সাথে ৩ দিনের প্ল্যান চালু, যাচাই শেষে পুরো মেয়াদ (SQL: patch-pay-requests.sql)।
 * অ্যাপ থেকে এই পাতায় কোনো লিংক নেই (Google Play-এর পেমেন্ট নীতি)।
 */
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'প্ল্যানের টাকা দিন',
  robots: { index: false, follow: false },
};

const PLAN_NAME = { trial: 'ট্রায়াল', pro: 'পেইড', plus: 'পেইড প্লাস', free: 'ফ্রি' };

function dhakaDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(iso));
}

export default async function PayPage({ params }) {
  const { token } = await params;
  const info = await loadPayInfo(token);
  if (info === 'error') return <Msg title="এখন পাতাটা খোলা যাচ্ছে না" body="একটু পরে আবার খুলে দেখুন।" />;
  if (!info) {
    return (
      <Msg
        title="এই লিংকের মেয়াদ শেষ"
        body="টাকা দেওয়ার লিংক ৩০ দিন চলে। WhatsApp-এ আমাদের কাছে নতুন লিংক চেয়ে নিন।"
      />
    );
  }
  const shops = info.shops ?? [];
  // দাম ও ছাড় ডেটাবেস থেকে, সবসময় সর্বশেষ (জমার সময় actions.js-ও একই দাম নেয়)
  const site = await loadSiteInfoFresh();
  const durations = buildDurations(site.prices, site.smsGift);
  return (
    <div className="pay">
      <div className="lg-card pay-who">
        <div className="muted small">এই অ্যাকাউন্টের জন্য</div>
        <b className="pay-name">{info.name || shops[0]?.name || 'আপনার অ্যাকাউন্ট'}</b>
        {shops.length > 0 ? (
          <div className="pay-shops">
            {shops.map((s) => (
              <span key={s.code} className="pay-shop">
                {s.name} <span className="muted">· {s.code}</span>
              </span>
            ))}
          </div>
        ) : null}
        <div className="pay-now">
          এখন: <b>{PLAN_NAME[info.plan] ?? 'ফ্রি'}</b>
          {info.until ? <> · মেয়াদ {dhakaDate(info.until)} পর্যন্ত</> : null}
        </div>
        {info.pending > 0 ? (
          <div className="pay-pending">আগের পেমেন্ট যাচাই হচ্ছে ({info.pending}টা)। নতুন করে টাকা পাঠানোর দরকার নেই।</div>
        ) : null}
      </div>
      <PayForm token={token} durations={durations} limits={site.limits} />
    </div>
  );
}

function Msg({ title, body }) {
  return (
    <div className="pay">
      <div className="lg-card" style={{ textAlign: 'center', padding: 28 }}>
        <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>{title}</h1>
        <p className="muted" style={{ margin: 0 }}>{body}</p>
      </div>
    </div>
  );
}
