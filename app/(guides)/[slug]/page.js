import Link from 'next/link';
import { GUIDES, guideBySlug, guidePath } from '../../guides-data';
import { loadSiteInfo } from '../../siteInfo';
import CopyMessage from './CopyMessage';

/** লেখার পাতা (/bakir-khata/ ইত্যাদি)। লেখা app/guides-data.js-এ; তালিকার বাইরের ঠিকানা 404। */
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: guidePath(g) },
    openGraph: { title: g.title, description: g.description, url: guidePath(g), siteName: 'লেনদেন হিসাব', locale: 'bn_BD', type: 'article', images: ['/assets/logo-512.png'] },
  };
}

/** 'লেখা' বা ['মোটা অংশ', 'লেখা'] */
const Item = ({ x }) => (Array.isArray(x) ? <><b>{x[0]}</b> {x[1]}</> : x);

/** Play Store-এর লিংক; কোন পাতা থেকে ইনস্টল এল Play Console-এ দেখা যায় (utm_medium = পাতার নাম) */
const playUrl = (slug) =>
  `https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab&referrer=${encodeURIComponent(`utm_source=website&utm_medium=${slug}`)}`;

export default async function GuidePage({ params }) {
  const g = guideBySlug((await params).slug);
  const site = await loadSiteInfo();
  const url = playUrl(g.slug);
  return (
    <>
      <section className="plans-hero">
        <div className="wrap">
          <h1>{g.h1[0]} <span className="hl">{g.h1[1]}</span></h1>
          <p className="lead">{g.lead}</p>
          <div className="cta guide-cta">
            <a className="btn" href={url} target="_blank" rel="noopener">ফ্রি ডাউনলোড</a>
            <Link className="btn soft" href="/#features">কী কী আছে দেখুন</Link>
          </div>
        </div>
      </section>

      <section className="tight">
        <div className="wrap">
          <article className="guide">
            {g.sections(site).map((s) => (
              <div className="card" key={s.h}>
                <h2>{s.h}</h2>
                {s.p ? <p>{s.p}</p> : null}
                {s.list ? <ul>{s.list.map((x, i) => <li key={i}><Item x={x} /></li>)}</ul> : null}
                {s.steps ? <ol>{s.steps.map((x, i) => <li key={i}><Item x={x} /></li>)}</ol> : null}
                {s.table ? (
                  <table>
                    <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                    <tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
                  </table>
                ) : null}
                {s.messages ? s.messages.map(([label, text]) => <CopyMessage key={label} label={label} text={text} />) : null}
                {s.after ? <p>{s.after}</p> : null}
              </div>
            ))}
          </article>
        </div>
      </section>

      <section className="alt">
        <div className="wrap">
          <div className="sec-head"><h2>সাধারণ প্রশ্ন</h2></div>
          <div className="faq">
            {g.faq(site).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="download">
            <div>
              <h2>আজই হিসাব রাখা শুরু করুন</h2>
              <p>Android ফোনের জন্য। Google Play থেকে ফ্রি ডাউনলোড করুন।</p>
            </div>
            <div className="cta"><a className="btn" href={url} target="_blank" rel="noopener">Google Play থেকে নামান</a></div>
          </div>
          <nav className="guide-more" aria-label="আরও পড়ুন">
            <b>আরও পড়ুন</b>
            {g.related.map(guideBySlug).map((x) => <Link key={x.slug} href={guidePath(x)}>{x.nav}</Link>)}
            <Link href="/lekha/">সব লেখা</Link>
            <Link href="/plans/">প্ল্যান ও দাম</Link>
          </nav>
        </div>
      </section>
    </>
  );
}
