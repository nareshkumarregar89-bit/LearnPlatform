import React, { useState, useMemo, useEffect } from 'react';
import { Video, Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import CourseCard from '../../components/common/CourseCard';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import { getPublishedCourses } from '../../services/coursesService';
import { getCategories } from '../../services/categoriesService';

export const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      try {
        const [publishedCourses, fetchedCategories] = await Promise.all([
          getPublishedCourses(),
          getCategories(),
        ]);
        setCourses(publishedCourses);
        setCategories(fetchedCategories);
      } catch (err) {
        console.error('Error loading courses:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const levels = [
    { id: 'all', label: 'All Levels' },
    { id: 'Beginner to Intermediate', label: 'Beginner' },
    { id: 'Intermediate', label: 'Intermediate' },
    { id: 'Advanced', label: 'Advanced' },
  ];

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = course.title?.toLowerCase().includes(query);
        const matchesDesc = (course.shortDescription || '').toLowerCase().includes(query);
        const matchesInstructor = (course.instructor?.name || '').toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesInstructor) return false;
      }

      // 2. Category Filter
      if (selectedCategory !== 'all') {
        const matchesCat =
          course.categorySlug === selectedCategory ||
          course.category?.toLowerCase() === selectedCategory.toLowerCase();
        if (!matchesCat) return false;
      }

      // 3. Level Filter
      if (selectedLevel !== 'all') {
        if (course.level !== selectedLevel) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating-desc') return (b.rating || 5) - (a.rating || 5);
      if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const totalPages = Math.ceil(filteredCourses.length / ITEMS_PER_PAGE);
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCourses.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCourses, currentPage]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-50 text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
          <Video className="w-3.5 h-3.5" />
          <span>Curated Video Curriculum</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Explore Video Courses
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
          Structured, self-paced video modules accompanied by step-by-step lecture notes, code repositories, and downloadable attachments.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <SearchBar
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setCurrentPage(1);
              }}
              onClear={() => setSearchQuery('')}
              placeholder="Search courses by topic, instructor, or skill..."
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-600 cursor-pointer"
            >
              {levels.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-600 cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Subjects
          </button>
          {categories.slice(0, 6).map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.slug)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === category.slug
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {category.shortName || category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <LoadingState message="Loading video courses catalog..." className="min-h-[35vh]" />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No courses match your criteria"
          description="Try clearing your search query or selecting 'All Levels'."
          actionLabel="Reset Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}

    </div>
  );
};

export default CoursesPage;
