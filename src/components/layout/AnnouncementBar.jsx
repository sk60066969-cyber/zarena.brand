import { useEffect, useState } from 'react';
import { FREE_DELIVERY_OVER } from '../../lib/config';
import { amount } from '../../lib/format';

const MESSAGES = [
  `Free delivery on orders over PKR ${amount(FREE_DELIVERY_OVER)}`,
  'Cash on delivery available across Pakistan',
  'New lawn arrivals every Friday',
];

export default function AnnouncementBar() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % MESSAGES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative z-[60] bg-maroon text-ivory">
      <div className="shell flex h-9 items-center justify-center overflow-hidden">
        <p key={i} className="animate-fadeIn text-center text-[10px] uppercase tracking-wide3">
          {MESSAGES[i]}
        </p>
      </div>
    </div>
  );
}
