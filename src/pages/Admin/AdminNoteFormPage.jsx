import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  ExternalLink, 
  ArrowLeft, 
  HelpCircle 
} from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { createNote, getNoteById, getNoteContent, updateNote } from '../../services/notesService';
import { getCategories } from '../../services/categoriesService';
import { 
  extractDriveFileId, 
  isValidDriveUrl, 
  getDrivePreviewUrl, 
  getDriveDownloadUrl, 
  getDriveThumbnailUrl 
} from '../../utils/googleDrive';
import { useToast } from '../../context/ToastContext';

export const AdminNoteFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('All Levels');
  const [language, setLanguage] = useState('English');
  const [price, setPrice] = useState('299');
  const [originalPrice, setOriginalPrice] = useState('499');
  const [pages, setPages] = useState('120');
  const [driveUrl, setDriveUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);

  // Google Drive validation state
  const [driveFileId, setDriveFileId] = useState(null);
  const [drivePreviewOpen, setDrivePreviewOpen] = useState(false);
  const [errors, setErrors] = useState({});

  // Load categories and note data if editing
  useEffect(() => {
    const init = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
        if (cats.length > 0 && !categoryId) {
          setCategoryId(cats[0].slug || cats[0].id);
        }

        if (isEditing) {
          const [noteData, noteContent] = await Promise.all([
            getNoteById(id),
            getNoteContent(id),
          ]);
          if (noteData) {
            const resolvedDriveUrl = noteContent?.driveUrl || noteData.driveUrl || '';
            setTitle(noteData.title || '');
            setDescription(noteData.description || noteData.shortDescription || '');
            setCategoryId(noteData.categorySlug || noteData.categoryId || '');
            setSubject(noteData.subject || '');
            setSemester(noteData.semester || 'All Levels');
            setLanguage(noteData.language || 'English');
            setPrice(String(noteData.price || ''));
            setOriginalPrice(String(noteData.originalPrice || ''));
            setPages(String(noteData.pages || ''));
            setDriveUrl(resolvedDriveUrl);
            setThumbnailUrl(noteData.thumbnailUrl || '');
            setPublished(noteData.published !== undefined ? noteData.published : true);
            setFeatured(Boolean(noteData.featured));

            // Validate drive link
            if (resolvedDriveUrl) {
              const fileId = extractDriveFileId(resolvedDriveUrl);
              setDriveFileId(fileId);
            }
          } else {
            showToast('Note not found.', 'error');
            navigate('/admin/notes');
          }
        }
      } catch (err) {
        console.error('Error loading note form data:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id, isEditing]);

  // Handle Google Drive URL change & instant validation
  const handleDriveUrlChange = (value) => {
    setDriveUrl(value);
    const fileId = extractDriveFileId(value);
    setDriveFileId(fileId);

    if (value.trim() && !fileId) {
      setErrors((prev) => ({
        ...prev,
        driveUrl: 'Invalid Google Drive link. Please paste a standard sharing link (e.g. https://drive.google.com/file/d/XXXX/view)',
      }));
    } else {
      setErrors((prev) => ({ ...prev, driveUrl: null }));
    }
  };

  // Validation
  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is required';
    if (!categoryId) errs.categoryId = 'Category selection is required';
    if (!subject.trim()) errs.subject = 'Subject is required';

    if (!price || isNaN(price) || Number(price) < 0) {
      errs.price = 'Valid price is required';
    }

    if (!pages || isNaN(pages) || Number(pages) <= 0) {
      errs.pages = 'Page count must be a positive number';
    }

    if (!driveUrl.trim()) {
      errs.driveUrl = 'Google Drive PDF URL is required';
    } else if (!extractDriveFileId(driveUrl)) {
      errs.driveUrl = 'Please provide a valid Google Drive file share URL';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Save handler
  const handleSave = async (publishStatus = published) => {
    if (!validate()) {
      showToast('Please fix validation errors before saving.', 'error');
      return;
    }

    setSaving(true);
    try {
      const selectedCatObj = categories.find(
        (c) => c.slug === categoryId || c.id === categoryId
      );

      const notePayload = {
        title: title.trim(),
        description: description.trim(),
        shortDescription: description.substring(0, 160).trim(),
        categoryId: categoryId,
        category: selectedCatObj ? selectedCatObj.name : categoryId,
        categorySlug: selectedCatObj ? selectedCatObj.slug : categoryId,
        subject: subject.trim(),
        semester,
        language,
        price: Number(price),
        originalPrice: Number(originalPrice) || Number(price),
        pages: Number(pages),
        driveUrl: driveUrl.trim(),
        previewUrl: getDrivePreviewUrl(driveUrl.trim()),
        thumbnailUrl: thumbnailUrl.trim() || getDriveThumbnailUrl(driveUrl.trim()),
        published: publishStatus,
        featured,
      };

      if (isEditing) {
        await updateNote(id, notePayload);
        showToast('Study note updated successfully!', 'success');
      } else {
        await createNote(notePayload);
        showToast('New study note published to store!', 'success');
      }

      navigate('/admin/notes');
    } catch (err) {
      console.error('Save note error:', err);
      showToast('Error saving note: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading study note..." className="min-h-[50vh]" />;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/notes"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            title="Back to notes list"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Study Note' : 'Add New Study Note'}
            </h2>
            <p className="text-xs text-slate-500">
              Attach Google Drive PDF, set pricing, and publish to the store.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleSave(false)}
            disabled={saving}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => handleSave(true)}
            isLoading={saving}
          >
            {isEditing ? 'Save Changes' : 'Publish Note'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        
        {/* Section 1: Basic Information */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>1. Basic Information</span>
          </h3>

          <Input
            label="Note Title *"
            placeholder="e.g. Complete Dynamic Programming Master Notes"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
            }}
            error={errors.title}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug || c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Subject / Topic *"
              placeholder="e.g. Mathematics / General Studies"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              error={errors.subject}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Level
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value="All Levels">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Exam Prep">Exam Prep</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="e.g. English"
            />

            <Input
              label="Total Pages *"
              type="number"
              placeholder="e.g. 180"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              error={errors.pages}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Description & Topics Covered
            </label>
            <textarea
              rows={4}
              placeholder="Detailed description of topics, chapters, key concepts, and solved questions covered in this guide..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 leading-relaxed"
            />
          </div>
        </div>

        {/* Section 2: Google Drive PDF Storage */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-emerald-600" />
              <span>2. Google Drive PDF Attachment</span>
            </h3>
            <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Cloud Storage: Google Drive
            </span>
          </div>

          <div className="space-y-2">
            <Input
              label="Google Drive Sharing Link *"
              placeholder="https://drive.google.com/file/d/1A2b3C4d.../view?usp=sharing"
              value={driveUrl}
              onChange={(e) => handleDriveUrlChange(e.target.value)}
              error={errors.driveUrl}
              required
            />
            <p className="text-[11px] text-slate-500">
              Paste the "Anyone with link can view" sharing URL of your PDF on Google Drive. Students will read it inside our protected Secure Reader (no raw Drive link exposed).
            </p>
          </div>

          {/* Real-time Drive Link Detection & Confirmation Area */}
          {driveFileId ? (
            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Google Drive File Detected Successfully!</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-900 bg-emerald-200/60 px-2 py-0.5 rounded">
                  ID: {driveFileId}
                </span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setDrivePreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition-colors shadow-2xs cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Test In-App Preview</span>
                </button>

                <a
                  href={getDriveDownloadUrl(driveUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-emerald-700 hover:underline font-semibold"
                >
                  <span>Test Direct Download Link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ) : driveUrl.trim() ? (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>Could not extract Google Drive file ID from this URL. Please verify the link format.</span>
            </div>
          ) : null}
        </div>

        {/* Section 3: Pricing & Visibility */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <span>3. Pricing & Store Visibility</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Selling Price (₹ INR) *"
              type="number"
              placeholder="299"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              required
            />

            <Input
              label="Original Strikethrough Price (₹ INR)"
              type="number"
              placeholder="499"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <label className="flex items-center gap-2.5 text-xs text-slate-800 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Published (Visible to students in store)</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-800 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Featured on Platform Home Page</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => navigate('/admin/notes')}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => handleSave(true)}
            isLoading={saving}
            className="font-bold shadow-xs"
          >
            {isEditing ? 'Save Changes' : 'Publish Note'}
          </Button>
        </div>

      </div>

      {/* Google Drive In-App Preview Modal */}
      <Modal
        isOpen={drivePreviewOpen}
        onClose={() => setDrivePreviewOpen(false)}
        title="Google Drive Document Preview"
        subtitle={`Embedding: ${getDrivePreviewUrl(driveUrl)}`}
        maxWidth="max-w-4xl"
      >
        <div className="space-y-4">
          <div className="aspect-[4/3] w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800 relative">
            <iframe
              src={getDrivePreviewUrl(driveUrl)}
              title="Google Drive PDF Document Preview"
              className="w-full h-full border-0"
              allow="autoplay"
            />
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setDrivePreviewOpen(false)}>
              Close Preview
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminNoteFormPage;
