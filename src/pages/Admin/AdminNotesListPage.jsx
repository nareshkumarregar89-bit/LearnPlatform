import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Search, 
  AlertTriangle 
} from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { 
  getAllNotes, 
  deleteNote, 
  togglePublishNote, 
  toggleFeatureNote 
} from '../../services/notesService';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminNotesListPage = () => {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Delete confirmation modal state
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadNotes = async () => {
    setLoading(true);
    try {
      const data = await getAllNotes();
      setNotes(data);
    } catch (err) {
      console.error('Error fetching admin notes:', err);
      showToast('Could not load notes from database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleTogglePublish = async (note) => {
    try {
      await togglePublishNote(note.id, note.published);
      setNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, published: !n.published } : n))
      );
      showToast(
        `Note ${!note.published ? 'published live' : 'moved to draft'}!`,
        'success'
      );
    } catch (err) {
      console.error('Toggle publish error:', err);
      showToast('Could not update published status.', 'error');
    }
  };

  const handleToggleFeature = async (note) => {
    try {
      await toggleFeatureNote(note.id, note.featured);
      setNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, featured: !n.featured } : n))
      );
      showToast(
        `Note ${!note.featured ? 'marked as featured' : 'unfeatured'}!`,
        'success'
      );
    } catch (err) {
      console.error('Toggle feature error:', err);
      showToast('Could not update featured status.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!noteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteNote(noteToDelete.id);
      setNotes((prev) => prev.filter((n) => n.id !== noteToDelete.id));
      showToast(`Note "${noteToDelete.title}" deleted successfully.`, 'success');
      setNoteToDelete(null);
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Could not delete note: ' + err.message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.category?.toLowerCase().includes(q) ||
      n.subject?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Study Notes Catalog ({notes.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Publish, edit pricing, manage Google Drive PDF attachments, or archive materials.
          </p>
        </div>

        <Link to="/admin/notes/new">
          <Button size="md" className="gap-1.5 shadow-xs font-bold">
            <Plus className="w-4 h-4" />
            <span>Add New Note</span>
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Filter notes by title or category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
        />
      </div>

      {/* Notes Table */}
      {loading ? (
        <LoadingState message="Loading notes list..." className="min-h-[30vh]" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Title & Subject</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Pages</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Featured</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredNotes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No study notes found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredNotes.map((note) => (
                    <tr key={note.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Title & Subject */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-slate-900 line-clamp-1 leading-snug">
                          {note.title}
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {note.subject || 'General'} • {note.language || 'English'}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-[11px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {note.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900">
                        {formatCurrency(note.price)}
                      </td>

                      {/* Pages */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        {note.pages} pages
                      </td>

                      {/* Published Status Toggle */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(note)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                            note.published
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                          }`}
                          title="Click to toggle published status"
                        >
                          {note.published ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-slate-400" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Featured Toggle */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleFeature(note)}
                          className={`p-1 rounded cursor-pointer transition-colors ${
                            note.featured ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'
                          }`}
                          title={note.featured ? 'Featured on home' : 'Click to feature on home'}
                        >
                          <Star className={`w-4 h-4 ${note.featured ? 'fill-current' : ''}`} />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/notes/${note.id}`}
                          target="_blank"
                          className="text-slate-500 hover:text-slate-800 font-semibold p-1"
                          title="View live student page"
                        >
                          <Eye className="w-3.5 h-3.5 inline" />
                        </Link>

                        <Link
                          to={`/admin/notes/${note.id}/edit`}
                          className="text-indigo-600 hover:text-indigo-900 font-bold p-1"
                          title="Edit note"
                        >
                          <Edit className="w-3.5 h-3.5 inline" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setNoteToDelete(note)}
                          className="text-slate-400 hover:text-red-600 font-bold p-1 cursor-pointer"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        title="Confirm Deletion"
        subtitle={`Are you sure you want to delete "${noteToDelete?.title}"?`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p>
              This action cannot be undone. Normal students will no longer be able to discover or access this study note.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNoteToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={confirmDelete}
              isLoading={isDeleting}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminNotesListPage;
