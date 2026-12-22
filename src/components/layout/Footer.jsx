import { Link } from 'react-router-dom';
import Logo from '../brand/Logo';
import Icon from '../ui/Icon';
import { WHATSAPP_NUMBER } from '../../lib/config';

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'New Arrivals', to: '/collection/new-arrivals' },
      { label: 'Unstitched', to: '/collection/unstitched' },
      { label: '2 Piece', to: '/collection/2-piece' },
      { label: '3 Piece', to: '/collection/3-piece' },
      { label: 'Embroidered', to: '/collection/embroidered' },
      { label: 'Luxury Collection', to: '/collection/luxury-collection' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track your order', to: '/track' },
      { label: 'Delivery information', to: '/delivery' },
      { label: 'Returns & exchanges', to: '/returns' },
      { label: 'Size & fabric guide', to: '/fabric-guide' },
      { label: 'Contact us', to: '/contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Register', to: '/register' },
      { label: 'My orders', to: '/account' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-maroon text-ivory">
      <div className="shell py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo variant="stacked" tone="ivory" markHeight={56} className="!items-start" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/60">
              Premium Pakistani unstitched lawn, cut generously and finished carefully,
              for women who would rather own fewer and better things.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer"
                 aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center border border-ivory/25 transition-colors hover:border-gold hover:text-gold">
                <Icon name="chat" size={16} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer"
                 aria-label="Instagram" className="flex h-9 w-9 items-center justify-center border border-ivory/25 transition-colors hover:border-gold hover:text-gold">
                <Icon name="instagram" size={16} />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-5 text-[11px] font-medium uppercase tracking-wide3 text-gold">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-ivory/65 transition-colors hover:text-ivory">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-ivory/15 pt-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <Assurance icon="refresh" title="7-day exchange" copy="Unopened, unstitched pieces only." />
            <Assurance icon="shield" title="Cash on delivery" copy="Pay when the parcel reaches you." />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ivory/15 pt-8 text-[11px] text-ivory/45 sm:flex-row">
          <p>© {new Date().getFullYear()} ZARÉNA. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <Link to="/privacy" className="transition-colors hover:text-ivory">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-ivory">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function Assurance({ icon, title, copy }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-gold"><Icon name={icon} size={18} /></span>
      <span>
        <span className="block text-sm text-ivory">{title}</span>
        <span className="block text-xs text-ivory/50">{copy}</span>
      </span>
    </div>
  );
}
