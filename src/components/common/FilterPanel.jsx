import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

export const FilterPanel = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedPriceRange,
  onSelectPriceRange,
  sortBy,
  onSelectSortBy,
  onResetFilters,
  className = '',
}) => {
  const priceRanges = [
    { id: 'all', label: 'All Prices' },
    { id: 'under-300', label: 'Under ₹300' },
    { id: '300-500', label: '₹300 - ₹500' },
    { id: 'above-500', label: 'Above ₹500' },
  ];

  const sortOptions = [
    { id: 'featured', label: 'Featured First' },
    { id: 'rating-desc', label: 'Highest Rated' },
    { id: 'price-asc', label: 'Price: Low to High' },
    { id: 'price-desc', label: 'Price: High to Low' },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Filters
          </h3>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Categories
        </h4>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
              selectedCategory === 'all'
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{cat.shortName || cat.name}</span>
                <span className="text-[10px] text-slate-600">
                  {cat.notesCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Price Range
        </h4>
        <div className="space-y-1">
          {priceRanges.map((range) => (
            <label
              key={range.id}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer select-none"
            >
              <input
                type="radio"
                name="priceRange"
                value={range.id}
                checked={selectedPriceRange === range.id}
                onChange={() => onSelectPriceRange(range.id)}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              <span>{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort Options */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Sort By
        </h4>
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer select-none"
            >
              <input
                type="radio"
                name="sortBy"
                value={opt.id}
                checked={sortBy === opt.id}
                onChange={() => onSelectSortBy(opt.id)}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
