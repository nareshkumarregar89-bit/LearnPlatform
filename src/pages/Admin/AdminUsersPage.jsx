import React, { useState, useEffect } from 'react';
import { Users, ShieldCheck, UserCheck, Search, ShieldAlert } from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import { getUsers, updateUserRole } from '../../services/usersService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const AdminUsersPage = () => {
  const { showToast } = useToast();
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingUid, setUpdatingUid] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
      showToast('Could not load users.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'student' : 'admin';
    if (user.uid === currentUser?.uid && newRole === 'student') {
      if (!window.confirm('Warning: Demoting your own account will immediately remove your admin portal access! Continue?')) {
        return;
      }
    }

    setUpdatingUid(user.uid);
    try {
      await updateUserRole(user.uid, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.uid === user.uid ? { ...u, role: newRole } : u))
      );
      showToast(`Role for ${user.email} updated to "${newRole}".`, 'success');
    } catch (err) {
      console.error('Update role error:', err);
      showToast('Could not update role: ' + err.message, 'error');
    } finally {
      setUpdatingUid(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            User Accounts & Roles ({users.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Registered students and platform administrators stored in Cloud Firestore.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Search by student name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
        />
      </div>

      {loading ? (
        <LoadingState message="Loading registered users..." className="min-h-[30vh]" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">User ID (UID)</th>
                  <th className="py-3 px-4 font-semibold text-right">Role Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.uid} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                            user.role === 'admin'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}>
                            {user.name ? user.name[0].toUpperCase() : 'U'}
                          </div>
                          <span>{user.name || 'Student'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {user.email}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                          user.role === 'admin'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {user.role === 'admin' ? (
                            <ShieldCheck className="w-3 h-3 text-amber-600" />
                          ) : (
                            <UserCheck className="w-3 h-3 text-indigo-600" />
                          )}
                          <span className="capitalize">{user.role || 'student'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400 max-w-[140px] truncate">
                        {user.uid}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={updatingUid === user.uid}
                          onClick={() => handleRoleToggle(user)}
                          className={`text-xs font-bold underline cursor-pointer ${
                            user.role === 'admin'
                              ? 'text-slate-500 hover:text-slate-800'
                              : 'text-amber-700 hover:text-amber-900'
                          }`}
                        >
                          {updatingUid === user.uid
                            ? 'Updating...'
                            : user.role === 'admin'
                            ? 'Demote to Student'
                            : 'Promote to Admin'}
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

      {/* Info Notice */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 space-y-1">
        <strong>Security & Role Assignment Notice</strong>
        <p>
          Students register by default with <code className="font-mono font-bold">role: "student"</code>. 
          To grant administrative privileges, click "Promote to Admin" above, or manually change the <code className="font-mono">role</code> field in Cloud Firestore in the Firebase Console.
        </p>
      </div>

    </div>
  );
};

export default AdminUsersPage;
