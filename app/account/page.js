import AccountClient from './AccountClient';
import { buildDurations } from '../plans/plans-data';
import { loadSiteInfo } from '../siteInfo';

/**
 * আমার অ্যাকাউন্ট — lendenhisab.com/account (১৩ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত; ওয়েবসাইট ক্যানভাস ক১–ক৫)।
 * অ্যাপের একই অ্যাকাউন্টে লগইন (Google বা ইমেইল) → প্ল্যান দেখা ও কেনা (PayStation)। অ্যাকাউন্ট খোলা শুধু অ্যাপে।
 * অ্যাপ থেকে এই পাতার কোনো লিংক নেই (Google Play-এর পেমেন্ট নীতি)। SMS কেনা পরে (MiMSMS ঠিক হলে)।
 * দাম ডেটাবেস থেকে (siteInfo, ঘণ্টায় একবার); টাকার অঙ্ক কেনার সময় সার্ভার আবার নিজে বসায়।
 */
export const revalidate = 3600;

export const metadata = {
  title: 'আমার অ্যাকাউন্ট',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const site = await loadSiteInfo();
  return <AccountClient durations={buildDurations(site.prices, site.smsGift)} limits={site.limits} />;
}
