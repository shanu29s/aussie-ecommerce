import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-lg font-bold text-white">AussieMart</h3>
            <p className="mt-2 text-sm">Australia&apos;s favourite online marketplace. Fast shipping nationwide.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white">Shop</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-white">All Products</Link></li>
              <li><Link to="/shop?featured=true" className="hover:text-white">Featured</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Support</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/orders" className="hover:text-white">Track Order</Link></li>
              <li><a href="mailto:support@aussiemart.com.au" className="hover:text-white">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Shipping</h4>
            <p className="mt-3 text-sm">Free shipping on orders over $150 AUD across Australia.</p>
          </div>
        </div>
        <p className="mt-8 border-t border-slate-700 pt-8 text-center text-sm">
          © {new Date().getFullYear()} AussieMart. All prices in AUD. GST included where applicable.
        </p>
      </div>
    </footer>
  );
}
