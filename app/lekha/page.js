import Link from 'next/link';
import { GUIDES, guidePath } from '../guides-data';

export const metadata = {
  title: 'দোকানের হিসাব নিয়ে সব লেখা',
  description: 'বাকি আদায়, লাভ, খরচ, স্টক, মাল কেনা, কর্মচারীর বেতন: দোকান চালানোর হিসাব রাখার সহজ নিয়ম, উদাহরণ ও মেসেজের নমুনা, বাংলায়।',
  alternates: { canonical: '/lekha/' },
};

/** সব লেখার তালিকা (ফুটারের "সব লেখা") */
export default function AllGuides() {
  return (
    <>
      <section className="plans-hero">
        <div className="wrap">
          <h1>দোকানের হিসাব <span className="hl">সহজ করে</span></h1>
          <p className="lead">যেকোনো দোকানের কাজে লাগে এমন নিয়ম, উদাহরণ আর মেসেজের নমুনা।</p>
        </div>
      </section>
      <section className="tight">
        <div className="wrap">
          <div className="grid">
            {GUIDES.map((g) => (
              <Link className="card guide-link" key={g.slug} href={guidePath(g)}>
                <h2>{g.nav}</h2>
                <p>{g.lead}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
