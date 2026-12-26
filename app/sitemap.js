import { SITE_URL } from './seo';

/** /sitemap.xml — Google-এ দেখানোর পাতাগুলো। নতুন পাবলিক পাতা বানালে এখানে যোগ করতে হবে (noindex পাতা নয়)। */
export default function sitemap() {
  return ['/', '/plans/', '/privacy/', '/delete-account/'].map((path) => ({ url: `${SITE_URL}${path}` }));
}
