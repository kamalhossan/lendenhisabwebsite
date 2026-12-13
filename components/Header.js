import Link from 'next/link';

// হেডারের "ডাউনলোড" → সরাসরি Google Play (utm_source=website-header, কোথা থেকে ইনস্টল এল বোঝার জন্য)
const PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab&referrer=utm_source%3Dwebsite%26utm_medium%3Dheader';

/** সব পাতার উপরের মেনু। হোম পাতার অংশগুলোতে যেতে "/#..." লিংক; "ডাউনলোড" সরাসরি Google Play। */
export default function Header() {
  return (
    <header className="nav">
      <div className="wrap">
        <Link className="brand" href="/">
          <img src="/assets/logo-192.png" alt="" width="36" height="36" />
          লেনদেন হিসাব
        </Link>
        <nav className="nav-links" aria-label="প্রধান">
          <Link href="/#features">সুবিধা</Link>
          <Link href="/#how">কীভাবে চলে</Link>
          <Link href="/plans/">দাম</Link>
          <Link href="/#faq">প্রশ্ন</Link>
          {/* মোবাইলে হালকা সবুজ বোতাম (মানুষের আইকনসহ); খুব ছোট পর্দায় শুধু আইকন — নামের লেখা যেন দুই লাইনে না ভাঙে */}
          <Link className="nav-acc" href="/account/" aria-label="অ্যাকাউন্ট">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
            </svg>
            <span>অ্যাকাউন্ট</span>
          </Link>
          {/* সরাসরি Google Play (৫ ডিসেম্বর ২০২৬, মালিকের নির্দেশ) — আগে হোমের #download অংশে যেত */}
          <a className="btn sm" href={PLAY_URL} target="_blank" rel="noopener">ডাউনলোড</a>
        </nav>
      </div>
    </header>
  );
}
