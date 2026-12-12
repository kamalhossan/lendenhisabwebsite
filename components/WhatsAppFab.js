'use client';

/**
 * WhatsApp-এ কথা বলার ভাসমান বোতাম (১৩ ডিসেম্বর ২০২৬, মালিকের নির্দেশ) — ডান কোণে নিচে, শুধু আইকন।
 * চাপলে সহায়তার নম্বরে WhatsApp, আগে থেকে লেখা "লেনদেন হিসাব অ্যাপ নিয়ে জানতে চাই।"
 * দেখায় না: /h/ (ক্রেতার হিসাবের পাতা — দোকানের ক্রেতারা ভুল করে আমাদের লিখতেন) আর /pay/ (নিজস্ব সহায়তা আছে,
 * নিচের ঘর ঢাকত)। বাইরের widget স্ক্রিপ্ট নয়, শুধু লিংক — লো-এন্ড ফোনে হালকা।
 */
import { usePathname } from 'next/navigation';
import { WHATSAPP_NUMBER } from '@/app/plans/plans-data';

const TEXT = 'লেনদেন হিসাব অ্যাপ নিয়ে জানতে চাই।';

export default function WhatsAppFab() {
  const path = usePathname() ?? '';
  if (path.startsWith('/h/') || path.startsWith('/pay/')) return null;
  return (
    <a
      className="wa-fab"
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(TEXT)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp-এ কথা বলুন"
      title="WhatsApp-এ কথা বলুন"
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .8.8-2.95-.2-.3a8.2 8.2 0 1 1 6.9 3.78zm4.5-6.1c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.77.96-.14.17-.28.19-.53.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.71-1.33.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.7 2.7 0 0 0-.85 2.02 4.7 4.7 0 0 0 .99 2.5 10.8 10.8 0 0 0 4.14 3.65c1.54.67 2.15.73 2.92.61.47-.07 1.45-.59 1.65-1.17.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.47-.28z" />
      </svg>
    </a>
  );
}
