import PaidClient from './PaidClient';

/**
 * PayStation থেকে ফেরার পাতা — /account/paid/?inv=<অর্ডার> (১৩ ডিসেম্বর ২০২৬; ওয়েবসাইট ক্যানভাস ক৫)।
 * এখানে কিছু বিশ্বাস করা হয় না: পাতা web-checkout-কে বলে PayStation-এ আবার যাচাই করতে, টাকা পাওয়া গেলে
 * সেখান থেকেই প্ল্যান চালু হয়।
 */
export const metadata = {
  title: 'পেমেন্টের ফল',
  robots: { index: false, follow: false },
};

export default function PaidPage() {
  return <PaidClient />;
}
