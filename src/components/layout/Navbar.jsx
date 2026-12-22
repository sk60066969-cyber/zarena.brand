import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Logo, { ZarenaMark, Wordmark } from '../brand/Logo';
import Icon from '../ui/Icon';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

/** Height of the announcement bar, in px — the navbar starts just below it. */
export const ANNOUNCEMENT_H = 36;

export const NAV_LINKS = [
  { label: 'Home',              to: '/' },
  { label: 'New Arrivals',      to: '/collection/new-arrivals' },
  { label: 'Unstitched',        to: '/collection/unstitched' },
  { label: '2 Piece',           to: '/collection/2-piece' },
  { label: '3 Piece',           to: '/collection/3-piece' },
  { label: 'Embroidered',       to: '/collection/embroidered' },
  { label: 'Luxury Collection', to: '/collection/luxury-collection' },
  { label: 'Sale',              to: '/collection/sale' },
];

export default function Navbar({ transparent = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [offset, setOffset] = useState(ANNOUNCEMENT_H);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const { count, setOpen } = useCart();
  const { count: wishCount } = useWishlist();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Slide up with the page until the announcement bar is gone, then pin.
      setOffset(Math.max(0, ANNOUNCEMENT_H - y));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const solid = !transparent || scrolled || menuOpen;
  const tone = solid ? 'maroon' : 'ivory';
  const textCls = solid ? 'text-maroon' : 'text-ivory';

  const submitSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/collection/unstitched?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <header
      style={{ top: `${offset}px` }}
      className={`fixed inset-x-0 z-50 transition-[background-color,box-shadow] duration-500 ease-silk ${
        solid ? 'bg-ivory/95 shadow-[0_1px_0_rgba(37,37,37,0.07)] backdrop-blur' : 'bg-transparent'}`}
    >
      <div className="shell">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <button type="button" onClick={() => setMenuOpen(true)}
                  aria-label="Open menu" aria-expanded={menuOpen}
                  className={`-ml-2 p-2 lg:hidden ${textCls}`}>
            <Icon name="menu" size={20} />
          </button>

          <Link to="/" aria-label="ZARÉNA — home" className="flex items-center gap-2.5">
            <ZarenaMark height={34} tone={tone} />
            <Wordmark tone={tone} size="sm" className="hidden sm:inline" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-[11px] font-medium uppercase tracking-wide2 transition-colors ${textCls} ${
                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                  } after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
                    isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className={`flex items-center gap-1 ${textCls}`}>
            <button type="button" onClick={() => setSearchOpen((v) => !v)}
                    aria-label="Search" aria-expanded={searchOpen} className="p-2.5 transition-opacity hover:opacity-70">
              <Icon name="search" size={18} />
            </button>

            <Link to={user ? '/account' : '/login'} aria-label={user ? 'Your account' : 'Sign in'}
                  className="hidden p-2.5 transition-opacity hover:opacity-70 sm:block">
              <Icon name="user" size={18} />
            </Link>

            <Link to="/wishlist" aria-label={`Wishlist, ${wishCount} items`}
                  className="relative hidden p-2.5 transition-opacity hover:opacity-70 sm:block">
              <Icon name="heart" size={18} />
              {wishCount > 0 && <Dot>{wishCount}</Dot>}
            </Link>

            <button type="button" onClick={() => setOpen(true)}
                    aria-label={`Shopping bag, ${count} items`}
                    className="relative p-2.5 transition-opacity hover:opacity-70">
              <Icon name="bag" size={18} />
              {count > 0 && <Dot>{count}</Dot>}
            </button>

            {isAdmin && (
              <Link to="/admin" className="ml-1 hidden border border-gold px-3 py-1.5 text-[10px] uppercase tracking-wide2 text-gold transition-colors hover:bg-gold hover:text-white lg:block">
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-charcoal/10 bg-ivory">
          <form onSubmit={submitSearch} className="shell flex items-center gap-3 py-4">
            <Icon name="search" size={18} className="text-charcoal/40" />
            <label htmlFor="site-search" className="sr-only">Search the collection</label>
            <input id="site-search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                   placeholder="Search lawn, embroidered, luxury…"
                   className="flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-charcoal/35" />
            <button type="submit" className="text-[11px] uppercase tracking-wide2 text-maroon">Search</button>
            <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="p-1 text-charcoal/40">
              <Icon name="close" size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? '' : 'pointer-events-none'}`}>
        <div onClick={() => setMenuOpen(false)}
             className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-500 ${menuOpen ? 'opacity-100' : 'opacity-0'}`} />
        <nav aria-label="Mobile menu"
             className={`absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-ivory transition-transform duration-500 ease-silk ${
               menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
            <Logo variant="horizontal" markHeight={30} showTagline={false} />
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="p-2 text-maroon">
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                className="block border-b border-charcoal/5 py-4 font-serif text-xl text-maroon">
                {l.label}
              </NavLink>
            ))}
            <div className="mt-6 flex flex-col gap-3">
              <Link to={user ? '/account' : '/login'} className="flex items-center gap-3 py-2 text-sm text-charcoal/70">
                <Icon name="user" size={16} /> {user ? 'My account' : 'Sign in / Register'}
              </Link>
              <Link to="/wishlist" className="flex items-center gap-3 py-2 text-sm text-charcoal/70">
                <Icon name="heart" size={16} /> Wishlist {wishCount > 0 && `(${wishCount})`}
              </Link>
              <Link to="/track" className="flex items-center gap-3 py-2 text-sm text-charcoal/70">
                <Icon name="truck" size={16} /> Track an order
              </Link>
              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-3 py-2 text-sm text-gold-dark">
                  <Icon name="grid" size={16} /> Admin dashboard
                </Link>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Dot({ children }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-medium text-white">
      {children}
    </span>
  );
}
