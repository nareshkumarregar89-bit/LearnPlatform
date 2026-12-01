import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  BookOpen, 
  ShieldCheck, 
  Eye, 
  Lock, 
  ExternalLink,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { getUserPurchasedNotes } from '../../services/ordersService';

export const MyNotesPage = () => {
  const { currentUser, userProfile } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPurchasedNotes = async () => {
      setLoading(true);
      try {
        const userId = currentUser?.uid || userProfile?.uid;
        if (!userId) {
          setNotes([]);
          return;
        }
        const userNotes = await getUserPurchasedNotes(userId);
        setNotes(userNotes);
      } catch (err) {
        console.error('Error fetching purchased notes:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPurchasedNotes();
  }, [currentUser, userProfile]);

  if (loading) {
    return <LoadingState message="Loading your licensed study notes..." className="min-h-[50vh]" />;
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            My Study Notes & PDFs ({notes.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Access and read your purchased notes in the secure in-browser reader.
          </p>
        </div>

        <Link to="/notes">
          <Button size="sm" variant="outline">
            + Browse More Notes
          </Button>
        </Link>
      </div>

      {/* Security Notice Banner */}
      <div className="p-3.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl text-xs text-indigo-900 flex items-start sm:items-center gap-3">
        <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <strong className="font-bold">Protected In-App Study Reader:</strong>
          <p className="text-[11px] text-indigo-700/90 leading-relaxed">
            Read your purchased study notes cleanly inside our distraction-free viewer with zoom, full-screen, and dark mode.
          </p>
        </div>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No study notes purchased yet"
          description="Explore our high-yield exam notes, formula sheets, and handwritten summaries in the store."
          actionLabel="Browse Study Notes"
          onAction={() => window.location.href = '/notes'}
        />
      ) : (
        /* Notes Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-14 rounded-lg bg-gradient-to-br ${note.coverColor || 'from-indigo-600 to-blue-700'} text-white flex flex-col items-center justify-center shrink-0 shadow-2xs`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {note.category}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2">
                      {note.title}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Access Status</span>
                    <strong className="text-emerald-700 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Lifetime Access
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Total Pages</span>
                    <strong className="text-slate-700">{note.pages || 100} Pages</strong>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <Link to={`/dashboard/notes/${note.id}/read`} className="flex-1">
                  <Button
                    size="sm"
                    variant="primary"
                    className="w-full text-xs font-bold gap-1.5 bg-indigo-600 hover:bg-indigo-700 shadow-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open Secure Reader</span>
                  </Button>
                </Link>

                <Link to={`/notes/${note.id}`}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs font-semibold px-3 text-slate-600"
                    title="View Catalog Details"
                  >
                    Details
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyNotesPage;
