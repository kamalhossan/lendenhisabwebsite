'use client';

/**
 * হিসাবের পাতার ছোট চলমান অংশ (হালকা রাখা — লো-এন্ড ফোন):
 *  • CopyButton: বিকাশ/নগদ নম্বর কপি
 *  • EntryList: মাস ধরে এন্ট্রি, প্রথমে ৩০টা, "আরও দেখুন"-এ বাকিগুলো; ছবিতে চাপলে পুরো পর্দায়
 */
import { useEffect, useState } from 'react';
import { bn, entryWhen, monthTitle, taka } from './format';

const PAGE = 30;

export function CopyButton({ value }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // পুরোনো ব্রাউজার: লুকানো ঘর দিয়ে কপি
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }
  return (
    <button type="button" className="lg-chip" onClick={copy}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h8" />
      </svg>
      {done ? 'কপি হয়েছে' : 'কপি'}
    </button>
  );
}

export function EntryList({ entries }) {
  const [shown, setShown] = useState(PAGE);
  const [photo, setPhoto] = useState(null);
  const visible = entries.slice(0, shown);

  // মাস ধরে ভাগ (এন্ট্রি আগেই নতুন-আগে সাজানো)
  const groups = [];
  for (const e of visible) {
    const key = String(e.date).slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(e);
    else groups.push({ key, title: monthTitle(e.date), items: [e] });
  }

  return (
    <>
      {groups.map((g) => (
        <div key={g.key} className="lg-month">
          <div className="lg-month-title">{g.title}</div>
          <div className="lg-card lg-list">
            {g.items.map((e) => (
              <EntryRow key={e.id} e={e} onPhoto={(f) => setPhoto({ file: f, entry: e })} />
            ))}
          </div>
        </div>
      ))}
      {shown < entries.length ? (
        <button type="button" className="btn soft lg-more" onClick={() => setShown((n) => n + PAGE)}>
          আরও দেখুন ({bn(entries.length - shown)})
        </button>
      ) : null}
      {photo ? <PhotoView photo={photo} onClose={() => setPhoto(null)} /> : null}
    </>
  );
}

/** কয়েক লাইনের বিবরণ এক লাইনে (" · " দিয়ে) — অ্যাপের noteTitle-এর মতো */
function oneLine(note) {
  return (note || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .join(' · ');
}

/**
 * এক লেনদেন (৭ ডিসেম্বর ২০২৬, ক্যানভাস v4 বোর্ড ৭৭): বিবরণ থাকলে সেটাই শিরোনাম (এক লাইনে),
 * ধরন নিচের লাইনে রঙে। লম্বা বা কয়েক লাইনের বিবরণে ডানে "›" — চাপলে পুরো বিবরণ নিচে খোলে।
 * ছবি/ফাইলের বোতাম আগের মতো সবসময় দেখায় (মালিকের নির্দেশ)।
 */
function EntryRow({ e, onPhoto }) {
  const bill = e.kind === 'bill';
  const balance = Number(e.balance) || 0;
  const kind = bill ? 'বাকিতে নিলেন' : 'জমা দিলেন';
  const title = oneLine(e.note);
  const long = !!title && (/\n/.test(e.note.trim()) || title.length > 30);
  const [open, setOpen] = useState(false);
  return (
    <div className="lg-row">
      <span className={`lg-kind ${bill ? 'due' : 'paid'}`} aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {bill ? <path d="M12 19V5M6 11l6-6 6 6" /> : <path d="M12 5v14M6 13l6 6 6-6" />}
        </svg>
      </span>
      <div className="lg-grow">
        {long ? (
          <button type="button" className="lg-row-title lg-more" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span>{title}</span>
            <i aria-hidden="true">{open ? '⌃' : '›'}</i>
          </button>
        ) : (
          <b className="lg-row-title">{title || kind}</b>
        )}
        <div className="muted lg-when">
          {title ? <b className={bill ? 'due' : 'paid'}>{kind} · </b> : null}
          {entryWhen(e.date, e.at)}
        </div>
        {long && open ? <div className="lg-note">{e.note.trim()}</div> : null}
        {e.files?.length ? (
          <div className="lg-files">
            {e.files.map((f) =>
              f.kind === 'photo' ? (
                <button key={f.id} type="button" className="lg-file" onClick={() => onPhoto(f)}>
                  ছবি দেখুন
                </button>
              ) : (
                <a key={f.id} className="lg-file" href={f.url} target="_blank" rel="noopener">
                  ফাইল দেখুন
                </a>
              ),
            )}
          </div>
        ) : null}
      </div>
      <div className="lg-amt">
        <div className={bill ? 'due' : 'paid'}>
          {bill ? '+' : '−'} {taka(e.amount)}
        </div>
        <div className="muted lg-bal">{balance < 0 ? `অগ্রিম ${taka(balance)}` : `বাকি ${taka(balance)}`}</div>
      </div>
    </div>
  );
}

/** ছবি পুরো পর্দায় (ক্যানভাস বোর্ড ৪৭ক) */
function PhotoView({ photo, onClose }) {
  useEffect(() => {
    const onKey = (ev) => ev.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const e = photo.entry;
  return (
    <div className="lg-viewer" role="dialog" aria-modal="true" aria-label="ছবি" onClick={onClose}>
      <div className="lg-viewer-top">
        <div className="lg-grow">
          <b>{entryWhen(e.date, e.at)}</b>
          <div className="lg-viewer-sub">
            {e.kind === 'bill' ? 'বাকিতে নিলেন' : 'জমা দিলেন'} {taka(e.amount)}
            {e.note ? ` · ${e.note}` : ''}
          </div>
        </div>
        <button type="button" className="lg-close" aria-label="বন্ধ করুন" onClick={onClose}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.file.url} alt="এন্ট্রির ছবি" className="lg-viewer-img" onClick={(ev) => ev.stopPropagation()} />
    </div>
  );
}
