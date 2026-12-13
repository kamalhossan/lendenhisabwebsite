'use client';
/**
 * Google-এর এক চাপে লগইন (One Tap) — অন্য সাইটের মতো পাতা খুললেই কোণে ছোট পপআপ (১৩ ডিসেম্বর ২০২৬,
 * মালিকের প্রশ্নে; ওয়েবসাইট ক্যানভাস ক০)। শুধু লগইন না থাকলে, শুধু যে পাতায় বসানো (হোম, প্ল্যান, অ্যাকাউন্ট) —
 * ক্রেতার হিসাবের পাতা (/h/) আর পেমেন্ট লিংকে (/pay/) নয়। Google-এর স্ক্রিপ্ট পাতা আঁকার পরে আলাদা লোড হয়।
 * লগইন হলে অ্যাপের একই অ্যাকাউন্ট (Supabase signInWithIdToken); অ্যাকাউন্টের পাতায় না থাকলে সেখানে নেয়।
 * Google Cloud-এ ওয়েব ক্লায়েন্টের "Authorized JavaScript origins"-এ সাইটের ঠিকানা থাকতে হবে।
 */
import { useEffect } from 'react';

// supabase-js (~৬৫ KB) হোম/প্ল্যান পাতায় আগেভাগে নামানো হয় না (লো-এন্ড ফোন) — লগইন আছে কিনা ব্রাউজারের
// জমানো চাবি দেখে বোঝা, লাইব্রেরি নামে শুধু Google-এ চাপ দেওয়ার পরে
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
const hasSession = () => {
  try {
    return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
  } catch {
    return false;
  }
};

let started = false;

export default function GoogleOneTap({ onLogin, buttonId }) {
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !process.env.NEXT_PUBLIC_SUPABASE_URL || hasSession()) return;
    let cancelled = false;
    {
      const init = () => {
        const g = window.google?.accounts?.id;
        if (!g || cancelled) return;
        g.initialize({
          client_id: GOOGLE_CLIENT_ID,
          auto_select: false,
          cancel_on_tap_outside: true,
          itp_support: true,
          callback: async ({ credential }) => {
            const { supa } = await import('../app/account/supa');
            const client = supa();
            if (!client) return;
            const { error } = await client.auth.signInWithIdToken({ provider: 'google', token: credential });
            if (error) return;
            if (onLogin) onLogin();
            else window.location.href = '/account/';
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
      if (window.google?.accounts?.id) init();
      else {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = init;
        document.head.appendChild(s);
      }
    }
    return () => {
      cancelled = true;
    };
  }, [onLogin, buttonId]);
  return null;
}
