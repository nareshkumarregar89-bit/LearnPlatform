import React from 'react';
import { Link } from 'react-router-dom';
import { Video, Clock, BookOpen, Heart, ShoppingBag, Check } from 'lucide-react';
import Rating from './Rating';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export const CourseCard = ({ course }) => {
  const { addToCart, isItemInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isFavorited = isInWishlist(course.id);
  const inCart = isItemInCart(course.id);

  return (
    <div className="group bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col h-full overflow-hidden">
      {/* Thumbnail */}
      <div className="relative aspect-video bg-slate-900 overflow-hidden">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300 opacity-90 group-hover:opacity-100"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent pointer-events-none" />

        {/* Level badge */}
        <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded">
          {course.level}
        </span>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(course);
          }}
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-900/60 backdrop-blur-xs flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-colors focus:outline-none"
          aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              isFavorited ? 'fill-red-500 text-red-500' : 'text-white'
            }`}
          />
        </button>

        {/* Quick meta overlay */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white/90">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            {course.lessonsCount} Lessons
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {course.duration}
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          {/* Rating & Category */}
          <div className="flex items-center justify-between">
            <Rating rating={course.rating} reviewCount={course.reviewCount} size="sm" />
            <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
              {course.category}
            </span>
          </div>

          {/* Title */}
          <Link to={`/courses/${course.id}`} className="block group-hover:text-indigo-600 transition-colors">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2">
              {course.title}
            </h3>
          </Link>

          {/* Short Description */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {course.shortDescription}
          </p>

          {/* Instructor row */}
          <div className="flex items-center gap-2 pt-1">
            <img
              src={course.instructor.avatar}
              alt={course.instructor.name}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-xs text-slate-500 line-clamp-1">
              By {course.instructor.name}
            </span>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <PriceDisplay
            price={course.price}
            originalPrice={course.originalPrice}
            size="md"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(course, 'course')}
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
                  <span>Enrolled</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Enroll</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
