import { SITE_URL } from './seo';

/**
 * /robots.txt — সব পাতা খোলা, সাথে সাইটম্যাপের ঠিকানা।
 * `/h/`, `/pay/`, `/account` এখানে আটকানো নয়: ওগুলো পাতার নিজের `noindex`-এ বাদ যায়,
 * আটকালে Google সেই `noindex` পড়তেই পারত না।
 */
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
