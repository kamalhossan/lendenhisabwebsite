import { loadLedger } from './ledger';
import { bn, payLabel, payMethodKeys, prettyPhone, taka, updatedWhen } from './format';
import { CopyButton, EntryList } from './LedgerClient';
import { ClaimList, PayClaimForm } from './PayClaim';

/**
 * ক্রেতার হিসাবের পাতা — lendenhisab.com/h/<কোড> (৩ ডিসেম্বর ২০২৬, ক্যানভাস v4 বোর্ড ৪৬–৪৭)।
 * দোকানদার অ্যাপ থেকে মেসেজে লিংক পাঠান; ক্রেতা লগইন ছাড়াই নিজের পুরো লেনদেন দেখেন (শুধু দেখা)।
 * লিংক দোকান ধরে প্রতি ক্রেতার আলাদা। ভুল বা বন্ধ লিংকে "এই লিংকটা আর চালু নেই"।
 * পাতা প্রতিবার সার্ভারে তৈরি হয় (তাজা হিসাব), সার্চ ইঞ্জিনে আসে না।
 */
export const dynamic = 'force-dynamic';

// ডাউনলোডের বোতাম → /app (Google Play-তে পাঠায়; ৪ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত)
const APP_URL = '/app';

export async function generateMetadata({ params }) {
  const { token } = await params;
  const ledger = await loadLedger(token);
  const ok = ledger && ledger !== 'error';
  return {
    // শুধু দোকানের নাম — ক্রেতার নাম বা টাকা লিংকের প্রিভিউতে যায় না
    title: ok ? `${ledger.shop_name}-এ আপনার হিসাব` : 'হিসাবের লিংক',
    description: 'দোকানের সাথে আপনার পুরো লেনদেন — লেনদেন হিসাব অ্যাপ থেকে।',
    robots: { index: false, follow: false },
    openGraph: {
      title: ok ? `${ledger.shop_name}-এ আপনার হিসাব` : 'হিসাবের লিংক',
      description: 'দোকানের সাথে আপনার পুরো লেনদেন দেখুন',
      images: ['/assets/logo-512.png'],
    },
  };
}

export default async function LedgerPage({ params }) {
  const { token } = await params;
  const ledger = await loadLedger(token);
  if (ledger === 'error') return <LedgerMessage title="এখন হিসাব দেখানো যাচ্ছে না" body="একটু পরে আবার খুলে দেখুন।" />;
  if (!ledger) {
    return (
      <LedgerMessage
        title="এই লিংকটা আর চালু নেই"
        body="দোকানদার লিংকটা বন্ধ করেছেন বা নতুন লিংক বানিয়েছেন। হিসাব দেখতে তাঁর কাছে নতুন লিংক চেয়ে নিন।"
      />
    );
  }

  const balance = Number(ledger.balance) || 0;
  const pay = payLabel(ledger.pay_methods);
  return (
    <div className="lg">
      <div className="lg-card lg-shop">
        <span className="lg-ic" aria-hidden="true">
          <StoreIcon />
        </span>
        <div className="lg-grow">
          <b className="lg-shop-name">{ledger.shop_name}</b>
          <div className="muted small">হিসাব: {ledger.customer_name}</div>
        </div>
        {ledger.shop_phone ? (
          <a className="lg-chip" href={`tel:${ledger.shop_phone}`} aria-label={`${ledger.shop_name}-এ কল করুন`}>
            <PhoneIcon /> কল
          </a>
        ) : null}
      </div>

      <div className="lg-card lg-total">
        <div className="muted lg-total-label">
          {balance > 0
            ? `${ledger.shop_name}-এর কাছে আপনার বাকি`
            : balance < 0
              ? `${ledger.shop_name}-এ আপনার অগ্রিম`
              : 'আপনার কোনো বাকি নেই'}
        </div>
        <div className={`lg-total-amt ${balance > 0 ? 'due' : 'paid'}`}>{taka(balance)}</div>
        {ledger.updated_at ? <div className="muted small">হালনাগাদ: {updatedWhen(ledger.updated_at)}</div> : null}
        <div className="lg-split">
          <div>
            মোট বাকিতে নিলেন<b>{taka(ledger.total_bill)}</b>
          </div>
          <div>
            মোট জমা দিলেন<b className="paid">{taka(ledger.total_payment)}</b>
          </div>
        </div>
      </div>

      {ledger.pay_number && pay ? (
        <div className="lg-card lg-pay">
          <b className="lg-grow">
            {pay} <span className="lg-num">{prettyPhone(ledger.pay_number)}</span>
          </b>
          <CopyButton value={ledger.pay_number} />
        </div>
      ) : null}

      {/* টাকা পাঠিয়ে দোকানদারকে জানানো (§৬১) — শুধু দোকানের বিকাশ/নগদ নম্বর থাকলে */}
      {ledger.pay_number && pay ? (
        <PayClaimForm
          token={token}
          methods={payMethodKeys(ledger.pay_methods)}
          due={balance}
          shopName={ledger.shop_name}
        />
      ) : null}
      <ClaimList claims={ledger.claims} />

      <div className="lg-head">
        <b>সব লেনদেন ({bn(ledger.entries.length)})</b>
        <span className="muted small">নতুন আগে</span>
      </div>
      {ledger.entries.length > 0 ? (
        <EntryList entries={ledger.entries} />
      ) : (
        <div className="lg-card muted" style={{ textAlign: 'center' }}>
          এখনো কোনো লেনদেন নেই
        </div>
      )}

      <AppCard />
      <p className="muted small" style={{ textAlign: 'center', margin: '4px 0 0' }}>
        হিসাবে ভুল মনে হলে {ledger.shop_name}-এর সাথে কথা বলুন।
      </p>
    </div>
  );
}

/** ভুল/বন্ধ লিংক বা সার্ভার সমস্যা (ক্যানভাস বোর্ড ৪৭খ) */
function LedgerMessage({ title, body }) {
  return (
    <div className="lg lg-msg">
      <span className="lg-ic lg-ic-big" aria-hidden="true">
        <LinkIcon />
      </span>
      <h1>{title}</h1>
      <p className="muted">{body}</p>
      <AppCard />
    </div>
  );
}

/**
 * নিচের সবুজ কার্ড — অ্যাপের প্রচার (মেসেজে অ্যাপের আলাদা লিংক যায় না, তাই এখানেই)।
 * বোতাম "আপনিও দোকান চালান? ফ্রি ডাউনলোড" → lendenhisab.com/app (৪ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত)।
 */
function AppCard() {
  return (
    <div className="lg-app">
      <b>এই হিসাব রাখা হয়েছে "লেনদেন হিসাব" অ্যাপে</b>
      <span>দোকানের বাকির খাতা — ইন্টারনেট ছাড়াও চলে।</span>
      <a className="lg-play" href={APP_URL}>
        আপনিও দোকান চালান? ফ্রি ডাউনলোড
      </a>
    </div>
  );
}

const svgProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};
function StoreIcon() {
  return (
    <svg {...svgProps} width={22} height={22}>
      <path d="M4 10l1.5-5h13L20 10" />
      <path d="M5 10v9h14v-9" />
      <path d="M10 19v-5h4v5" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg {...svgProps} width={16} height={16}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg {...svgProps} width={30} height={30}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}
