import { SITE_URL } from './seo';
import { GUIDES, guidePath } from './guides-data';

/** /sitemap.xml — Google-এ দেখানোর পাতাগুলো। নতুন পাবলিক পাতা বানালে এখানে যোগ করতে হবে (noindex পাতা নয়)। */
export default function sitemap() {
  return ['/', '/plans/', '/lekha/', ...GUIDES.map(guidePath), '/privacy/', '/delete-account/'].map((path) => ({ url: `${SITE_URL}${path}` }));
}
