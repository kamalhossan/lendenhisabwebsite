/**
 * বাংলা QR (ব্যাংক এশিয়া, ৭ ডিসেম্বর ২০২৬ থেকে — আগের পার্সোনাল বিকাশ নম্বরের বদলে; মালিকের নির্দেশ)।
 * /plans আর /pay/<কোড> দুই পাতায় একই কার্ড। বিকাশ, নগদ বা ব্যাংকের অ্যাপের "স্ক্যান" দিয়ে টাকা দেওয়া যায়।
 * দোকানদার সাধারণত এই ফোনেই পাতা খোলেন, তাই "QR সেভ করুন" — সেভ করা ছবি অ্যাপের স্ক্যানে গ্যালারি থেকে বাছা যায়।
 * দেখানো ছবি webp (হালকা), সেভের ছবি png (সব অ্যাপের গ্যালারি-স্ক্যান খোলে)।
 */
import { PAY_QR } from './plans-data';

export default function PayQr({ price }) {
  return (
    <div className="payqr">
      <img src={PAY_QR.image} alt={`বাংলা QR — ${PAY_QR.merchant}`} width="280" height="392" loading="lazy" />
      <div className="payqr-side">
        <p>
          বিকাশ, নগদ বা ব্যাংকের অ্যাপে <b>স্ক্যান</b> করে <b>৳{price}</b> দিন।
        </p>
        <p className="small muted">
          এই ফোনেই খুলেছেন? QR সেভ করুন, তারপর অ্যাপের স্ক্যানে গ্যালারি থেকে ছবিটা বাছুন।
        </p>
        <a className="btn sm soft" href={PAY_QR.download} download="lendenhisab-bangla-qr.png">
          QR সেভ করুন
        </a>
        <p className="small muted" style={{ margin: '8px 0 0' }}>
          নাম দেখাবে: <b>{PAY_QR.merchant}</b>
        </p>
      </div>
    </div>
  );
}
