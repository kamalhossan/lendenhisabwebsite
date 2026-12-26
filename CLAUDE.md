# CLAUDE.md — লেনদেন হিসাব ওয়েবসাইট

শুধু স্থায়ী নিয়ম। **প্রতিটা পাতার বিস্তারিত সিদ্ধান্ত ও ইতিহাস `docs/history.md`-এ** (দরকারি অংশটুকু খুঁজে পড়ুন)।
লাইভ: https://www.lendenhisab.com। মালিক কামাল হোসেন; **সব উত্তর বাংলায়**। সঙ্গী: অ্যাপ (kamalhossan/lendenhisab), অ্যাডমিন প্যানেল।

## ১. কী এটা
- Next.js 15 (App Router, JavaScript, Tailwind নেই), Vercel। ডিজাইন `app/globals.css`, সবুজ `#057a55`, Noto Sans Bengali, মোবাইলে এক কলাম। **হালকা রাখা** (লো-এন্ড ফোন, ধীর নেট) — ভারী JS/অ্যানিমেশন নয়; supabase-js আগে না নামানো।
- পাতা: হোম, `/plans`, `/account` (লগইন + PayStation/বাংলা QR, SMS কেনা), `/pay/[token]`, `/h/[token]` (ক্রেতার হিসাব), `/privacy`, `/delete-account`; গুগলের খোঁজার জন্য লেখার পাতা (`/bakir-khata` ইত্যাদি, লেখা সব `app/guides-data.js`-এ); ছোট লিংক `/app`, `/fb`, `/yt` (তিনটাই Play Store), `/group` (ফেসবুক গ্রুপ), `/page` (ফেসবুক পেজ) (`next.config.mjs` › redirects — নতুন প্রচারে নতুন লিংক)।
- দাম/ছাড়/ট্রায়াল/সীমা ডেটাবেস থেকে (`app/siteInfo.js`); `plans-data.js`-এর `DEFAULT_SITE` শুধু ফেরত, অ্যাপ/অ্যাডমিনের ডিফল্টের সাথে একই।

## ২. চালানো ও ডিপ্লয়
- `npm run build` সফল + মোবাইলে যাচাই (Playwright স্ক্রিনশট) করে তবেই দেওয়া।
- কাজ সরাসরি `main`-এ (আলাদা ব্রাঞ্চের আগে জিজ্ঞেস); push → Vercel অটো ডিপ্লয়। **ছোটখাটো ঠিক করা জিজ্ঞেস ছাড়াই push, তারপর মালিককে জানানো; বড় নতুন ফিচার আগে জিজ্ঞেস।**
- README.md সবসময় মিলিয়ে রাখা; বিস্তারিত সিদ্ধান্ত `docs/history.md`-তে।

## ৩. নিরাপত্তা
- **রিপো public** — কোনো কী, পাসওয়ার্ড, অ্যাডমিন URL নয়। অ্যাডমিন প্যানেলের কোনো উল্লেখ নয়।
- env (Vercel-এ, রিপোতে নয়): `LEDGER_API_URL`, `PAY_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`।
- দাম সার্ভারে বসে, ব্রাউজার থেকে নয়।

## ৪. কনটেন্ট নিয়ম
- পেমেন্ট: PayStation (লগইন করে, সাথে সাথে চালু) আর ব্যাংক এশিয়ার বাংলা QR (`PayQr`; QR বদলালে `bangla-qr.webp` ও `.png` দুটোই)। লেখায় "বিকাশ/নগদ বা ব্যাংকের অ্যাপে স্ক্যান", "বিকাশে Send Money" নয়। অ্যাপ থেকে এই পাতাগুলোতে লিংক নয় (Play নীতি)।
- কর্মচারীর সংখ্যা সবসময় সীমা থেকে (`staffWords`/`planSubLine`), হাতে লেখা নয়; কর্মচারী শুধু পেইড প্লাসে।
- ডাউনলোড বোতাম সবসময় Google Play (হেডারেও, utm সহ)।
- গোপনীয়তা নীতিতে ব্যবসায়িক লজিক বিস্তারিত নয়; অ্যাপের `store/privacy/index.html`-এর সাথে একই।
- ফুটারে "হোসেন ল্যাবস (Hossan Labs)-এর একটি প্রোডাক্ট" রাখতে হবে (PayStation-এর শর্ত, ট্রেড লাইসেন্সের নাম)।
- `/h/` ও `/pay/`-এ WhatsApp ভাসমান বোতাম ও Google One Tap নয়; দুটো পাতা `noindex`।
- SEO: নতুন পাবলিক পাতা হলে `app/sitemap.js`-এ যোগ আর metadata-তে `alternates.canonical` (বিস্তারিত README › SEO)।
- বাংলা লেখার নিয়ম (`format.js`) অ্যাপের `formatTaka`/`dayPart`-এর সাথে মিলিয়ে। ক্যানভাস "লেনদেন হিসাব — ওয়েবসাইট ডিজাইন" মিলিয়ে রাখা।
