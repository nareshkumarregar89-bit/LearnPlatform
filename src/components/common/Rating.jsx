import React from 'react';
import { Star } from 'lucide-react';

export const Rating = ({ rating = 5, reviewCount, size = 'sm', showCount = true, className = '' }) => {
  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const starSize = starSizes[size] || starSizes.sm;

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center text-amber-500">
        {[1, 2, 3, 4, 5].map((starIndex) => (
          <Star
            key={starIndex}
            className={`${starSize} fill-amber-400 text-amber-400`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-slate-800">
        {rating.toFixed(1)}
      </span>
      {showCount && reviewCount && (
        <span className="text-xs text-slate-600">
          ({reviewCount})
        </span>
      )}
    </div>
  );
};

export default Rating;
