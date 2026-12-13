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
          <Link className="nav-acc" href="/account/">অ্যাকাউন্ট</Link>
          {/* সরাসরি Google Play (৫ ডিসেম্বর ২০২৬, মালিকের নির্দেশ) — আগে হোমের #download অংশে যেত */}
          <a className="btn sm" href={PLAY_URL} target="_blank" rel="noopener">ডাউনলোড</a>
        </nav>
      </div>
    </header>
  );
}
