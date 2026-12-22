import { Link } from 'react-router-dom';
import { ZarenaMark } from '../components/brand/Logo';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <ZarenaMark height={64} />
      <h1 className="display mt-10 text-4xl text-maroon">This page does not exist</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-charcoal/55">
        The link may be old, or the piece may have sold through.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-4">
        <Link to="/" className="btn-primary">Back to home</Link>
        <Link to="/collection/unstitched" className="btn-outline">Shop the collection</Link>
      </div>
    </div>
  );
}
