/**
 * Next.js কনফিগ — লেনদেন হিসাব ওয়েবসাইট
 * - trailingSlash: পুরোনো ঠিকানা (/privacy/, /plans/) যেমন ছিল তেমনই থাকে, তাই Play Console-এর লিংক ভাঙে না।
 * - headers: আগের vercel.json-এর নিরাপত্তা হেডার আর /assets-এর ৭ দিনের, /banners-এর ৩০ দিনের ক্যাশ।
 */
const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
      {
        // নোটিফিকেশনের ব্যানার: একই নামে ছবি বদলায় না, তাই ৩০ দিন ফোনে জমা থাকে (কম ডেটা)
        source: "/banners/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/app",
        destination:
          "https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab&referrer=utm_source%3Dwhatsapp%26utm_medium%3Dmessage",
        permanent: false,
      },
      {
        // ইউটিউবের প্রোমোশন/বিজ্ঞাপন — Play Console-এ install-এর উৎস আলাদা দেখতে (১৪ ডিসেম্বর ২০২৬)
        source: "/yt",
        destination:
          "https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab&referrer=utm_source%3Dyoutube%26utm_medium%3Dpromotion",
        permanent: false,
      },
      {
        source: "/fb",
        destination:
          "https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab&referrer=utm_source%3Dfacebook%26utm_medium%3Dpage",
        permanent: false,
      },
      {
        // ব্যবহারকারীদের ফেসবুক গ্রুপ — অ্যাপের সেটিংস ও সাহায্য পাতা থেকে (২৬ ডিসেম্বর ২০২৬)
        source: "/group",
        destination: "https://www.facebook.com/groups/1490554413266676",
        permanent: false,
      },
      {
        // ফেসবুক পেজ (/fb নয়: ওটা Play Store-এ যায়)
        source: "/page",
        destination: "https://www.facebook.com/lendenhisab/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
