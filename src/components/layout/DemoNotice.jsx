import { useState } from 'react';
import { IS_LIVE } from '../../lib/config';
import Icon from '../ui/Icon';

/**
 * Visible only while Supabase is unconfigured, so nobody mistakes the demo
 * store for a working shop. It disappears the moment the env vars are set.
 */
export default function DemoNotice() {
  const [open, setOpen] = useState(true);
  if (IS_LIVE || !open) return null;

  return (
    <div className="fixed bottom-6 left-5 z-40 max-w-xs border border-gold/50 bg-ivory p-4 text-xs leading-relaxed shadow-lg sm:bottom-8 sm:left-8">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium uppercase tracking-wide2 text-gold-dark">Demo mode</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Dismiss" className="-mr-1 -mt-1 p-1 text-charcoal/40 hover:text-maroon">
          <Icon name="close" size={14} />
        </button>
      </div>
      <p className="mt-2 text-charcoal/70">
        Supabase is not connected, so products, accounts and orders live only in this
        browser. Add <code className="bg-charcoal/5 px-1">VITE_SUPABASE_URL</code> and{' '}
        <code className="bg-charcoal/5 px-1">VITE_SUPABASE_ANON_KEY</code> to{' '}
        <code className="bg-charcoal/5 px-1">.env</code> to go live. See README.
      </p>
    </div>
  );
}
