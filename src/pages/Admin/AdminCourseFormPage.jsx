import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Video,
  Plus,
  Trash2,
  ArrowLeft,
  Layers,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
} from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import {
  createCourse,
  getCourseById,
  getCourseContent,
  updateCourse,
} from '../../services/coursesService';
import { getCategories } from '../../services/categoriesService';
import { extractDriveFileId } from '../../utils/googleDrive';
import { useToast } from '../../context/ToastContext';

const createEmptyModule = (index) => ({
  moduleTitle: `Module ${index + 1} — New Section`,
  lessons: [
    { title: 'Introduction & Overview', duration: '15 min', isPreview: true, videoUrl: '' },
  ],
});

export const AdminCourseFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  // Basic Info
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [level, setLevel] = useState('Beginner to Intermediate');
  const [duration, setDuration] = useState('18 hours');
  const [thumbnail, setThumbnail] = useState(
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80'
  );
  const [instructorName, setInstructorName] = useState('Platform Educator');
  const [instructorRole, setInstructorRole] = useState('Senior Instructor');
  const [shortDescription, setShortDescription] = useState('');
  const [whatYouWillLearnText, setWhatYouWillLearnText] = useState('');
  const [requirementsText, setRequirementsText] = useState('');

  // Curriculum Modules & Lessons
  const [curriculum, setCurriculum] = useState([createEmptyModule(0)]);

  // Companion Notes PDF (Google Drive)
  const [driveUrl, setDriveUrl] = useState('');
  const [driveFileId, setDriveFileId] = useState(null);

  // Pricing & Visibility
  const [price, setPrice] = useState('1299');
  const [originalPrice, setOriginalPrice] = useState('2499');
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const init = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
        if (cats.length > 0 && !categorySlug) {
          setCategorySlug(cats[0].slug || cats[0].id);
        }

        if (isEditing) {
          const [courseData, courseContent] = await Promise.all([
            getCourseById(id),
            getCourseContent(id),
          ]);
          if (courseData) {
            const resolvedCurriculum =
              Array.isArray(courseContent?.curriculum) && courseContent.curriculum.length > 0
                ? courseContent.curriculum
                : Array.isArray(courseData.curriculum) && courseData.curriculum.length > 0
                ? courseData.curriculum
                : [createEmptyModule(0)];
            const resolvedDriveUrl = courseContent?.driveUrl || courseData.driveUrl || '';

            setTitle(courseData.title || '');
            setSubtitle(courseData.subtitle || '');
            setCategorySlug(courseData.categorySlug || courseData.category || '');
            setLevel(courseData.level || 'Beginner to Intermediate');
            setDuration(courseData.duration || '18 hours');
            setThumbnail(courseData.thumbnail || '');
            setInstructorName(courseData.instructor?.name || 'Platform Educator');
            setInstructorRole(courseData.instructor?.role || 'Senior Instructor');
            setShortDescription(courseData.shortDescription || courseData.fullDescription || '');
            setWhatYouWillLearnText(
              Array.isArray(courseData.whatYouWillLearn)
                ? courseData.whatYouWillLearn.join('\n')
                : ''
            );
            setRequirementsText(
              Array.isArray(courseData.requirements)
                ? courseData.requirements.join('\n')
                : ''
            );
            setCurriculum(resolvedCurriculum);
            setDriveUrl(resolvedDriveUrl);
            if (resolvedDriveUrl) {
              setDriveFileId(extractDriveFileId(resolvedDriveUrl));
            }
            setPrice(String(courseData.price ?? ''));
            setOriginalPrice(String(courseData.originalPrice ?? ''));
            setPublished(courseData.published !== undefined ? courseData.published : true);
            setFeatured(Boolean(courseData.featured));
          } else {
            showToast('Course not found.', 'error');
            navigate('/admin/courses');
          }
        }
      } catch (err) {
        console.error('Error loading course form:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id, isEditing]);

  // Curriculum Handlers
  const handleAddModule = () => {
    setCurriculum((prev) => [...prev, createEmptyModule(prev.length)]);
  };

  const handleRemoveModule = (mIdx) => {
    setCurriculum((prev) => prev.filter((_, idx) => idx !== mIdx));
  };

  const handleModuleTitleChange = (mIdx, value) => {
    setCurriculum((prev) =>
      prev.map((mod, idx) => (idx === mIdx ? { ...mod, moduleTitle: value } : mod))
    );
  };

  const handleAddLesson = (mIdx) => {
    setCurriculum((prev) =>
      prev.map((mod, idx) =>
        idx === mIdx
          ? {
              ...mod,
              lessons: [
                ...mod.lessons,
                { title: 'New Video Lesson', duration: '20 min', isPreview: false, videoUrl: '' },
              ],
            }
          : mod
      )
    );
  };

  const handleRemoveLesson = (mIdx, lIdx) => {
    setCurriculum((prev) =>
      prev.map((mod, idx) =>
        idx === mIdx
          ? { ...mod, lessons: mod.lessons.filter((_, i) => i !== lIdx) }
          : mod
      )
    );
  };

  const handleLessonChange = (mIdx, lIdx, field, value) => {
    setCurriculum((prev) =>
      prev.map((mod, idx) => {
        if (idx !== mIdx) return mod;
        return {
          ...mod,
          lessons: mod.lessons.map((lesson, i) =>
            i === lIdx ? { ...lesson, [field]: value } : lesson
          ),
        };
      })
    );
  };

  const handleDriveUrlChange = (val) => {
    setDriveUrl(val);
    setDriveFileId(extractDriveFileId(val));
  };

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Course title is required';
    if (!subtitle.trim()) errs.subtitle = 'Course subtitle is required';
    if (!price || isNaN(price) || Number(price) < 0) errs.price = 'Valid price is required';
    if (driveUrl.trim() && !extractDriveFileId(driveUrl)) {
      errs.driveUrl = 'Invalid Google Drive sharing link';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (publishStatus = published) => {
    if (!validate()) {
      showToast('Please fix validation errors before saving.', 'error');
      return;
    }

    setSaving(true);
    try {
      const selectedCat = categories.find(
        (c) => c.slug === categorySlug || c.id === categorySlug
      );

      const totalLessons = curriculum.reduce(
        (sum, mod) => sum + (mod.lessons?.length || 0),
        0
      );

      const coursePayload = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        shortDescription: shortDescription.trim() || subtitle.trim(),
        fullDescription: shortDescription.trim() || subtitle.trim(),
        category: selectedCat ? selectedCat.name : categorySlug || 'Web Development',
        categorySlug: selectedCat ? selectedCat.slug : categorySlug || 'web-dev',
        level,
        duration: duration.trim() || '12 hours',
        lessonsCount: totalLessons,
        thumbnail: thumbnail.trim(),
        instructor: {
          name: instructorName.trim() || 'Platform Educator',
          role: instructorRole.trim() || 'Senior Instructor',
          avatar:
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        },
        whatYouWillLearn: whatYouWillLearnText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: requirementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        curriculum,
        driveUrl: driveUrl.trim(),
        price: Number(price),
        originalPrice: Number(originalPrice) || Number(price),
        published: publishStatus,
        featured,
      };

      if (isEditing) {
        await updateCourse(id, coursePayload);
        showToast('Course updated successfully!', 'success');
      } else {
        await createCourse(coursePayload);
        showToast('New course published to store!', 'success');
      }

      navigate('/admin/courses');
    } catch (err) {
      console.error('Save course error:', err);
      showToast('Error saving course: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading course editor..." className="min-h-[50vh]" />;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/courses"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            title="Back to courses list"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Video Course' : 'Add New Video Course'}
            </h2>
            <p className="text-xs text-slate-500">
              Configure course syllabus, video lessons, companion Google Drive PDF, and pricing.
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
            {isEditing ? 'Save Changes' : 'Publish Course'}
          </Button>
        </div>
      </div>

      {/* Section 1: Course Details */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <Video className="w-4 h-4 text-indigo-600" />
          <span>1. Course Information</span>
        </h3>

        <Input
          label="Course Title *"
          placeholder="e.g. Complete Digital Marketing & Growth Mastery"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: null }));
          }}
          error={errors.title}
          required
        />

        <Input
          label="Subtitle *"
          placeholder="e.g. Step-by-step practical video modules with structured revision notes"
          value={subtitle}
          onChange={(e) => {
            setSubtitle(e.target.value);
            if (errors.subtitle) setErrors((p) => ({ ...p, subtitle: null }));
          }}
          error={errors.subtitle}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug || c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Difficulty Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
            >
              <option value="Beginner to Intermediate">Beginner to Intermediate</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <Input
            label="Total Video Duration"
            placeholder="e.g. 28 hours"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Instructor Name"
            value={instructorName}
            onChange={(e) => setInstructorName(e.target.value)}
          />
          <Input
            label="Instructor Role"
            value={instructorRole}
            onChange={(e) => setInstructorRole(e.target.value)}
          />
          <Input
            label="Thumbnail Image URL"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Course Description
          </label>
          <textarea
            rows={3}
            placeholder="Describe what students will build and learn..."
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              What You Will Learn (One point per line)
            </label>
            <textarea
              rows={3}
              placeholder="Build scalable REST APIs&#10;Design distributed caches"
              value={whatYouWillLearnText}
              onChange={(e) => setWhatYouWillLearnText(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Prerequisites (One per line)
            </label>
            <textarea
              rows={3}
              placeholder="Basic programming fundamentals"
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Curriculum Modules & Lessons */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="pb-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>2. Course Curriculum Modules ({curriculum.length})</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Organize video modules and lessons for the course syllabus.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddModule}
            className="gap-1.5 font-semibold shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Module</span>
          </Button>
        </div>

        <div className="space-y-4">
          {curriculum.map((mod, mIdx) => (
            <div
              key={mIdx}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={mod.moduleTitle}
                  onChange={(e) => handleModuleTitleChange(mIdx, e.target.value)}
                  placeholder="Module Title"
                  className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => handleAddLesson(mIdx)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Lesson</span>
                </button>
                {curriculum.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveModule(mIdx)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Remove module"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 pl-2 border-l-2 border-indigo-200">
                {mod.lessons.map((lesson, lIdx) => (
                  <div
                    key={lIdx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-slate-200/80"
                  >
                    <div className="sm:col-span-5 flex items-center gap-2">
                      <PlayCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <input
                        type="text"
                        value={lesson.title}
                        onChange={(e) =>
                          handleLessonChange(mIdx, lIdx, 'title', e.target.value)
                        }
                        placeholder="Lesson title"
                        className="w-full text-xs text-slate-900 border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={lesson.duration}
                        onChange={(e) =>
                          handleLessonChange(mIdx, lIdx, 'duration', e.target.value)
                        }
                        placeholder="25 min"
                        className="w-full text-xs text-slate-700 border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={lesson.videoUrl || ''}
                        onChange={(e) =>
                          handleLessonChange(mIdx, lIdx, 'videoUrl', e.target.value)
                        }
                        placeholder="Video / Drive URL (optional)"
                        className="w-full text-[11px] text-slate-600 border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(lesson.isPreview)}
                          onChange={(e) =>
                            handleLessonChange(mIdx, lIdx, 'isPreview', e.target.checked)
                          }
                          className="rounded border-slate-300 text-indigo-600"
                        />
                        <span>Free</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveLesson(mIdx, lIdx)}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Remove lesson"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Companion Notes PDF (Google Drive) */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-emerald-600" />
            <span>3. Companion Notes PDF (Google Drive)</span>
          </h3>
          <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Optional PDF Attachment
          </span>
        </div>

        <Input
          label="Google Drive Companion Notes PDF Link"
          placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
          value={driveUrl}
          onChange={(e) => handleDriveUrlChange(e.target.value)}
          error={errors.driveUrl}
        />

        {driveFileId ? (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Google Drive File ID detected: <code className="font-mono">{driveFileId}</code></span>
          </div>
        ) : driveUrl.trim() ? (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>Invalid Google Drive link format.</span>
          </div>
        ) : null}
      </div>

      {/* Section 4: Pricing & Visibility */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
          4. Pricing & Store Visibility
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Selling Price (₹ INR) *"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={errors.price}
            required
          />
          <Input
            label="Original Strikethrough Price (₹ INR)"
            type="number"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
          />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-2.5 text-xs text-slate-800 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Published (Visible to students in Courses catalog)</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-slate-800 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Featured on Platform Home Page</span>
          </label>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => navigate('/admin/courses')}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={() => handleSave(true)}
          isLoading={saving}
          className="font-bold shadow-xs"
        >
          {isEditing ? 'Save Course Changes' : 'Publish Course'}
        </Button>
      </div>
    </div>
  );
};

export default AdminCourseFormPage;
