import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PlayCircle, Eye, Video } from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { getUserEnrolledCourses } from '../../services/ordersService';

export const MyCoursesPage = () => {
  const { currentUser, userProfile } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      try {
        const userId = currentUser?.uid || userProfile?.uid;
        if (!userId) {
          setEnrolledCourses([]);
          return;
        }
        const data = await getUserEnrolledCourses(userId);
        setEnrolledCourses(data);
      } catch (err) {
        console.error('Error loading enrolled courses:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [currentUser, userProfile]);

  if (loading) {
    return <LoadingState message="Loading your enrolled courses..." className="min-h-[40vh]" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            My Enrolled Courses ({enrolledCourses.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Watch course lessons and read companion study pages in your secure reader.
          </p>
        </div>

        <Link to="/courses">
          <Button size="sm" variant="outline">
            + Explore All Courses
          </Button>
        </Link>
      </div>

      {enrolledCourses.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No enrolled courses yet"
          description="Explore our structured video courses with companion study pages."
          actionLabel="Browse Video Courses"
          onAction={() => (window.location.href = '/courses')}
        />
      ) : (
        <div className="space-y-4">
          {enrolledCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-4 flex-1">
                <div className="w-24 sm:w-32 aspect-video rounded-lg overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      Enrolled
                    </span>
                    {course.hasPdf && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Companion PDF Included
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Instructor: {course.instructor} • Next: {course.nextLessonTitle}
                  </p>

                  <div className="space-y-1 pt-1 max-w-sm">
                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>{course.completedLessons} of {course.totalLessons} lessons completed</span>
                      <span className="font-bold text-indigo-600">{course.progressPercentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${course.progressPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                {course.hasPdf && (
                  <Link to={`/dashboard/courses/${course.id}/read`} className="w-full sm:w-auto">
                    <Button size="sm" variant="primary" className="w-full font-semibold gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Read Notes PDF</span>
                    </Button>
                  </Link>
                )}

                <Link to={`/courses/${course.id}`} className="w-full sm:w-auto">
                  <Button size="sm" variant={course.hasPdf ? 'outline' : 'primary'} className="w-full font-semibold gap-1.5">
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Open Course</span>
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

export default MyCoursesPage;
