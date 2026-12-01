import { 
  collection, 
  doc, 
  getDocs, 
  updateDoc, 
  query, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const USERS_COLLECTION = 'users';

// Fallback demo users for local exploration if Firestore is empty
const demoUsers = [
  {
    uid: 'demo-admin-uid',
    name: 'Platform Administrator',
    email: 'admin@learnplatform.com',
    role: 'admin',
    createdAt: '2026-10-01',
  },
  {
    uid: 'demo-student-uid',
    name: 'Naresh Patel',
    email: 'naresh@student.edu',
    role: 'student',
    createdAt: '2026-10-15',
  },
  {
    uid: 'demo-student-2',
    name: 'Priya Sharma',
    email: 'priya@student.edu',
    role: 'student',
    createdAt: '2026-10-20',
  },
];

/**
 * Fetch all registered users for the admin portal.
 */
export const getUsers = async () => {
  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? demoUsers : [];
  }

  try {
    const q = query(collection(db, USERS_COLLECTION));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      uid: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching users from Firestore:', err);
    return [];
  }
};

/**
 * Manually update a user's role (e.g. promoting to admin or demoting to student).
 */
export const updateUserRole = async (uid, newRole) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase credentials are not configured in `.env`.');
  }

  if (newRole !== 'admin' && newRole !== 'student') {
    throw new Error('Role must be either "admin" or "student".');
  }

  const docRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(docRef, {
    role: newRole,
    updatedAt: serverTimestamp(),
  });

  return true;
};
