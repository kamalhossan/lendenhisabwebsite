import GoogleOneTap from '@/components/GoogleOneTap';
import { bn, switchLines } from './plans/plans-data';
import { loadSiteInfo } from './siteInfo';
import { homeJsonLd } from './seo';

/**
 * হোম পাতা: হিরো, সুবিধা, দোকান চালানোর আরও টুল, তিন ধাপ, দাম (সংক্ষেপে → /plans/), সাধারণ প্রশ্ন, ডাউনলোড।
 * দাম, ট্রায়াল ও সীমা ডেটাবেস থেকে (app/siteInfo.js), ঘণ্টায় একবার পাতা নতুন করে তৈরি।
 */
export const revalidate = 3600;

export const metadata = { alternates: { canonical: '/' } };

export default async function Page() {
  const site = await loadSiteInfo();
  const { free, pro, plus } = site.limits;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      {/* Google-এ এক চাপে লগইন (লগইন না থাকলে কোণে ছোট পপআপ) — লগইন হলে /account */}
      <GoogleOneTap />

  <section className="hero">
    <div className="wrap">
      <div>
        <span className="eyebrow">লেনদেন হিসাব অ্যাপ · দোকানদারদের জন্য</span>
        <h1>কাগজের খাতা ছাড়ুন,<br /><span className="hl">বাকির হিসাব ফোনে রাখুন</span></h1>
        <p className="lead">লেনদেন হিসাব অ্যাপে দেখুন কোন ক্রেতার কাছে কত পাওনা, সরবরাহকারীকে কত দেনা, আজ কত বিক্রি আর আদায় হলো — সব এক জায়গায়। ইন্টারনেট না থাকলেও চলে, আর এক চাপে ক্রেতাকে WhatsApp বা imo-তে হিসাব পাঠান।</p>
        <div className="cta">
          <a className="btn" href="#download">অ্যাপ ডাউনলোড করুন</a>
          <a className="btn soft" href="#features">কী কী আছে দেখুন</a>
        </div>
        <ul className="checks">
          <li>ফ্রি শুরু</li>
          <li>ইন্টারনেট ছাড়াই চলে</li>
          <li>বাংলা ও ইংরেজি</li>
        </ul>
      </div>

      <div className="phone" role="img" aria-label="অ্যাপের হোম পর্দার নমুনা: মোট পাওনা ও ক্রেতার তালিকা">
        <div className="screen">
          <div className="sbar">
            <span className="t"><img src="/assets/logo-192.png" alt="" />রহিম স্টোর</span>
            <span className="sync">● সিংক ✓</span>
          </div>
          <div className="total"><small>মোট পাওনা</small><b>৳৪৫,৮২০</b><small>৩২ জন ক্রেতা</small></div>
          <div className="prow"><span className="av">ক</span><span className="n"><b>করিম মিয়া</b><span>আজ · বাকি যোগ</span></span><span className="amt due">৳১২,৫০০</span></div>
          <div className="prow"><span className="av">স</span><span className="n"><b>সালমা বেগম</b><span>গতকাল · জমা</span></span><span className="amt due">৳৩,২০০</span></div>
          <div className="prow"><span className="av">জ</span><span className="n"><b>জাহিদ হাসান</b><span>২ দিন আগে · জমা</span></span><span className="amt paid">অগ্রিম ৳৫০০</span></div>
          <div className="prow"><span className="av">র</span><span className="n"><b>রফিক ট্রেডার্স</b><span>সরবরাহকারী</span></span><span className="amt due">৳৮,৭৫০</span></div>
          <div className="pbtn">+ নতুন ক্রেতা যোগ করুন</div>
        </div>
      </div>
    </div>
  </section>

  <section className="alt" id="features">
    <div className="wrap">
      <div className="sec-head">
        <h2>দোকানের হিসাবের যা যা লাগে</h2>
        <p>লেনদেনে শুধু টাকার অঙ্ক — পণ্যের ঝামেলা নেই। চাইলে স্টক আর দৈনিক হিসাবও রাখুন। সহজ, দ্রুত, বাংলায়।</p>
      </div>
      <div className="grid">
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5a7 7 0 0 1 14 0" /><path d="M8.5 15.5a3.5 3.5 0 0 1 7 0" /><circle cx="12" cy="19" r="1" /><path d="M3 3l18 18" /></svg></div>
          <h3>ইন্টারনেট ছাড়াই চলে</h3>
          <p>সব হিসাব আগে ফোনে থাকে। নেট না থাকলেও এন্ট্রি দিন, পরে নিজে থেকে সিংক হবে।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4v16M7 4L3.5 7.5M7 4l3.5 3.5M17 20V4M17 20l-3.5-3.5M17 20l3.5-3.5" /></svg></div>
          <h3>বাকি ও জমা এক জায়গায়</h3>
          <p>ক্রেতা ও সরবরাহকারী আলাদা। বাকি, জমা, অগ্রিম — প্রতিটি এন্ট্রিতে তারিখ ও সময়, চাইলে ছবি বা ফাইল। টাকার ঘরেই ক্যালকুলেটর।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" /></svg></div>
          <h3>WhatsApp-এ হিসাব পাঠান</h3>
          <p>এন্ট্রির পর এক চাপে ক্রেতাকে WhatsApp, imo বা SMS-এ বাকির হিসাব। বাকি থাকা অনেককে একসাথে আদায় বার্তা — ভদ্র বা জরুরি।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg></div>
          <h3>পরিশোধের রিমাইন্ডার</h3>
          <p>ক্রেতা কবে টাকা দেবেন লিখে রাখুন; সেদিন ফোনে মনে করিয়ে দেবে। দেরি হলে আলাদা করে দেখায়।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="4" height="9" rx="1" /><rect x="10" y="4" width="4" height="16" rx="1" /><rect x="16" y="8" width="4" height="12" rx="1" /></svg></div>
          <h3>প্রতিবেদন ও স্টেটমেন্ট</h3>
          <p>মোট বাকি, আজকের আদায়, গত ৭ দিন, কার বাকি পুরোনো। ক্রেতার স্টেটমেন্ট PDF করে পাঠান।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.5 0 4.5 1.7 4.5 4.5" /></svg></div>
          <h3>কর্মচারী ও একাধিক দোকান</h3>
          <p>কর্মচারীকে আলাদা লগইন দিন, কে কোন এন্ট্রি লিখেছেন দেখুন, কে কী করতে পারবেন ঠিক করে দিন। কয়েকটি দোকানের হিসাব আলাদা রাখুন।</p>
        </div>
      </div>
    </div>
  </section>

  {/* দোকান চালানোর আরও টুল (১৩ ডিসেম্বর ২০২৬): অ্যাপের নতুন সব ফিচার — সব প্ল্যানে আছে */}
  <section id="tools">
    <div className="wrap">
      <div className="sec-head">
        <h2>দোকান চালানোর আরও টুল</h2>
        <p>বাকির খাতার বাইরেও দোকানের রোজকার কাজ — সব একই অ্যাপে, ফ্রি প্ল্যানেও।</p>
      </div>
      <div className="grid four">
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v.01M18 14.5v.01" /></svg></div>
          <h3>দৈনিক হিসাব</h3>
          <p>রাতে ক্যাশ বাক্সের টাকা গুনে লিখুন — আজ কত বিক্রি হলো অ্যাপ নিজে বের করে। সারাদিনের খরচ লিখে রাখুন, মাস শেষে মোট বিক্রি ও খরচ এক পাতায়।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12.4a1.5 1.5 0 001.5 1.1h8.8a1.5 1.5 0 001.5-1.1L21 8H6" /></svg></div>
          <h3>মাল কেনার হিসাব</h3>
          <p>নগদে বা বাকিতে কত টাকার মাল কিনলেন, কার কাছ থেকে — দিনে ও মাসে দেখুন। বাকিতে কিনলে সরবরাহকারীর দেনায় নিজে যোগ হয়।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8" /></svg></div>
          <h3>স্টকের হিসাব</h3>
          <p>কোন মাল কতটা আছে, কত দামে কেনা। মাল এলে তুলুন, মাঝে মাঝে গুনে মিলিয়ে নিন। কম পড়লে সকালে ফোনে খবর।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12l2 2 4-4" /></svg></div>
          <h3>কেনার তালিকা ও অর্ডার</h3>
          <p>কী কী কিনতে হবে লিখে রাখুন, সরবরাহকারীকে এক চাপে অর্ডারের মেসেজ পাঠান। মাল এলে তালিকা থেকেই স্টকে তুলুন।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" /></svg></div>
          <h3>কাজের খাতা</h3>
          <p>নিজের বা কর্মচারীর কাজ লিখে দিন, সময়মতো রিমাইন্ডার। কাজ শেষ হলে মালিকের ফোনে খবর।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z" /><path d="M4 17a3 3 0 0 1 3-3h12" /><path d="M9 8h6" /></svg></div>
          <h3>পুরোনো খাতা একসাথে তোলা</h3>
          <p>কাগজের খাতার সবার বাকি এক পাতায় তুলে ফেলুন — ফোনবুক থেকে নাম বাছুন, পাশে টাকা লিখুন। একজন একজন করে যোগ করতে হয় না।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg></div>
          <h3>ক্রেতার হিসাবের লিংক</h3>
          <p>মেসেজের সাথে একটা লিংক যায় — খুলে ক্রেতা লগইন ছাড়াই নিজের পুরো হিসাব দেখেন। চাইলে যেকোনো সময় লিংক বন্ধ করুন।</p>
        </div>
        <div className="card">
          <div className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="7" height="16" rx="1.5" /><path d="M10 9h4M10 15h4" /></svg></div>
          <h3>লেনদেন হিসাবে সংযোগ</h3>
          <p>অন্য দোকানও এই অ্যাপ চালালে আপনার এন্ট্রির খবর তাদের খাতায় যায় — এক চাপে হিসাব মিলিয়ে নেয়, ভুল হলে জানায়।</p>
        </div>
      </div>
    </div>
  </section>

  <section className="alt" id="how">
    <div className="wrap">
      <div className="sec-head">
        <h2>তিন ধাপে শুরু</h2>
        <p>Google বা ইমেইলে ঢুকুন — হিসাব নিজে থেকে ব্যাকআপ হতে থাকে।</p>
      </div>
      <div className="steps">
        <div className="card step">
          <h3>ক্রেতা যোগ করুন</h3>
          <p>নাম আর মোবাইল নম্বর লিখুন, অথবা ফোনবুক থেকে বেছে নিন। কাগজের খাতা থাকলে সবার বাকি একসাথে তুলুন।</p>
        </div>
        <div className="card step">
          <h3>বাকি বা জমা লিখুন</h3>
          <p>টাকার অঙ্ক দিয়ে সংরক্ষণ করুন। চাইলে সঙ্গে সঙ্গে ক্রেতাকে মেসেজ পাঠান।</p>
        </div>
        <div className="card step">
          <h3>হিসাব থাকুক নিরাপদ</h3>
          <p>সব হিসাব নিজে থেকে সার্ভারে ব্যাকআপ হয়। ফোন হারালেও নতুন ফোনে একই অ্যাকাউন্টে ঢুকলে সব ফিরে পাবেন।</p>
        </div>
      </div>
    </div>
  </section>

  <section id="pricing">
    <div className="wrap">
      <div className="sec-head">
        <h2>দাম</h2>
        <p>ছোট দোকানের জন্য ফ্রি। ব্যবসা বড় হলে পেইড প্ল্যান — আগে {bn(site.trialDays)} দিন ফ্রি ট্রায়াল নিয়ে দেখুন।</p>
      </div>
      <div className="plans">
        <div className="card plan">
          <h3>ফ্রি</h3>
          <div className="price">সবসময় ফ্রি</div>
          <ul>
            <li>{free.customers === null ? 'যত খুশি' : `${bn(free.customers)} জন পর্যন্ত`} ক্রেতা ও সরবরাহকারী</li>
            <li>{bn(free.shops ?? 1)}টি দোকান</li>
            <li>বাকি, জমা, আদায় বার্তা, রিমাইন্ডার</li>
            <li>দৈনিক হিসাব, মাল কেনা, স্টক, কাজের খাতা</li>
            <li>প্রতিবেদন ও মাসের হিসাব</li>
            {switchLines(site.features.free).map((x) => <li key={x}>{x}</li>)}
            <li>ইন্টারনেট ছাড়া চলে, নেট এলে সিংক</li>
          </ul>
          <a className="btn soft" href="#download">ফ্রি শুরু করুন</a>
        </div>
        <div className="card plan pro">
          <h3>পেইড <span className="tag">ব্যবসার জন্য</span></h3>
          <div className="from">মাসে মাত্র <b>৳{bn(site.prices.pro.monthly)}</b> থেকে</div>
          <ul>
            <li>যত খুশি ক্রেতা ও সরবরাহকারী</li>
            {pro.staff === 0 ? null : <li>{pro.staff === null ? 'যত খুশি' : `${bn(pro.staff)} জন`} কর্মচারীর আলাদা লগইন</li>}
            {switchLines(site.features.pro, site.features.free).map((x) => <li key={x}>{x}</li>)}
            <li>এন্ট্রিতে একাধিক ছবি ও ফাইল</li>
            <li>ফ্রি প্ল্যানের সব সুবিধা</li>
            <li><b>পেইড প্লাসে</b> {plus.shops === null ? 'যত খুশি' : `${bn(plus.shops)}টি`} দোকান ও {plus.staff === null ? 'যত খুশি' : `${bn(plus.staff)} জন`} কর্মচারী{!site.features.pro.autoBackup && site.features.plus.autoBackup ? ', সাথে অটো ব্যাকআপ' : ''} (মাসে ৳{bn(site.prices.plus.monthly)} থেকে)</li>
          </ul>
          <a className="btn" href="/plans/">প্ল্যান ও দাম দেখুন</a>
        </div>
      </div>
    </div>
  </section>

  <section className="alt" id="faq">
    <div className="wrap">
      <div className="sec-head">
        <h2>সাধারণ প্রশ্ন</h2>
      </div>
      <div className="faq">
        <details>
          <summary>লেনদেন হিসাব অ্যাপ কী?</summary>
          <p>লেনদেন হিসাব (Lenden Hisab) বাংলাদেশের দোকানদারদের জন্য বানানো বাংলা অ্যাপ। কাগজের বাকির খাতার বদলে ফোনে ক্রেতার বাকি ও জমা, সরবরাহকারীর দেনা, রোজকার বিক্রি, খরচ আর স্টকের হিসাব রাখা যায়। Google Play থেকে ফ্রি নামানো যায়।</p>
        </details>
        <details>
          <summary>ইন্টারনেট ছাড়া কি সত্যিই চলে?</summary>
          <p>হ্যাঁ। সব হিসাব আগে আপনার ফোনেই থাকে, তাই নেট ছাড়াই এন্ট্রি দেওয়া, হিসাব দেখা সব করা যায়। নেট এলে নিজে থেকে সার্ভারে চলে যায়।</p>
        </details>
        <details>
          <summary>ফোন হারালে বা বদলালে কি হিসাব হারাবে?</summary>
          <p>হারাবে না — হিসাব নিজে থেকে সার্ভারে ব্যাকআপ হয়। নতুন ফোনে একই Google বা ইমেইল অ্যাকাউন্টে ঢুকলেই সব ফিরে আসে। {site.features.free.backupPdf ? 'চাইলে' : 'পেইড প্ল্যানে'} দোকানের পুরো ব্যাকআপ PDF করে ফোনেও রাখতে পারেন।</p>
        </details>
        <details>
          <summary>ভুল এন্ট্রি দিলে কী করব?</summary>
          <p>এন্ট্রি মোছা যায় না, কিন্তু ৪ অঙ্কের লেনদেন PIN দিয়ে বাতিল বা সংশোধন করা যায়। এতে হিসাবে কোনো কারচুপির সুযোগ থাকে না, আর কী বদলেছে তা পরেও দেখা যায়।</p>
        </details>
        <details>
          <summary>কর্মচারী কি আমার সব হিসাব বদলাতে পারবে?</summary>
          <p>কর্মচারী এন্ট্রি দিতে পারেন, কিন্তু বাতিল করতে চাইলে মালিকের কাছে অনুরোধ পাঠাতে হয়। কোন এন্ট্রি কে লিখেছেন তাও দেখা যায়। স্টক, দিনের হিসাব, আদায় বার্তা — কোন কাজ কর্মচারী করতে পারবেন মালিক ঠিক করেন, আর যেকোনো সময় কর্মচারী সরাতে পারেন।</p>
        </details>
        <details>
          <summary>ক্রেতা কি নিজের হিসাব দেখতে পারবেন?</summary>
          <p>হ্যাঁ। WhatsApp বা imo-তে পাঠানো মেসেজে একটা লিংক থাকে — খুললে ক্রেতা লগইন ছাড়াই নিজের পুরো হিসাব দেখেন। ক্রেতার প্রোফাইল থেকে যেকোনো সময় লিংক বন্ধ করা যায়।</p>
        </details>
        <details>
          <summary>আমার তথ্য কি নিরাপদ?</summary>
          <p>আপনার দোকানের হিসাব শুধু আপনি আর আপনার কর্মচারীরা দেখতে পান। আমরা কারো তথ্য বিক্রি করি না, বিজ্ঞাপনও নেই। বিস্তারিত <a href="/privacy/">গোপনীয়তা নীতি</a> ও <a href="/delete-account/">অ্যাকাউন্ট মোছা</a> পাতায়।</p>
        </details>
        <details>
          <summary>ইমেইল বা পাসওয়ার্ড ভুলে গেলে?</summary>
          <p>ইমেইল মনে থাকলে ইমেইলে কোড নিয়ে নতুন পাসওয়ার্ড দিন। ইমেইল মনে না থাকলে অ্যাপে আগে থেকে দেওয়া মোবাইল নম্বর দিয়ে অ্যাকাউন্ট খুঁজে পাসওয়ার্ড বদলাতে পারবেন।</p>
        </details>
      </div>
    </div>
  </section>

  <section id="download" style={{ paddingTop: '8px' }}>
    <div className="wrap">
      <div className="download">
        <div>
          <h2>আজই হিসাব রাখা শুরু করুন</h2>
          <p>Android ফোনের জন্য। Google Play থেকে ফ্রি ডাউনলোড করুন।</p>
        </div>
        <div className="cta">
          <a className="btn" href="https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab" target="_blank" rel="noopener">Google Play থেকে ডাউনলোড করুন</a>
        </div>
      </div>
    </div>
  </section>


    </>
  );
}
