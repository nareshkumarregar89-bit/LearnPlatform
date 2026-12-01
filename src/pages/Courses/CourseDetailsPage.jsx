import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Video,
  Clock,
  BookOpen,
  CheckCircle2,
  Heart,
  ShoppingBag,
  PlayCircle,
  Lock,
  ShieldCheck,
  Award,
  Share2,
  Eye,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import Breadcrumb from '../../components/common/Breadcrumb';
import Rating from '../../components/common/Rating';
import PriceDisplay from '../../components/common/PriceDisplay';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getCourseById, getCourseContent } from '../../services/coursesService';
import { checkUserCourseAccess } from '../../services/ordersService';
import { getDrivePreviewUrl, sanitizeHttpsUrl } from '../../utils/googleDrive';

/**
 * Convert YouTube, Vimeo, Google Drive, or verified HTTPS video URLs into an embeddable player descriptor.
 */
const resolveLessonVideo = (url) => {
  const safeUrl = sanitizeHttpsUrl(url);
  if (!safeUrl) return null;

  const ytMatch = safeUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/);
  if (ytMatch?.[1]) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }

  const vimeoMatch = safeUrl.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  if (safeUrl.includes('drive.google.com')) {
    const driveUrl = getDrivePreviewUrl(safeUrl);
    if (driveUrl) return { kind: 'iframe', src: driveUrl };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(safeUrl)) {
    return { kind: 'video', src: safeUrl };
  }

  return { kind: 'iframe', src: safeUrl };
};

export const CourseDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isItemInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);

  useEffect(() => {
    const loadCourse = async () => {
      setLoading(true);
      try {
        const data = await getCourseById(id);
        if (data) {
          const userId = currentUser?.uid || userProfile?.uid;
          const userRole = userProfile?.role || (isAdmin ? 'admin' : 'student');
          const access = await checkUserCourseAccess(userId, data.id, userRole);
          setIsEnrolled(access);

          if (access || isAdmin) {
            const protectedContent = await getCourseContent(data.id);
            setCourse(
              protectedContent
                ? {
                    ...data,
                    driveUrl: protectedContent.driveUrl || data.driveUrl || '',
                    curriculum: protectedContent.curriculum || data.curriculum || [],
                  }
                : data
            );
          } else {
            setCourse(data);
          }
        } else {
          setCourse(null);
        }
      } catch (err) {
        console.error('Error loading course details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [id, currentUser, userProfile, isAdmin]);

  if (loading) {
    return <LoadingState message="Loading course details..." className="min-h-[50vh]" />;
  }

  if (!course) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Course Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested course does not exist or may have been removed.
        </p>
        <Link to="/courses">
          <Button size="sm">Browse All Courses</Button>
        </Link>
      </div>
    );
  }

  if (course.published === false && !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Course Not Yet Published</h2>
        <p className="text-xs text-slate-500">
          This course is currently in draft mode. Please check back later.
        </p>
        <Link to="/courses">
          <Button size="sm">Return to Courses</Button>
        </Link>
      </div>
    );
  }

  const inCart = isItemInCart(course.id);
  const isFavorited = isInWishlist(course.id);
  const hasCompanionPdf = Boolean(course.hasPdf || course.driveUrl);
  const curriculum = Array.isArray(course.curriculum) ? course.curriculum : [];
  const whatYouWillLearn = Array.isArray(course.whatYouWillLearn) ? course.whatYouWillLearn : [];
  const requirements = Array.isArray(course.requirements) ? course.requirements : [];

  const handleEnrollNow = () => {
    if (!inCart) {
      addToCart(course, 'course');
    }
    navigate('/cart');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Course link copied to clipboard!', 'success');
    }
  };

  const breadcrumbs = [
    { label: 'Courses', to: '/courses' },
    { label: course.category, to: `/courses?category=${course.categorySlug}` },
    { label: course.title },
  ];

  const firstLesson = curriculum[0]?.lessons?.[0] || {
    title: 'Course Introduction',
    duration: '10 min',
    isPreview: false,
  };
  const canPlayFirstLesson = isEnrolled || isAdmin || Boolean(firstLesson.isPreview);
  const activeVideo =
    previewLesson && (isEnrolled || isAdmin || previewLesson.isPreview)
      ? resolveLessonVideo(previewLesson.videoUrl)
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Breadcrumb items={breadcrumbs} />

      {course.published === false && isAdmin && (
        <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center justify-between">
          <span>⚠️ <strong>Admin Preview Mode:</strong> This course is currently Draft.</span>
          <Link to={`/admin/courses/${course.id}/edit`}>
            <Button size="sm" variant="outline">Edit in Admin</Button>
          </Link>
        </div>
      )}

      {/* Main Course Header & Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Main Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">
                {course.category} • {course.level}
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              {course.subtitle}
            </p>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <Rating rating={course.rating || 5} reviewCount={course.reviewCount || 1} size="md" />
              <span>•</span>
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <img
                  src={course.instructor?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={course.instructor?.name || 'Instructor'}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span>
                  Instructor: {course.instructor?.name || 'Platform Educator'} ({course.instructor?.role || 'Educator'})
                </span>
              </div>
            </div>
          </div>

          {/* Highlights Row */}
          <div className="grid grid-cols-3 gap-3 text-xs py-3 border-y border-slate-200">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block text-[10px]">Total Duration</span>
                <strong className="text-slate-900">{course.duration}</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block text-[10px]">Curriculum</span>
                <strong className="text-slate-900">{course.lessonsCount || 0} Lessons</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block text-[10px]">Companion Notes</span>
                <strong className="text-slate-900">
                  {hasCompanionPdf ? 'Protected PDF' : 'Included'}
                </strong>
              </div>
            </div>
          </div>

          {/* What You'll Learn Box */}
          {whatYouWillLearn.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
              <h3 className="text-base font-bold text-slate-900">What You Will Learn</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
                {whatYouWillLearn.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Requirements */}
          {requirements.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Requirements & Prerequisites</h3>
              <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                {requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Sticky Video Card & Pricing (5 cols) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden">
            {/* Thumbnail */}
            <div className="relative aspect-video bg-slate-900">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    if (canPlayFirstLesson) {
                      setPreviewLesson(firstLesson);
                    } else {
                      showToast('Enroll in this course to unlock video lessons.', 'info');
                    }
                  }}
                  className="w-14 h-14 rounded-full bg-white/90 hover:bg-white text-indigo-600 flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                  aria-label="Play course intro"
                >
                  <PlayCircle className="w-8 h-8 fill-indigo-600 text-white ml-0.5" />
                </button>
              </div>
              <span className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded">
                {canPlayFirstLesson ? 'Click to preview lesson' : 'Enroll to unlock full course'}
              </span>
            </div>

            {/* Price & Actions Box */}
            <div className="p-6 space-y-5">
              {isEnrolled && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span><strong>Enrolled!</strong> Full access unlocked.</span>
                  </div>
                  {hasCompanionPdf && (
                    <Link to={`/dashboard/courses/${course.id}/read`}>
                      <Button size="sm" variant="success" className="text-xs">
                        Read Notes PDF →
                      </Button>
                    </Link>
                  )}
                </div>
              )}

              <div>
                <PriceDisplay
                  price={course.price}
                  originalPrice={course.originalPrice}
                  size="lg"
                />
                <span className="text-xs text-slate-500 mt-1 block">
                  Includes video modules & DRM-protected companion PDF notes
                </span>
              </div>

              <div className="space-y-2.5">
                {isEnrolled ? (
                  hasCompanionPdf ? (
                    <Link to={`/dashboard/courses/${course.id}/read`} className="block">
                      <Button
                        size="lg"
                        variant="success"
                        className="w-full font-bold shadow-xs gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Read Companion Notes PDF</span>
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      size="lg"
                      onClick={() => setPreviewLesson(firstLesson)}
                      className="w-full font-bold shadow-xs bg-emerald-600 hover:bg-emerald-700 gap-2"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Start Watching Lessons</span>
                    </Button>
                  )
                ) : (
                  <>
                    <Button
                      size="lg"
                      onClick={handleEnrollNow}
                      className="w-full font-bold shadow-xs"
                    >
                      Enroll Now via UPI
                    </Button>

                    <div className="flex items-center gap-2">
                      <Button
                        size="md"
                        variant={inCart ? 'secondary' : 'outline'}
                        onClick={() => addToCart(course, 'course')}
                        className="flex-1 font-semibold"
                      >
                        <ShoppingBag className="w-4 h-4 mr-1.5" />
                        {inCart ? 'Added to Cart' : 'Add to Cart'}
                      </Button>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(course)}
                        className={`p-2.5 rounded-lg border transition-colors flex items-center justify-center cursor-pointer ${
                          isFavorited
                            ? 'border-red-200 bg-red-50 text-red-600'
                            : 'border-slate-300 hover:bg-slate-100 text-slate-600'
                        }`}
                        aria-label="Save to wishlist"
                      >
                        <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Guarantees */}
              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Curriculum & notes unlock after UPI UTR verification</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Protected in-app Google Drive PDF notes included</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Curriculum Accordion Section */}
      <div className="pt-8 border-t border-slate-200 space-y-6 max-w-4xl">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
            Syllabus
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
            Course Curriculum
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {curriculum.length} modules • {course.lessonsCount || 0} lessons • {course.duration} total video length
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs divide-y divide-slate-200">
          {curriculum.map((module, mIdx) => (
            <div key={mIdx} className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {module.moduleTitle}
                </h4>
                <span className="text-xs text-slate-500 font-medium">
                  {module.lessons?.length || 0} lessons
                </span>
              </div>

              <div className="space-y-1.5 pl-2 sm:pl-4 border-l-2 border-indigo-100">
                {(module.lessons || []).map((lesson, lIdx) => {
                  const canWatch = lesson.isPreview || isEnrolled || isAdmin;
                  return (
                    <div
                      key={lIdx}
                      className="flex items-center justify-between py-1.5 text-xs text-slate-700 hover:text-indigo-600 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {canWatch ? (
                          <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span>{lesson.title}</span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-slate-500">{lesson.duration}</span>
                        {canWatch && (
                          <button
                            type="button"
                            onClick={() => setPreviewLesson(lesson)}
                            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded cursor-pointer"
                          >
                            {isEnrolled ? 'Watch' : 'Preview'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lesson Player Modal */}
      <Modal
        isOpen={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={isEnrolled || isAdmin ? 'Lesson Player' : 'Free Lesson Preview'}
        subtitle={previewLesson?.title}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center text-white relative overflow-hidden">
            {activeVideo?.kind === 'iframe' ? (
              <iframe
                src={activeVideo.src}
                title={previewLesson?.title || 'Course Video'}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : activeVideo?.kind === 'video' ? (
              <video
                src={activeVideo.src}
                controls
                controlsList="nodownload"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center space-y-2 p-6">
                <div className="w-16 h-16 rounded-full bg-indigo-600/80 flex items-center justify-center mx-auto mb-3">
                  <PlayCircle className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold">{previewLesson?.title}</h4>
                <p className="text-xs text-slate-400 max-w-md">
                  Video link has not been added for this lesson yet. Check the companion PDF notes or contact support.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500">
              Duration: {previewLesson?.duration}
            </span>
            {isEnrolled || isAdmin ? (
              <Button size="sm" onClick={() => setPreviewLesson(null)}>
                Close Player
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  setPreviewLesson(null);
                  handleEnrollNow();
                }}
              >
                Enroll To Unlock Full Course
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CourseDetailsPage;
