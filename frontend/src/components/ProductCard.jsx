import { Link } from 'react-router-dom';
import { useState } from 'react';

const formatAUD = (n) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80';

export default function ProductCard({ product, onAddCart, onToggleWishlist, inWishlist }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imageUrl = product.images?.[0] || FALLBACK_IMAGE;

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  return (
    <div className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative block aspect-square overflow-hidden bg-slate-100">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200 animate-pulse">
            <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <img
          src={imageError ? FALLBACK_IMAGE : imageUrl}
          alt={product.name}
          className={`h-full w-full object-cover transition group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onError={handleImageError}
          onLoad={handleImageLoad}
        />
        {product.compareAtPrice > product.price && (
          <span className="absolute left-2 top-2 rounded bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
            Sale
          </span>
        )}
      </Link>
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-primary-600">{product.category}</p>
        <Link to={`/products/${product._id}`}>
          <h3 className="mt-1 line-clamp-2 font-semibold text-slate-900 hover:text-primary-600">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          {product.rating > 0 && (
            <span className="text-sm text-amber-500">★ {product.rating.toFixed(1)}</span>
          )}
          <span className="text-xs text-slate-500">({product.numReviews})</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-slate-900">{formatAUD(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <span className="ml-2 text-sm text-slate-400 line-through">
                {formatAUD(product.compareAtPrice)}
              </span>
            )}
            <p className="text-xs text-slate-500">GST included</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onToggleWishlist?.(product._id)}
              className={`rounded-lg px-3 py-2 text-sm transition ${inWishlist ? 'bg-red-50 text-red-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {inWishlist ? '♥' : '♡'}
            </button>
            <button
              type="button"
              onClick={() => onAddCart?.(product._id)}
              className="rounded-lg bg-primary-600 px-3 py-2 text-sm text-white transition hover:bg-primary-700"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
