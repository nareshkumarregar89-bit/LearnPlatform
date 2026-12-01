import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import Rating from './Rating';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export const ProductCard = ({ note }) => {
  const { addToCart, isItemInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isFavorited = isInWishlist(note.id);
  const inCart = isItemInCart(note.id);

  return (
    <div className="group bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col h-full overflow-hidden">
      {/* Visual Cover Top Banner */}
      <div className={`relative h-36 bg-gradient-to-br ${note.coverColor || 'from-indigo-600 to-blue-700'} p-4 flex flex-col justify-between text-white overflow-hidden select-none`}>
        {/* Subtle decorative grid/lines */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />

        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-wider uppercase bg-black/25 backdrop-blur-xs px-2 py-0.5 rounded text-white/95">
            {note.category}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(note);
            }}
            className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-colors focus:outline-none"
            aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isFavorited ? 'fill-red-500 text-red-500' : 'text-white'
              }`}
            />
          </button>
        </div>

        {/* Note Title on Cover */}
        <div className="relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-white/80 font-medium mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Study Material</span>
          </div>
          <h4 className="text-sm font-bold text-white line-clamp-1 leading-snug drop-shadow-xs">
            {note.title}
          </h4>
        </div>
      </div>

      {/* Card Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          {/* Metadata Row */}
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <Rating rating={note.rating} reviewCount={note.reviewCount} size="sm" />
            <span className="font-medium text-slate-600">
              {note.pages} Pages
            </span>
          </div>

          {/* Title */}
          <Link to={`/notes/${note.id}`} className="block group-hover:text-indigo-600 transition-colors">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2">
              {note.title}
            </h3>
          </Link>

          {/* Short Description */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {note.shortDescription}
          </p>
        </div>

        {/* Bottom Price & Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <PriceDisplay
            price={note.price}
            originalPrice={note.originalPrice}
            size="md"
          />

          <div className="flex items-center gap-1.5">
            <Link
              to={`/notes/${note.id}`}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              title="View Note Details"
            >
              <Eye className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => addToCart(note, 'note')}
              disabled={inCart}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                inCart
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
              }`}
            >
              {inCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>In Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
