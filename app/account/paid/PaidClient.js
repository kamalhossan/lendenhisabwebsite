'use client';
import { useEffect, useState } from 'react';
import { bn } from '../../plans/plans-data';
import { checkOrder } from '../supa';
import { dhakaDate } from '../AccountClient';

const PLAN_NAME = { pro: 'পেইড', plus: 'পেইড প্লাস' };

/** PayStation থেকে ফিরে: ৩ সেকেন্ড পরপর ৫ বার পর্যন্ত যাচাই (টাকা পৌঁছাতে একটু সময় লাগতে পারে) */
export default function PaidClient() {
  const [state, setState] = useState({ status: 'checking' });

  useEffect(() => {
    const inv = new URLSearchParams(window.location.search).get('inv') ?? '';
    let tries = 0;
    let timer;
    let alive = true;
    const run = async () => {
      const r = await checkOrder(inv);
      if (!alive) return;
      if (!r?.ok) return setState({ status: 'unknown' });
      if (r.status === 'pending' && ++tries < 5) {
        timer = setTimeout(run, 3000);
        return setState({ status: 'checking' });
      }
      setState({ status: r.status, order: r.order, inv });
    };
    void run();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  const o = state.order;
  return (
    <div className="pay acc">
      <div className="lg-card pay-done">
        {state.status === 'paid' ? (
          <>
            <div className="pay-done-ic" aria-hidden="true">✓</div>
            {o?.kind === 'sms' ? (
              <>
                <h2>SMS যোগ হয়েছে</h2>
                <p>{bn(o?.sms_qty ?? '')}টা SMS আপনার ব্যালেন্সে যোগ হয়েছে। অ্যাপের আদায় বার্তা থেকে পাঠাতে পারবেন।</p>
              </>
            ) : (
              <>
                <h2>প্ল্যান চালু হয়েছে</h2>
                <p>
                  {PLAN_NAME[o?.plan] ?? 'প্ল্যান'} · {bn(o?.months ?? '')} মাস — মেয়াদ {dhakaDate(o?.plan_until)} পর্যন্ত।
                  অ্যাপটা একবার বন্ধ করে আবার খুলুন।
                </p>
              </>
            )}
            <p className="small muted">
              রসিদ: {state.inv} · ৳{bn(o?.amount ?? '')}
              {o?.method ? ` · ${o.method}` : ''}
            </p>
          </>
        ) : state.status === 'checking' ? (
          <>
            <h2>যাচাই হচ্ছে…</h2>
            <p className="muted">একটু অপেক্ষা করুন, পাতা বন্ধ করবেন না।</p>
          </>
        ) : state.status === 'pending' ? (
          <>
            <h2>এখনো নিশ্চিত হয়নি</h2>
            <p className="muted">
              টাকা কেটে থাকলে কয়েক মিনিটের মধ্যে নিজে থেকে চালু হবে। না হলে WhatsApp-এ রসিদ নম্বরসহ জানান: {state.inv}
            </p>
          </>
        ) : (
          <>
            <div className="pay-done-ic acc-bad" aria-hidden="true">!</div>
            <h2>পেমেন্ট হয়নি</h2>
            <p className="muted">
              টাকা কাটা হয়নি। আবার চেষ্টা করুন; টাকা কেটে থাকলে কিন্তু প্ল্যান না এলে WhatsApp-এ রসিদসহ জানান।
            </p>
          </>
        )}
        <a className="btn soft" href="/account/" style={{ marginTop: 12 }}>
          অ্যাকাউন্টে ফিরুন
        </a>
      </div>
    </div>
  );
}
