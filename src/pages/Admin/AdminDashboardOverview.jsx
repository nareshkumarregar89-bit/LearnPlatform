import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Tag,
  Users,
  Plus,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Palette,
} from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import { getAllNotes } from '../../services/notesService';
import { getAllCourses } from '../../services/coursesService';
import { getCategories } from '../../services/categoriesService';
import { getUsers } from '../../services/usersService';
import { getAllOrders, ORDER_STATUS } from '../../services/ordersService';
import { formatCurrency } from '../../utils/formatters';

export const AdminDashboardOverview = () => {
  const [notes, setNotes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [loadedNotes, loadedCourses, loadedCats, loadedUsers, loadedOrders] = await Promise.all([
          getAllNotes(),
          getAllCourses(),
          getCategories(),
          getUsers(),
          getAllOrders(),
        ]);
        setNotes(loadedNotes);
        setCourses(loadedCourses);
        setCategories(loadedCats);
        setUsers(loadedUsers);
        setOrders(loadedOrders);
      } catch (err) {
        console.error('Error loading admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  if (loading) {
    return <LoadingState message="Loading dashboard statistics..." className="min-h-[40vh]" />;
  }

  const publishedCount = notes.filter((n) => n.published).length;
  const draftCount = notes.length - publishedCount;
  const pendingOrdersCount = orders.filter((o) => o.status === ORDER_STATUS.PENDING).length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-8 text-white space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
              Administration Overview
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Welcome, Administrator
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Manage study notes, paste Google Drive links, and configure catalog pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/notes/new">
              <Button size="md" variant="warning" className="font-bold shadow-xs">
                <Plus className="w-4 h-4 mr-1.5" />
                Add Study Note
              </Button>
            </Link>
            <Link to="/admin/courses/new">
              <Button size="md" variant="outlineDark" className="font-bold">
                <Plus className="w-4 h-4 mr-1.5" />
                Add Course
              </Button>
            </Link>
            <Link to="/admin/customize">
              <Button size="md" variant="custom" className="border border-slate-700 bg-transparent hover:bg-slate-800 text-amber-300 font-bold focus-visible:ring-slate-500">
                <Palette className="w-4 h-4 mr-1.5" />
                Redesign Website
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Pending UPI Orders Alert */}
      {pendingOrdersCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-xs">
              <strong className="text-amber-900 font-bold block">
                {pendingOrdersCount} UPI Order(s) Waiting for Verification
              </strong>
              <span className="text-amber-800">
                Verify the student&apos;s 12-digit UTR and click Approve to unlock their courses/notes.
              </span>
            </div>
          </div>
          <Link to="/admin/orders">
            <Button size="sm" variant="custom" className="bg-amber-600 hover:bg-amber-700 text-white font-bold shrink-0 shadow-sm focus-visible:ring-amber-500">
              Verify Orders →
            </Button>
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Notes</span>
          <p className="text-2xl font-black text-slate-900">{notes.length}</p>
          <span className="text-[11px] text-indigo-600 font-medium">
            {publishedCount} Published • {draftCount} Drafts
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Video Courses</span>
          <p className="text-2xl font-black text-indigo-600">{courses.length}</p>
          <Link to="/admin/courses" className="text-[11px] text-indigo-600 hover:underline font-medium">
            Manage video courses →
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Categories</span>
          <p className="text-2xl font-black text-slate-900">{categories.length}</p>
          <span className="text-[11px] text-slate-400">Available subjects</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Registered Users</span>
          <p className="text-2xl font-black text-slate-900">{users.length}</p>
          <span className="text-[11px] text-emerald-600 font-medium">
            {users.filter((u) => u.role === 'admin').length} Admin(s)
          </span>
        </div>
      </div>

      {/* Recent Notes Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Study Notes in Store</h3>
          <Link to="/admin/notes" className="text-xs text-indigo-600 hover:underline font-semibold">
            Manage all notes →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Title</th>
                <th className="py-2.5 px-4 font-semibold">Category</th>
                <th className="py-2.5 px-4 font-semibold">Price</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {notes.slice(0, 5).map((note) => (
                <tr key={note.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">
                    {note.title}
                  </td>
                  <td className="py-3 px-4">{note.category}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{formatCurrency(note.price)}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      note.published 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {note.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/admin/notes/${note.id}/edit`}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboardOverview;
