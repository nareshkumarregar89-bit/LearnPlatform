import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  DownloadCloud, 
  CheckCircle2, 
  Heart, 
  ShoppingBag, 
  Clock, 
  Globe, 
  Calendar, 
  ShieldCheck, 
  Eye, 
  Share2, 
  AlertTriangle, 
  ArrowLeft 
} from 'lucide-react';
import Breadcrumb from '../../components/common/Breadcrumb';
import Rating from '../../components/common/Rating';
import PriceDisplay from '../../components/common/PriceDisplay';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { getNoteById, getNoteContent } from '../../services/notesService';
import { checkUserNoteAccess } from '../../services/ordersService';
import { getDrivePreviewUrl } from '../../utils/googleDrive';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isItemInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOwned, setIsOwned] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      setLoading(true);
      try {
        const data = await getNoteById(id);

        if (data) {
          const userId = currentUser?.uid || userProfile?.uid;
          const userRole = userProfile?.role || (isAdmin ? 'admin' : 'student');
          const access = await checkUserNoteAccess(userId, data.id, userRole);
          setIsOwned(access);

          if (access || isAdmin) {
            const protectedContent = await getNoteContent(data.id);
            setNote(
              protectedContent
                ? {
                    ...data,
                    driveUrl: protectedContent.driveUrl || data.driveUrl || '',
                    previewUrl: protectedContent.previewUrl || data.previewUrl || '',
                  }
                : data
            );
          } else {
            setNote(data);
          }
        } else {
          setNote(null);
        }
      } catch (err) {
        console.error('Error fetching note details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id, currentUser, userProfile, isAdmin]);

  if (loading) {
    return <LoadingState message="Loading study note details..." className="min-h-[50vh]" />;
  }

  // If note doesn't exist, show error view
  if (!note) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Study Note Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested study note does not exist or may have been removed.
        </p>
        <Link to="/notes">
          <Button size="sm">Browse All Notes</Button>
        </Link>
      </div>
    );
  }

  // If note is UNPUBLISHED and user is not an admin, block access!
  if (note.published === false && !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Note Not Yet Published</h2>
        <p className="text-xs text-slate-500">
          This study material is currently in draft mode and undergoing review. Please check back later.
        </p>
        <Link to="/notes">
          <Button size="sm">Return to Notes</Button>
        </Link>
      </div>
    );
  }

  const inCart = isItemInCart(note.id);
  const isFavorited = isInWishlist(note.id);
  const canAccessPdf = isOwned || isAdmin;
  const driveEmbedUrl = canAccessPdf && note.driveUrl ? getDrivePreviewUrl(note.driveUrl) : null;

  const handleBuyNow = () => {
    if (!inCart) {
      addToCart(note, 'note');
    }
    navigate('/cart');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard!', 'success');
    }
  };

  const breadcrumbs = [
    { label: 'Notes', to: '/notes' },
    { label: note.category || 'Study Material', to: `/notes?category=${note.categorySlug || 'all'}` },
    { label: note.title },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Breadcrumb Navigation */}
      <Breadcrumb items={breadcrumbs} />

      {/* Admin Draft Banner if viewing unpublished note as admin */}
      {note.published === false && isAdmin && (
        <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center justify-between">
          <span>⚠️ <strong>Admin Preview Mode:</strong> This note is currently set to Draft (hidden from normal students).</span>
          <Link to={`/admin/notes/${note.id}/edit`}>
            <Button size="sm" variant="outline">Edit in Admin</Button>
          </Link>
        </div>
      )}

      {/* Main Top Section: Visual Cover (Left) + Purchase Info (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Cover & Preview Trigger (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`relative rounded-2xl bg-gradient-to-br ${note.coverColor || 'from-indigo-600 to-blue-700'} p-6 sm:p-8 text-white aspect-[4/5] flex flex-col justify-between shadow-xl overflow-hidden border border-slate-800/10`}>
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:16px_16px]" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider bg-black/30 backdrop-blur-xs px-2.5 py-1 rounded text-white">
                {note.category}
              </span>
              <span className="text-xs font-semibold bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded">
                PDF Resource
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs text-white/80 font-medium">
                <FileText className="w-4 h-4" />
                <span>Verified Study Material</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight drop-shadow-sm">
                {note.title}
              </h2>
              {note.subtitle && (
                <p className="text-xs sm:text-sm text-white/90 font-medium leading-relaxed">
                  {note.subtitle}
                </p>
              )}
            </div>

            <div className="relative z-10 pt-4 border-t border-white/20 flex items-center justify-between text-xs text-white/90">
              <span>{note.pages} Indexed Pages</span>
              <span>{note.language || 'English'}</span>
            </div>
          </div>

          {/* Interactive Preview Trigger (Only shown to verified owners / admins) */}
          {canAccessPdf && driveEmbedUrl ? (
            <button
              type="button"
              onClick={() => setPreviewModalOpen(true)}
              className="w-full py-3 px-4 bg-white border border-slate-300 hover:border-indigo-400 rounded-xl text-xs sm:text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors shadow-2xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-indigo-600" />
              <span>Preview Document In-Browser</span>
            </button>
          ) : (
            <div className="w-full py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 flex items-center justify-center gap-2 text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Protected PDF — Unlocks in your Secure Reader after purchase</span>
            </div>
          )}
        </div>

        {/* Right Column: Title, Metadata, Pricing, Actions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">
                {note.category}
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {note.title}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              {note.description || note.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <Rating rating={note.rating || 5} reviewCount={note.reviewCount || 1} size="md" />
              <span>•</span>
              <span className="text-slate-700 font-medium">Subject: {note.subject || 'General'}</span>
              <span>•</span>
              <span className="text-slate-700 font-medium">{note.semester || 'All Levels'}</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/90 space-y-4">
            {isOwned && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>You own this study guide!</strong> Lifetime license active.</span>
                </div>
                <Link to={`/dashboard/notes/${note.id}/read`}>
                  <Button size="sm" variant="success" className="text-xs">
                    Read Now →
                  </Button>
                </Link>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-medium block mb-1">
                  One-time payment • Lifetime access
                </span>
                <PriceDisplay
                  price={note.price}
                  originalPrice={note.originalPrice}
                  size="lg"
                />
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Direct UPI Accepted
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              {isOwned ? (
                <Link to={`/dashboard/notes/${note.id}/read`} className="w-full sm:flex-1">
                  <Button
                    size="lg"
                    variant="success"
                    className="w-full font-bold shadow-xs"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    <span>Open in Secure Reader</span>
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={handleBuyNow}
                    className="w-full sm:flex-1 font-bold shadow-xs bg-indigo-600 hover:bg-indigo-700"
                  >
                    Buy Now
                  </Button>

                  <Button
                    size="lg"
                    variant={inCart ? 'secondary' : 'outline'}
                    onClick={() => addToCart(note, 'note')}
                    className="w-full sm:flex-1 font-semibold"
                  >
                    <ShoppingBag className="w-4 h-4 mr-1.5" />
                    {inCart ? 'Added to Cart' : 'Add to Cart'}
                  </Button>
                </>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(note)}
                className={`p-3 rounded-lg border transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
                  isFavorited
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-slate-300 hover:bg-slate-100 text-slate-600'
                }`}
                aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Key Specs Checklist */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px]">Length</span>
              <strong className="text-slate-900">{note.pages} Pages</strong>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px]">Language</span>
              <strong className="text-slate-900">{note.language || 'English'}</strong>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px]">Format</span>
              <strong className="text-slate-900">High-DPI PDF</strong>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px]">Storage</span>
              <strong className="text-slate-900">Google Drive</strong>
            </div>
          </div>

          {/* Included Features Bullet Points */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              What Is Included In This Study Material:
            </h4>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Lifetime access unlocked once your UPI UTR payment is verified</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>In-app protected PDF reading (no direct file link sharing)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Full bookmarked index, chapter summaries, and solved exam problems</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Distraction-free reading with dark mode, zoom controls, and fullscreen view</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Google Drive Responsive PDF Preview Modal (verified owners/admins only) */}
      {canAccessPdf && driveEmbedUrl && (
        <Modal
          isOpen={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          title="Study Material Preview"
          subtitle={`Viewing sample document for "${note.title}"`}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-4">
            <div className="aspect-[4/3] w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
              <iframe
                src={driveEmbedUrl}
                title="Google Drive Document Preview"
                className="w-full h-full border-0"
                allow="autoplay"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Total {note.pages} pages in full download
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewModalOpen(false)}
                >
                  Close Preview
                </Button>
                <Button size="sm" onClick={handleBuyNow}>
                  Get Full Material ({note.price ? `₹${note.price}` : 'Buy'})
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
};

export default ProductDetailsPage;
