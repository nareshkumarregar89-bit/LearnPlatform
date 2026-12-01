import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
  BookOpen,
  FileText,
  Video,
} from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import SecurePdfReader from '../../components/reader/SecurePdfReader';
import { getNoteById, getNoteContent } from '../../services/notesService';
import { getCourseById, getCourseContent } from '../../services/coursesService';
import { checkUserNoteAccess, checkUserCourseAccess } from '../../services/ordersService';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

export const SecureReaderPage = ({ itemType = 'note' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const { addToCart, isItemInCart } = useCart();

  const [item, setItem] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const isCourse = itemType === 'course';
  const backPath = isCourse ? '/dashboard/courses' : '/dashboard/notes';
  const catalogPath = isCourse ? `/courses/${id}` : `/notes/${id}`;

  useEffect(() => {
    const verifyAndLoad = async () => {
      setLoading(true);
      try {
        const fetched = isCourse ? await getCourseById(id) : await getNoteById(id);

        if (fetched) {
          const userId = currentUser?.uid || userProfile?.uid;
          const userRole = userProfile?.role || (isAdmin ? 'admin' : 'student');
          const accessGranted = isCourse
            ? await checkUserCourseAccess(userId, fetched.id, userRole)
            : await checkUserNoteAccess(userId, fetched.id, userRole);
          setHasAccess(accessGranted);

          if (accessGranted) {
            const content = isCourse
              ? await getCourseContent(fetched.id)
              : await getNoteContent(fetched.id);
            setItem(
              content
                ? {
                    ...fetched,
                    driveUrl: content.driveUrl || fetched.driveUrl || '',
                    ...(content.previewUrl ? { previewUrl: content.previewUrl } : {}),
                    ...(content.curriculum ? { curriculum: content.curriculum } : {}),
                  }
                : fetched
            );
          } else {
            setItem(fetched);
          }
        } else {
          setItem(null);
        }
      } catch (err) {
        console.error('Error verifying reader access:', err);
      } finally {
        setLoading(false);
      }
    };

    verifyAndLoad();
  }, [id, isCourse, currentUser, userProfile, isAdmin]);

  if (loading) {
    return <LoadingState message="Verifying student license & decrypting reader..." className="min-h-[60vh]" />;
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">
          {isCourse ? 'Course Not Found' : 'Study Note Not Found'}
        </h2>
        <p className="text-xs text-slate-500">
          The requested study material does not exist or has been removed.
        </p>
        <Link to={backPath}>
          <Button size="sm">Back to Library</Button>
        </Link>
      </div>
    );
  }

  if (!hasAccess) {
    const inCart = isItemInCart(item.id);
    const handleBuyNow = () => {
      if (!inCart) {
        addToCart(item, isCourse ? 'course' : 'note');
      }
      navigate('/cart');
    };

    return (
      <div className="max-w-2xl mx-auto py-12 px-4 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-8 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100/70 px-2.5 py-1 rounded">
              Purchase Required
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Access Restricted to Verified Buyers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              You haven't unlocked <strong className="text-slate-900">"{item.title}"</strong> yet. Complete payment via UPI to gain lifetime reading access in this secure viewer.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-left">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${item.coverColor || 'from-indigo-600 to-blue-700'} text-white flex items-center justify-center shrink-0 shadow-2xs`}>
                {isCourse ? <Video className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm truncate max-w-xs">{item.title}</h4>
                <p className="text-xs text-slate-500">
                  {item.category} • {isCourse ? `${item.lessonsCount || 0} Lessons` : `${item.pages || 0} Pages`}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block line-through">
                {formatCurrency(item.originalPrice || item.price * 1.5)}
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatCurrency(item.price)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={backPath} className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full">
                Return to Library
              </Button>
            </Link>

            <Button
              variant="primary"
              size="md"
              onClick={handleBuyNow}
              className="w-full sm:w-auto font-bold shadow-xs gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Unlock via UPI ({formatCurrency(item.price)})</span>
            </Button>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Lifetime Access Guarantee • Zero-Fee Direct UPI Payment</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button and quick metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to={backPath}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            title="Back to library"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {isCourse ? 'Course Companion Notes PDF' : 'Verified Purchase'}
              </span>
              <span className="text-xs text-slate-500">• {item.category}</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight line-clamp-1">
              {item.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link to={catalogPath}>
            <Button size="sm" variant="outline">
              {isCourse ? 'View Course Curriculum' : 'View Catalog Page'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Embedded Secure Watermarked Google Drive Reader */}
      <SecurePdfReader
        note={item}
        user={currentUser || userProfile}
        isAdmin={isAdmin}
        editPath={isCourse ? `/admin/courses/${item.id}/edit` : `/admin/notes/${item.id}/edit`}
      />

      {/* Synopsis */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>{isCourse ? 'About This Course & Companion PDF' : 'About This Study Guide'}</span>
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          {item.description || item.fullDescription || item.shortDescription || 'Complete study notes and reference material.'}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs border-t border-slate-100">
          <div>
            <span className="text-slate-400 block text-[10px]">{isCourse ? 'Instructor' : 'Subject'}</span>
            <strong className="text-slate-700">
              {isCourse ? (item.instructor?.name || 'Platform Educator') : (item.subject || 'General')}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">{isCourse ? 'Level' : 'Target Level'}</span>
            <strong className="text-slate-700">
              {isCourse ? (item.level || 'All Levels') : (item.semester || 'All Levels')}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">{isCourse ? 'Duration' : 'Language'}</span>
            <strong className="text-slate-700">
              {isCourse ? (item.duration || 'Self-Paced') : (item.language || 'English')}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">Format</span>
            <strong className="text-slate-700">
              {isCourse ? 'Google Drive PDF' : `${item.pages || 'PDF'} Pages`}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecureReaderPage;
