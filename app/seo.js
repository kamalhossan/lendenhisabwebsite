/** SEO-র সাধারণ তথ্য: সাইটের মূল ঠিকানা আর Google-কে অ্যাপের পরিচয় (schema.org JSON-LD)। */
export const SITE_URL = 'https://www.lendenhisab.com';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.kamalhossan.lendenhisab';

/** হোম পাতায় বসে: সাইটের নাম (বাংলা ও ইংরেজি বানান), প্রতিষ্ঠান, অ্যাপ। রেটিং নেই — সত্যিকারের সংখ্যা ছাড়া দেওয়া যাবে না। */
export const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'লেনদেন হিসাব',
      alternateName: ['Lenden Hisab', 'lendenhisab.com'],
      inLanguage: 'bn',
      publisher: { '@id': `${SITE_URL}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: 'লেনদেন হিসাব',
      alternateName: 'Lenden Hisab',
      legalName: 'Hossan Labs',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/assets/logo-512.png`,
      email: 'support@lendenhisab.com',
      sameAs: ['https://www.facebook.com/lendenhisab/', PLAY_URL],
    },
    {
      '@type': 'MobileApplication',
      name: 'লেনদেন হিসাব',
      alternateName: 'Lenden Hisab',
      operatingSystem: 'Android',
      applicationCategory: 'BusinessApplication',
      url: `${SITE_URL}/`,
      installUrl: PLAY_URL,
      image: `${SITE_URL}/assets/logo-512.png`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
      publisher: { '@id': `${SITE_URL}/#org` },
    },
  ],
};
