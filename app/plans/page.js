import GoogleOneTap from "@/components/GoogleOneTap";
import PlanPicker from "./PlanPicker";
import { bn, buildDurations, compareRows, customPlan, planFaq, planFeatures } from "./plans-data";
import { loadSiteInfo, SITE_REVALIDATE } from "../siteInfo";

/**
 * প্ল্যান ও দাম পাতা (/plans/)।
 * ⚠ Play Store-এর অ্যাপ থেকে এই পাতার লিংক দেওয়া যাবে না (Play payments policy) —
 *    ইউজারকে ফেসবুক/WhatsApp/ফোনে জানাতে হবে।
 */
// দাম/ছাড়/ট্রায়াল/সীমা ডেটাবেস থেকে, ঘণ্টায় একবার পাতা নতুন করে তৈরি (app/siteInfo.js)
export const revalidate = 3600;
void SITE_REVALIDATE;

export async function generateMetadata() {
  const site = await loadSiteInfo();
  const from = bn(site.prices.pro.monthly);
  return {
    title: "প্ল্যান ও দাম",
    alternates: { canonical: "/plans/" },
    description: `লেনদেন হিসাবের ফ্রি, পেইড ও পেইড প্লাস প্ল্যান। পেইড মাসে ৳${from} থেকে — যত খুশি ক্রেতা, স্টেটমেন্ট ও ব্যাকআপ PDF; পেইড প্লাসে বেশি দোকান, কর্মচারী ও অটো ব্যাকআপ। বাংলা QR-এ টাকা দিন।`,
    openGraph: {
      title: "প্ল্যান ও দাম — লেনদেন হিসাব",
      description: `পেইড প্ল্যান মাসে ৳${from} থেকে। ${bn(site.trialDays)} দিন ফ্রি ট্রায়াল।`,
      images: ["/assets/logo-512.png"],
    },
  };
}

export default async function PlansPage() {
  const site = await loadSiteInfo();
  const durations = buildDurations(site.prices, site.smsGift);
  return (
    <>
      {/* Google-এ এক চাপে লগইন (লগইন না থাকলে কোণে ছোট পপআপ) — লগইন হলে /account */}
      <GoogleOneTap />
      {/* ১. শিরোনাম */}
      <section className="plans-hero">
        <div className="wrap">
          <span className="eyebrow">{bn(site.trialDays)} দিন ফ্রি ট্রায়াল</span>
          <h1>
            আপনার দোকানের জন্য <span className="hl">সহজ প্ল্যান</span>
          </h1>
          <p className="lead">
            ছোট দোকানের জন্য সবসময় ফ্রি। ব্যবসা বড় হলে পেইড প্ল্যান — মাসে
            মাত্র ৳{bn(site.prices.pro.monthly)} থেকে।
          </p>
        </div>
      </section>

      <PlanPicker
        durations={durations}
        features={planFeatures(site)}
        custom={customPlan(site)}
        trialDays={site.trialDays}
      >
        <section className="alt">
          <div className="wrap">
            <div className="sec-head">
              <h2>তিন প্ল্যানের পার্থক্য</h2>
            </div>
            <div className="compare card">
              <div className="crow head">
                <span>সুবিধা</span>
                <span>ফ্রি</span>
                <span>পেইড</span>
                <span>পেইড প্লাস</span>
              </div>
              {compareRows(site).map(([name, free, paid, plus]) => (
                <div className="crow" key={name}>
                  <span>{name}</span>
                  <span className={free === "—" ? "n" : undefined}>{free}</span>
                  <span className={paid === "—" ? "n" : "y"}>{paid}</span>
                  <span className={plus === "—" ? "n" : "y"}>{plus}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </PlanPicker>

      {/* ৫. প্ল্যান নিয়ে প্রশ্ন */}
      <section className="alt" id="plan-faq">
        <div className="wrap">
          <div className="sec-head">
            <h2>প্ল্যান নিয়ে প্রশ্ন</h2>
          </div>
          <div className="faq">
            {planFaq(site).map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
