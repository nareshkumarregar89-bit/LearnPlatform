import React from 'react';
import { Navigate, Outlet, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/common/LoadingState';
import Button from '../components/common/Button';

export const AdminRoute = () => {
  const { currentUser, userProfile, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState message="Verifying administrator privileges..." className="min-h-[60vh]" />;
  }

  // If not logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If logged in but role is NOT admin, strictly block access!
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrator Access Required
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Your account ({userProfile?.email || currentUser.email}) has a <strong>student</strong> role. 
            Access to the administrative portal is restricted to authorized personnel.
          </p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 text-left">
          <strong>Need Admin Access?</strong>
          <p className="mt-0.5">
            Admin roles are assigned directly in Cloud Firestore by updating your user document's <code className="font-mono bg-slate-200 px-1 rounded">role</code> field from <code className="font-mono">"student"</code> to <code className="font-mono">"admin"</code>.
          </p>
        </div>

        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button size="sm" variant="primary">
              Go to Student Dashboard
            </Button>
          </Link>
          <Link to="/">
            <Button size="sm" variant="outline" icon={Home}>
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default AdminRoute;
