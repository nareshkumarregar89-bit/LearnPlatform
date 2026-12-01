import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';

// Reuse the same Context reference across Vite HMR updates in dev to prevent lazy-route mismatches.
const AuthContext =
  (import.meta.env.DEV && globalThis.__LEARNPLATFORM_AUTH_CONTEXT__) ||
  createContext(null);
if (import.meta.env.DEV) {
  globalThis.__LEARNPLATFORM_AUTH_CONTEXT__ = AuthContext;
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const isLocalDemoMode = () => import.meta.env.DEV && (!isFirebaseConfigured || !auth || !db);

  // Fetch or create user document in Firestore
  const fetchUserProfile = async (firebaseUser) => {
    if (!firebaseUser || !db) return null;

    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const profileData = { uid: userSnap.id, ...userSnap.data() };
        setUserProfile(profileData);
        return profileData;
      } else {
        // Fallback user document creation if not yet present
        const defaultProfile = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL || '',
          role: 'student', // Default role is ALWAYS student
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, defaultProfile);
        setUserProfile(defaultProfile);
        return defaultProfile;
      }
    } catch (err) {
      console.error('Error fetching user profile from Firestore:', err);
      // Fallback profile
      const fallback = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
        email: firebaseUser.email,
        role: 'student',
      };
      setUserProfile(fallback);
      return fallback;
    }
  };

  // Auth State Listener with persistent session
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      if (isLocalDemoMode()) {
        const savedDemo = localStorage.getItem('demo_auth_user');
        if (savedDemo) {
          try {
            const parsed = JSON.parse(savedDemo);
            setCurrentUser(parsed);
            setUserProfile(parsed);
          } catch {
            // ignore
          }
        }
      }
      setLoading(false);
      return;
    }

    // Handle pending Google redirect sign-in result (when popup falls back to redirect)
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          setCurrentUser(result.user);
          await fetchUserProfile(result.user);
        }
      })
      .catch((err) => {
        console.warn('Google redirect sign-in error:', err);
      });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      if (firebaseUser) {
        await fetchUserProfile(firebaseUser);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Register a new user with email and password.
   * Creates a user in Firebase Auth and a corresponding Firestore document in `users`.
   * Role is STRICTLY defaulted to 'student'.
   */
  const register = async (email, password, name) => {
    if (!isFirebaseConfigured || !auth || !db) {
      if (!isLocalDemoMode()) {
        throw new Error('Authentication service is not configured.');
      }
      const demoUser = {
        uid: 'demo-' + Date.now(),
        email,
        displayName: name,
        name,
        role: 'student',
      };
      setCurrentUser(demoUser);
      setUserProfile(demoUser);
      localStorage.setItem('demo_auth_user', JSON.stringify(demoUser));
      return demoUser;
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name in Firebase Auth
    if (name) {
      await updateProfile(user, { displayName: name });
    }

    // Create user document in Firestore 'users' collection
    const userDocData = {
      uid: user.uid,
      name: name || user.email?.split('@')[0] || 'Student',
      email: user.email,
      role: 'student', // ALWAYS 'student' by default. Admin cannot be chosen.
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', user.uid), userDocData);
    setUserProfile(userDocData);

    return user;
  };

  /**
   * Log in user with email and password.
   */
  const login = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      if (!isLocalDemoMode()) {
        throw new Error('Authentication service is not configured.');
      }
      const role = email.includes('admin') ? 'admin' : 'student';
      const demoUser = {
        uid: 'demo-' + (role === 'admin' ? 'admin' : 'student'),
        email,
        name: role === 'admin' ? 'Administrator' : 'Student User',
        displayName: role === 'admin' ? 'Administrator' : 'Student User',
        role,
      };
      setCurrentUser(demoUser);
      setUserProfile(demoUser);
      localStorage.setItem('demo_auth_user', JSON.stringify(demoUser));
      return demoUser;
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await fetchUserProfile(user);
    return user;
  };

  /**
   * Sign in or register directly with a Google (Gmail) account.
   * Returning students get the exact same Firebase UID so previous purchases load automatically.
   */
  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth) {
      if (!isLocalDemoMode()) {
        throw new Error('Google Sign-In is unavailable because Firebase is not configured.');
      }
      const demoGoogleUser = {
        uid: 'demo-google-student',
        email: 'student.gmail@gmail.com',
        name: 'Google Student',
        displayName: 'Google Student',
        role: 'student',
      };
      setCurrentUser(demoGoogleUser);
      setUserProfile(demoGoogleUser);
      localStorage.setItem('demo_auth_user', JSON.stringify(demoGoogleUser));
      return demoGoogleUser;
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      await fetchUserProfile(user);
      return user;
    } catch (err) {
      if (
        err.code === 'auth/popup-blocked' ||
        err.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw err;
    }
  };

  /**
   * Sign out current user.
   */
  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      setCurrentUser(null);
      setUserProfile(null);
      localStorage.removeItem('demo_auth_user');
      return;
    }

    await signOut(auth);
    setCurrentUser(null);
    setUserProfile(null);
  };

  /**
   * Send password reset email.
   */
  const resetPassword = async (email) => {
    if (!isFirebaseConfigured || !auth) {
      return true;
    }
    return sendPasswordResetEmail(auth, email);
  };

  /**
   * Demo Helper for testing (strictly disabled outside local DEV unconfigured mode)
   */
  const setDemoRole = (role) => {
    if (!isLocalDemoMode()) return;
    if (currentUser && (role === 'admin' || role === 'student')) {
      const updated = { ...currentUser, role };
      setCurrentUser(updated);
      setUserProfile(updated);
      localStorage.setItem('demo_auth_user', JSON.stringify(updated));
    }
  };

  const isAdmin = userProfile?.role === 'admin';
  const isStudent = userProfile?.role === 'student' || (!isAdmin && Boolean(currentUser));

  const value = {
    currentUser,
    userProfile,
    isAdmin,
    isStudent,
    loading,
    isConfigured: isFirebaseConfigured,
    register,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    setDemoRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
