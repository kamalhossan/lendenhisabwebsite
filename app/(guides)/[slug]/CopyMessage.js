'use client';
import { useState } from 'react';

/** মেসেজের নমুনা + "কপি করুন" বোতাম */
export default function CopyMessage({ label, text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      /* কপির অনুমতি না থাকলে লেখা চেপে ধরে কপি করা যায় */
    }
  };
  return (
    <div className="msg">
      <div className="msg-top">
        <b>{label}</b>
        <button type="button" onClick={copy}>{done ? 'কপি হয়েছে ✓' : 'কপি করুন'}</button>
      </div>
      <p>{text}</p>
    </div>
  );
}
