import React, { useState, useEffect } from 'react';
import { 
  Tag, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle 
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { 
  getCategories, 
  createCategory, 
  updateCategory, 
  deleteCategory 
} from '../../services/categoriesService';
import { useToast } from '../../context/ToastContext';

export const AdminCategoriesPage = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState('BookOpen');
  const [saving, setSaving] = useState(false);

  // Delete confirmation state
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategoriesData = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Error loading categories:', err);
      showToast('Could not load categories.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategoriesData();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setShortName('');
    setDescription('');
    setIconName('BookOpen');
    setCategoryModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name || '');
    setShortName(cat.shortName || cat.name || '');
    setDescription(cat.description || '');
    setIconName(cat.iconName || 'BookOpen');
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Category name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        shortName: shortName.trim() || name.trim(),
        description: description.trim(),
        iconName: iconName.trim(),
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? { ...c, ...payload } : c))
        );
        showToast(`Category "${name}" updated successfully!`, 'success');
      } else {
        const newCat = await createCategory(payload);
        setCategories((prev) => [...prev, newCat]);
        showToast(`Category "${name}" created successfully!`, 'success');
      }

      setCategoryModalOpen(false);
    } catch (err) {
      console.error('Save category error:', err);
      showToast('Could not save category: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (cat) => {
    const newStatus = cat.enabled !== undefined ? !cat.enabled : false;
    try {
      await updateCategory(cat.id, { enabled: newStatus });
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, enabled: newStatus } : c))
      );
      showToast(`Category ${newStatus ? 'enabled' : 'disabled'}!`, 'info');
    } catch (err) {
      console.error('Toggle category error:', err);
      showToast('Could not update category status.', 'error');
    }
  };

  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    setDeleting(true);
    try {
      await deleteCategory(categoryToDelete.id, categoryToDelete.slug);
      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
      showToast(`Category "${categoryToDelete.name}" deleted.`, 'success');
      setCategoryToDelete(null);
    } catch (err) {
      console.error('Delete category error:', err);
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Categories & Subject Taxonomy ({categories.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Organize study materials into subjects and curriculums.
          </p>
        </div>

        <Button
          size="md"
          className="gap-1.5 shadow-xs font-bold"
          onClick={openAddModal}
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </Button>
      </div>

      {loading ? (
        <LoadingState message="Loading categories..." className="min-h-[30vh]" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Category Name</th>
                  <th className="py-3 px-4 font-semibold">Slug Identifier</th>
                  <th className="py-3 px-4 font-semibold">Description</th>
                  <th className="py-3 px-4 font-semibold">Notes Assigned</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {cat.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {cat.slug || cat.id}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs text-slate-500 truncate">
                      {cat.description || '—'}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {cat.notesCount || 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(cat)}
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                          cat.enabled !== false
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {cat.enabled !== false ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Enabled</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-slate-400" />
                            <span>Disabled</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="text-indigo-600 hover:text-indigo-900 font-bold p-1 cursor-pointer"
                        title="Edit category"
                      >
                        <Edit className="w-3.5 h-3.5 inline" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoryToDelete(cat)}
                        className="text-slate-400 hover:text-red-600 font-bold p-1 cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        subtitle="Manage subject taxonomy and catalog sorting"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <Input
            label="Category Name *"
            placeholder="e.g. Exam Preparation"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Short Name / Label"
            placeholder="e.g. Exams"
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Short description of this subject category..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCategoryModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={saving}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirmation Modal */}
      <Modal
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        title="Confirm Category Deletion"
        subtitle={`Are you sure you want to delete "${categoryToDelete?.name}"?`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p>
              Deleting a category is strictly guarded: if any notes currently reference this category, the deletion will be rejected to protect data integrity.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCategoryToDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={confirmDeleteCategory}
              isLoading={deleting}
            >
              Delete Category
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminCategoriesPage;
