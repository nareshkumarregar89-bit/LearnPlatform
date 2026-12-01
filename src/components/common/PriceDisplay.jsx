import React from 'react';
import { formatCurrency } from '../../utils/formatters';

export const PriceDisplay = ({
  price,
  originalPrice,
  size = 'md',
  showSavings = true,
  className = '',
}) => {
  const isDiscounted = originalPrice && originalPrice > price;
  const discountPercent = isDiscounted
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const fontSizes = {
    sm: 'text-sm font-bold',
    md: 'text-base font-bold',
    lg: 'text-2xl font-extrabold',
  };

  return (
    <div className={`flex items-baseline gap-2 ${className}`}>
      <span className={`text-slate-900 ${fontSizes[size] || fontSizes.md}`}>
        {formatCurrency(price)}
      </span>
      {isDiscounted && (
        <>
          <span className="text-xs text-slate-500 line-through">
            {formatCurrency(originalPrice)}
          </span>
          {showSavings && (
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
              {discountPercent}% OFF
            </span>
          )}
        </>
      )}
    </div>
  );
};

export default PriceDisplay;
