import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Video,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DashboardLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { currentUser, userProfile } = useAuth();

  const displayName =
    userProfile?.name ||
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Student';
  const displayEmail = userProfile?.email || currentUser?.email || 'Student Account';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'ST';

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'My Notes', to: '/dashboard/notes', icon: FileText },
    { label: 'My Courses', to: '/dashboard/courses', icon: Video },
    { label: 'Saved Wishlist', to: '/dashboard/wishlist', icon: Heart },
    { label: 'Order History', to: '/dashboard/orders', icon: ShoppingCart },
    { label: 'Profile', to: '/dashboard/profile', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Mobile Top Bar for Dashboard Navigation */}
      <div className="lg:hidden flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
            {initials}
          </div>
          <span className="text-sm font-bold text-slate-900">Student Dashboard</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Menu className="w-4 h-4 text-slate-500" />
          <span>Menu</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Desktop Sidebar (3 cols) */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-6 sticky top-24">
          {/* User profile snippet */}
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
            <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-bold text-slate-900 truncate">{displayName}</h4>
              <p className="text-xs text-slate-500 truncate">{displayEmail}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Catalog shortcuts */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Quick Shortcuts
            </span>
            <Link
              to="/notes"
              className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-2 py-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse Notes Catalog</span>
            </Link>
            <Link
              to="/courses"
              className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-2 py-1"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Explore Courses</span>
            </Link>
          </div>
        </aside>

        {/* Mobile Navigation Drawer Modal */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex">
            <div className="w-64 max-w-[80vw] bg-white h-full p-5 space-y-6 shadow-xl flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-sm font-bold text-slate-900">Dashboard Menu</span>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMobileSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-700 font-bold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 block text-center py-2"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Dashboard Content Outlet (9 cols) */}
        <main className="lg:col-span-9 space-y-6">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
