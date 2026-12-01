import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import {
  getAllCourses,
  deleteCourse,
  togglePublishCourse,
} from '../../services/coursesService';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export const AdminCoursesListPage = () => {
  const { showToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await getAllCourses();
      setCourses(data);
    } catch (err) {
      console.error('Error fetching admin courses:', err);
      showToast('Could not load courses.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleTogglePublish = async (course) => {
    try {
      await togglePublishCourse(course.id, course.published);
      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, published: !c.published } : c))
      );
      showToast(
        `Course ${!course.published ? 'published live' : 'moved to draft'}!`,
        'success'
      );
    } catch (err) {
      console.error('Toggle publish error:', err);
      showToast('Could not update published status.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!courseToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setCourses((prev) => prev.filter((c) => c.id !== courseToDelete.id));
      showToast(`Course "${courseToDelete.title}" deleted successfully.`, 'success');
      setCourseToDelete(null);
    } catch (err) {
      console.error('Delete course error:', err);
      showToast('Could not delete course: ' + err.message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredCourses = courses.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.title?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q) ||
      c.instructor?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Video Courses ({courses.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Add new courses, organize module lessons, and attach companion Google Drive PDFs.
          </p>
        </div>

        <Link to="/admin/courses/new">
          <Button size="md" className="gap-1.5 shadow-xs font-bold">
            <Plus className="w-4 h-4" />
            <span>Add New Course</span>
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Filter courses by title, category, or instructor..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
        />
      </div>

      {/* Courses Table */}
      {loading ? (
        <LoadingState message="Loading courses list..." className="min-h-[30vh]" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Course & Instructor</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Curriculum & PDF</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No courses found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course) => {
                    const hasPdf = Boolean(course.hasPdf || course.driveUrl);
                    const modulesCount = course.curriculum?.length || 0;
                    return (
                      <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-bold text-slate-900 line-clamp-1 leading-snug">
                            {course.title}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            By {course.instructor?.name || 'Instructor'} • {course.duration}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-[11px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {course.category}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                          <div className="flex flex-col gap-0.5">
                            <span>{modulesCount} modules • {course.lessonsCount || 0} lessons</span>
                            <span className={`text-[11px] font-semibold flex items-center gap-1 ${hasPdf ? 'text-emerald-600' : 'text-slate-400'}`}>
                              <BookOpen className="w-3 h-3" />
                              {hasPdf ? 'Drive PDF Linked' : 'No PDF attached'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900">
                          {formatCurrency(course.price)}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(course)}
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              course.published !== false
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {course.published !== false ? (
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

                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          <Link
                            to={`/courses/${course.id}`}
                            target="_blank"
                            className="text-slate-500 hover:text-slate-800 font-semibold p-1"
                            title="View live course page"
                          >
                            <Eye className="w-3.5 h-3.5 inline" />
                          </Link>

                          <Link
                            to={`/admin/courses/${course.id}/edit`}
                            className="text-indigo-600 hover:text-indigo-900 font-bold p-1"
                            title="Edit course, lessons & add pages"
                          >
                            <Edit className="w-3.5 h-3.5 inline" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setCourseToDelete(course)}
                            className="text-slate-400 hover:text-red-600 font-bold p-1 cursor-pointer"
                            title="Delete course"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={() => setCourseToDelete(null)}
        title="Confirm Course Deletion"
        subtitle={`Are you sure you want to delete "${courseToDelete?.title}"?`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p>
              This will remove the course from the public catalog. Existing student orders remain in transaction history.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCourseToDelete(null)}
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

export default AdminCoursesListPage;
