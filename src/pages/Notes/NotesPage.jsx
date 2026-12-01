import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  FileText, 
  Search, 
  Filter, 
  RotateCcw, 
  SlidersHorizontal, 
  BookOpen 
} from 'lucide-react';
import ProductCard from '../../components/common/ProductCard';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import FilterPanel from '../../components/common/FilterPanel';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { getPublishedNotes } from '../../services/notesService';
import { getCategories } from '../../services/categoriesService';

export const NotesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read URL query parameters
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const ITEMS_PER_PAGE = 6;

  // Load published notes and categories from Firestore
  useEffect(() => {
    const loadNotesData = async () => {
      setLoading(true);
      try {
        const [publishedNotes, fetchedCategories] = await Promise.all([
          getPublishedNotes(),
          getCategories(),
        ]);
        setNotes(publishedNotes);
        setCategories(fetchedCategories);
      } catch (err) {
        console.error('Error loading notes page data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadNotesData();
  }, []);

  // Sync state if URL search params change
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    const searchParam = searchParams.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [searchParams]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPriceRange('all');
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  // Filtered and Sorted Notes (Only published notes are displayed)
  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        // Enforce published check
        if (note.published === false) return false;

        // 1. Text Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesTitle = note.title?.toLowerCase().includes(query);
          const matchesCategory = note.category?.toLowerCase().includes(query);
          const matchesSubject = note.subject?.toLowerCase().includes(query);
          const matchesDescription = (note.description || note.shortDescription || '')
            .toLowerCase()
            .includes(query);

          if (!matchesTitle && !matchesCategory && !matchesSubject && !matchesDescription) {
            return false;
          }
        }

        // 2. Category Filter
        if (selectedCategory !== 'all') {
          const catMatches =
            note.categorySlug === selectedCategory ||
            note.categoryId === selectedCategory ||
            note.category?.toLowerCase() === selectedCategory.toLowerCase();
          if (!catMatches) return false;
        }

        // 3. Price Filter
        const price = Number(note.price) || 0;
        if (selectedPriceRange === 'under-300' && price >= 300) return false;
        if (selectedPriceRange === '300-500' && (price < 300 || price > 500)) return false;
        if (selectedPriceRange === 'above-500' && price <= 500) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating-desc') return (b.rating || 5) - (a.rating || 5);
        if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0);
        if (sortBy === 'featured') return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        return 0;
      });
  }, [notes, searchQuery, selectedCategory, selectedPriceRange, sortBy]);

  // Pagination slice
  const totalPages = Math.ceil(filteredNotes.length / ITEMS_PER_PAGE);
  const paginatedNotes = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredNotes.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredNotes, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-50 text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
          <FileText className="w-3.5 h-3.5" />
          <span>Study Materials & PDF Summaries</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Browse Study Notes
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
          Comprehensive, exam-oriented notes with visual schematics, dry-run tables, and solved numerical problems for rapid revision.
        </p>
      </div>

      {/* Search & Mobile Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full">
          <SearchBar
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            onClear={() => setSearchQuery('')}
            placeholder="Search notes by title, subject, or topic..."
          />
        </div>

        {/* Mobile Filter Toggle Button */}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="lg:hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <span>Filters & Sort</span>
          {(selectedCategory !== 'all' || selectedPriceRange !== 'all') && (
            <span className="w-2 h-2 rounded-full bg-indigo-600" />
          )}
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading study notes catalog..." className="min-h-[40vh]" />
      ) : (
        /* Main Layout: Left Sidebar Filters + Right Product Grid */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-1 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs sticky top-24">
            <FilterPanel
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              selectedPriceRange={selectedPriceRange}
              onSelectPriceRange={(range) => {
                setSelectedPriceRange(range);
                setCurrentPage(1);
              }}
              sortBy={sortBy}
              onSelectSortBy={(sort) => {
                setSortBy(sort);
                setCurrentPage(1);
              }}
              onResetFilters={handleResetFilters}
            />
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-3 space-y-6">
            {/* Results Summary Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs text-slate-500">
              <span>
                Showing <strong className="text-slate-900">{filteredNotes.length}</strong> study materials
              </span>

              {/* Active Filter Badges */}
              <div className="hidden sm:flex items-center gap-2">
                {selectedCategory !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                    {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className="hover:text-indigo-900 font-bold ml-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedPriceRange !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                    {selectedPriceRange}
                    <button
                      type="button"
                      onClick={() => setSelectedPriceRange('all')}
                      className="hover:text-slate-900 font-bold ml-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>

            {/* Product Grid */}
            {filteredNotes.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No study notes match your criteria"
                description="Try adjusting your keywords, selecting 'All Categories', or clearing active filters."
                actionLabel="Reset All Filters"
                onAction={handleResetFilters}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedNotes.map((note) => (
                    <ProductCard key={note.id} note={note} />
                  ))}
                </div>

                {/* Pagination */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </main>
        </div>
      )}

      {/* Mobile Filter Modal */}
      <Modal
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter & Sort Notes"
      >
        <FilterPanel
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setCurrentPage(1);
          }}
          selectedPriceRange={selectedPriceRange}
          onSelectPriceRange={(range) => {
            setSelectedPriceRange(range);
            setCurrentPage(1);
          }}
          sortBy={sortBy}
          onSelectSortBy={(sort) => {
            setSortBy(sort);
            setCurrentPage(1);
          }}
          onResetFilters={handleResetFilters}
        />
        <div className="pt-6 mt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(false)}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-indigo-700 transition-colors"
          >
            Apply Filters ({filteredNotes.length} Results)
          </button>
        </div>
      </Modal>

    </div>
  );
};

export default NotesPage;
