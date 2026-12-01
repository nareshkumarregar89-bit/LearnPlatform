import React, { useState, useEffect } from 'react';
import { User, Mail, School, Phone } from 'lucide-react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { db, isFirebaseConfigured } from '../../services/firebase';

export const ProfilePage = () => {
  const { currentUser, userProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(userProfile?.name || currentUser?.displayName || '');
    setEmail(userProfile?.email || currentUser?.email || '');
    setCollege(userProfile?.college || '');
    setBranch(userProfile?.branch || '');
    setPhone(userProfile?.phone || '');
  }, [currentUser, userProfile]);

  const initials =
    (name || email || 'ST')
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'ST';

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !db || !currentUser?.uid) {
      showToast('Firebase must be configured to persist profile changes.', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        name: name.trim(),
        college: college.trim(),
        branch: branch.trim(),
        phone: phone.trim(),
        updatedAt: serverTimestamp(),
      });
      showToast('Student profile details saved successfully!', 'success');
    } catch (err) {
      console.error('Save profile error:', err);
      showToast('Could not save profile: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Student Profile
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage your personal learning details, goals, and preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          {userProfile?.photoURL || currentUser?.photoURL ? (
            <img
              src={userProfile?.photoURL || currentUser?.photoURL}
              alt={name || 'Profile'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-200 shadow-xs"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
              {initials}
            </div>
          )}
          <div>
            <h4 className="text-sm font-bold text-slate-900">{name || 'Student'}</h4>
            <p className="text-xs text-slate-500 capitalize">
              {userProfile?.role || 'student'} Account
            </p>
          </div>
        </div>

        <Input
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          icon={User}
          required
        />

        <Input
          label="Email Address"
          type="email"
          value={email}
          disabled
          icon={Mail}
          required
        />

        <Input
          label="School / Organization"
          placeholder="e.g. City Academy or Self-Learner"
          value={college}
          onChange={(e) => setCollege(e.target.value)}
          icon={School}
        />

        <Input
          label="Learning Focus / Goal"
          placeholder="e.g. Exam Preparation or Skill Mastery"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          icon={School}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="e.g. +91 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          icon={Phone}
        />

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <Button type="submit" size="md" isLoading={saving}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
