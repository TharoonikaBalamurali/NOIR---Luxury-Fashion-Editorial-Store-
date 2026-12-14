import { Link } from "react-router-dom";
import { Star } from "../components/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-5 py-24 text-center">
      <div>
        <Star className="mx-auto h-5 w-5" />
        <h1 className="display mt-6 text-6xl">This page has moved on</h1>
        <p className="mt-4 text-sm text-ink/60">The link may be out of date. Search the collection or return to the house.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn btn-ink">Return home</Link>
          <Link to="/shop/collections/new-arrivals" className="btn btn-line">New arrivals</Link>
        </div>
      </div>
    </div>
  );
}
