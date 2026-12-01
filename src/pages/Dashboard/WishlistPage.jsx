import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight, BookOpen } from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import PriceDisplay from '../../components/common/PriceDisplay';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

export const WishlistPage = () => {
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart, isItemInCart } = useCart();

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Saved Wishlist ({wishlistItems.length})
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Study notes and courses you bookmarked for later.
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Bookmark notes and courses while exploring our catalog to save them for easy access later."
          actionLabel="Explore Notes"
          onAction={() => navigate('/notes')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {wishlistItems.map((item) => {
            const inCart = isItemInCart(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors p-1"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <Link
                    to={item.lessonsCount ? `/courses/${item.id}` : `/notes/${item.id}`}
                    className="block font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm leading-snug line-clamp-2"
                  >
                    {item.title}
                  </Link>

                  <p className="text-xs text-slate-500 line-clamp-2">
                    {item.shortDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <PriceDisplay
                    price={item.price}
                    originalPrice={item.originalPrice}
                    size="md"
                  />

                  <Button
                    size="sm"
                    variant={inCart ? 'secondary' : 'primary'}
                    onClick={() => addToCart(item, item.lessonsCount ? 'course' : 'note')}
                    disabled={inCart}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                    {inCart ? 'In Cart' : 'Move to Cart'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default WishlistPage;
