'use client';
/**
 * Google-এর এক চাপে লগইন (One Tap) — অন্য সাইটের মতো পাতা খুললেই কোণে ছোট পপআপ (১৩ ডিসেম্বর ২০২৬,
 * মালিকের প্রশ্নে; ওয়েবসাইট ক্যানভাস ক০)। শুধু লগইন না থাকলে, শুধু যে পাতায় বসানো (হোম, প্ল্যান, অ্যাকাউন্ট) —
 * ক্রেতার হিসাবের পাতা (/h/) আর পেমেন্ট লিংকে (/pay/) নয়। Google-এর স্ক্রিপ্ট পাতা আঁকার পরে আলাদা লোড হয়।
 * লগইন অ্যাপের একই অ্যাকাউন্টে (Supabase signInWithIdToken), সবসময় অ্যাকাউন্টের পাতায়।
 * Google Cloud-এ ওয়েব ক্লায়েন্টের "Authorized JavaScript origins"-এ সাইটের ঠিকানা থাকতে হবে।
 */
import { useEffect } from 'react';

// supabase-js (~৬৫ KB) হোম/প্ল্যান পাতায় নামানো হয় না (লো-এন্ড ফোন) — লগইন আছে কিনা ব্রাউজারের
// জমানো চাবি দেখে বোঝা
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
const hasSession = () => {
  try {
    return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
  } catch {
    return false;
  }
};

let started = false;

function randomNonce() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}
async function sha256Hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** হোম/প্ল্যানে বাছা Google অ্যাকাউন্টের টোকেন — অ্যাকাউন্টের পাতা পড়ে মুছে দেয় */
export const PENDING_KEY = 'lh_google_cred';

export default function GoogleOneTap({ onLogin, buttonId }) {
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !process.env.NEXT_PUBLIC_SUPABASE_URL || hasSession()) return;
    let cancelled = false;
    {
      const init = async () => {
        const g = window.google?.accounts?.id;
        if (!g || cancelled) return;
        // nonce (১৩ ডিসেম্বর ২০২৬ বাগ): Chrome-এর কোণের পপআপ (FedCM) টোকেনে nonce বসায়, তখন Supabase
        // "nonce দুই দিকে থাকতে হবে" বলে লগইন ফেরায়। তাই নিজেরা এলোমেলো nonce বানাই — Google পায় তার SHA-256,
        // Supabase পায় আসলটা (Supabase-এর One Tap নির্দেশনার নিয়ম)।
        const nonce = randomNonce();
        const hashed = await sha256Hex(nonce);
        if (cancelled) return;
        g.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashed,
          auto_select: false,
          cancel_on_tap_outside: true,
          itp_support: true,
          // লগইন নিজে সবসময় অ্যাকাউন্টের পাতায় (AccountClient) — সেখানে "লগইন হচ্ছে…" আর ভুল দেখা যায়।
          // হোম/প্ল্যান থেকে Google-এর টোকেন এই ট্যাবের sessionStorage-এ রেখে সেখানে যাওয়া (URL-এ নয়)।
          // আগে হোমেই চুপচাপ লগইন হতো, ব্যর্থ হলে কিছু দেখা যেত না (১৩ ডিসেম্বর ২০২৬, মালিকের পরীক্ষায় ধরা)।
          callback: ({ credential }) => {
            if (!credential) return;
            if (onLogin) return onLogin(credential, nonce);
            try {
              sessionStorage.setItem(PENDING_KEY, JSON.stringify({ c: credential, n: nonce }));
            } catch {
              /* sessionStorage না থাকলে অ্যাকাউন্টের পাতায় আবার বাছতে হবে */
            }
            window.location.href = '/account/';
          },
        });
        if (buttonId) {
          const el = document.getElementById(buttonId);
          if (el) g.renderButton(el, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', width: 300, locale: 'bn' });
        }
        if (!started) {
          started = true;
          g.prompt();
        }
      };
      if (window.google?.accounts?.id) void init();
      else {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => void init();
        document.head.appendChild(s);
      }
    }
    return () => {
      cancelled = true;
    };
  }, [onLogin, buttonId]);
  return null;
}
