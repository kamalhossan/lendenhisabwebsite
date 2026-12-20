/**
 * "টাকা পাঠিয়েছি" জমা (২০ ডিসেম্বর ২০২৬, মালিকের সিদ্ধান্ত; অ্যাপের history §৬১)।
 * ব্রাউজার → এই রুট (আমাদের সার্ভার) → Edge Function `ledger-view` (POST)। ঠিকানা env `LEDGER_API_URL`-এ,
 * তাই ব্রাউজারে যায় না। সব যাচাই (লিংক চালু, অঙ্ক, TrxID, একই TrxID দুবার, সংখ্যার সীমা) সার্ভারের SQL-এ।
 * টাকা আমাদের কাছে আসে না — দাবিটা শুধু দোকানদারের অ্যাপে যায়, তিনি মিলিয়ে কনফার্ম করেন।
 */
const TOKEN_RE = /^[A-Za-z0-9]{8,16}$/;

export async function POST(req, { params }) {
  const { token } = await params;
  const api = process.env.LEDGER_API_URL;
  if (!TOKEN_RE.test(token ?? '')) return Response.json({ ok: false, error: 'link' }, { status: 400 });
  if (!api) return Response.json({ ok: false, error: 'server' }, { status: 503 });
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'bad' }, { status: 400 });
  }
  try {
    const res = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        t: token,
        amount: Number(body?.amount),
        method: String(body?.method ?? ''),
        trx: String(body?.trx ?? '').slice(0, 40),
      }),
      cache: 'no-store',
    });
    const out = await res.json().catch(() => ({ ok: false, error: 'server' }));
    return Response.json(out, { status: res.ok ? 200 : res.status === 400 ? 400 : 502 });
  } catch {
    return Response.json({ ok: false, error: 'server' }, { status: 502 });
  }
}
