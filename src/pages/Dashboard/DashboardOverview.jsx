import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import { useAuth } from '../../context/AuthContext';
import {
  getUserPurchasedNotes,
  getUserEnrolledCourses,
  getUserOrders,
  ORDER_STATUS,
} from '../../services/ordersService';
import { formatCurrency } from '../../utils/formatters';

export const DashboardOverview = () => {
  const { currentUser, userProfile, isAdmin } = useAuth();
  const [purchasedNotes, setPurchasedNotes] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudentLibrary = async () => {
      const userId = currentUser?.uid || userProfile?.uid;
      if (!userId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [notesData, coursesData, ordersData] = await Promise.all([
          getUserPurchasedNotes(userId),
          getUserEnrolledCourses(userId),
          getUserOrders(userId),
        ]);
        setPurchasedNotes(notesData);
        setEnrolledCourses(coursesData);
        setOrders(ordersData);
      } catch (err) {
        console.error('Error loading dashboard overview:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStudentLibrary();
  }, [currentUser, userProfile]);

  const displayName =
    userProfile?.name ||
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Student';

  const activeCourse = enrolledCourses[0];
  const pendingOrdersCount = orders.filter((o) => o.status === ORDER_STATUS.PENDING).length;

  if (loading) {
    return <LoadingState message="Loading your student library..." className="min-h-[40vh]" />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
            Student Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {displayName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            You have <strong className="text-white">{purchasedNotes.length} study guide(s)</strong> and{' '}
            <strong className="text-white">{enrolledCourses.length} active course(s)</strong> unlocked in your account.
          </p>
        </div>

        {isAdmin && (
          <Link to="/admin" className="shrink-0">
            <Button size="sm" variant="warning" className="font-bold">
              Open Admin Portal →
            </Button>
          </Link>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-600 block">Purchased Notes</span>
          <p className="text-2xl font-extrabold text-slate-900">{purchasedNotes.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-600 block">Active Courses</span>
          <p className="text-2xl font-extrabold text-indigo-600">{enrolledCourses.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-600 block">Pending UPI Review</span>
          <p className="text-2xl font-extrabold text-amber-600">{pendingOrdersCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-600 block">Total Orders</span>
          <p className="text-2xl font-extrabold text-slate-900">{orders.length}</p>
        </div>
      </div>

      {/* Continue Learning Course Banner */}
      {activeCourse && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Continue Learning
            </span>
            <Link
              to="/dashboard/courses"
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <span>View all courses</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <h3 className="font-bold text-slate-900 text-base">
                {activeCourse.title}
              </h3>
              <p className="text-xs text-slate-600">
                Next up: {activeCourse.nextLessonTitle}
              </p>

              <div className="space-y-1 pt-1 max-w-md">
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span>
                    {activeCourse.completedLessons} of {activeCourse.totalLessons} lessons completed
                  </span>
                  <span className="font-bold text-indigo-600">
                    {activeCourse.progressPercentage}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${activeCourse.progressPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <Link to={`/courses/${activeCourse.id}`}>
              <Button size="sm" className="font-semibold shadow-xs">
                Resume Course
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Recently Purchased Notes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            My Unlocked Study Notes
          </h3>
          <Link
            to="/dashboard/notes"
            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            Open library →
          </Link>
        </div>

        {purchasedNotes.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/90 p-6 text-center space-y-3">
            <p className="text-xs text-slate-500">
              No unlocked study notes yet. Browse the catalog or check your pending UPI orders.
            </p>
            <Link to="/notes">
              <Button size="sm" variant="outline">
                Browse Study Notes
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {purchasedNotes.slice(0, 4).map((note) => (
              <div
                key={note.id}
                className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${note.coverColor} text-white flex items-center justify-center shrink-0`}
                  >
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                      {note.title}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {note.category} • {note.pages} Pages
                    </p>
                  </div>
                </div>

                <Link to={`/dashboard/notes/${note.id}/read`}>
                  <Button size="sm" variant="outline" className="text-xs shrink-0">
                    Open
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Transactions</h3>
          <Link to="/dashboard/orders" className="text-xs text-indigo-600 hover:underline">
            View full history
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Order ID</th>
                <th className="py-2.5 px-4 font-semibold">Date</th>
                <th className="py-2.5 px-4 font-semibold">Items</th>
                <th className="py-2.5 px-4 font-semibold">Total</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                orders.slice(0, 5).map((ord) => (
                  <tr key={ord.docId || ord.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {ord.orderNumber || ord.id}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{ord.date}</td>
                    <td className="py-3 px-4 max-w-xs truncate">
                      {Array.isArray(ord.items) ? ord.items.join(', ') : 'Study Material'}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatCurrency(ord.total)}
                    </td>
                    <td className="py-3 px-4">
                      {ord.status === ORDER_STATUS.COMPLETED ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Approved
                        </span>
                      ) : ord.status === ORDER_STATUS.REJECTED ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                          <XCircle className="w-3 h-3" />
                          Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <Clock className="w-3 h-3" />
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
