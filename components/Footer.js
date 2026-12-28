import Link from 'next/link';
import { MAIN_GUIDES, guidePath } from '@/app/guides-data';

/** সব পাতার নিচের অংশ। */
export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        {/* প্রতিষ্ঠানের নাম — ট্রেড লাইসেন্সের নামের সাথে মিল রাখতে (PayStation-এর শর্ত, ১৪ ডিসেম্বর ২০২৬) */}
        <div className="foot-brand">
          <span>© ২০২৬ লেনদেন হিসাব</span>
          <span className="foot-owner">
            হোসেন ল্যাবস (Hossan Labs)-এর একটি প্রোডাক্ট
          </span>
        </div>
        <nav aria-label="ফুটার">
          {MAIN_GUIDES.map((g) => <Link key={g.slug} href={guidePath(g)}>{g.nav}</Link>)}
          <Link href="/lekha/">সব লেখা</Link>
          <Link href="/plans/">প্ল্যান</Link>
          <Link href="/privacy/">গোপনীয়তা নীতি</Link>
          <Link href="/delete-account/">অ্যাকাউন্ট মোছা</Link>
          <a href="mailto:support@lendenhisab.com">যোগাযোগ</a>
        </nav>
      </div>
    </footer>
  );
}
