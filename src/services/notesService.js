import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { demoNotes } from '../data/demoData';

const NOTES_COLLECTION = 'notes';
const LOCAL_NOTES_KEY = 'learnplatform_demo_notes';

const normalizeDemoNote = (n) => ({
  ...n,
  published: n.published !== undefined ? Boolean(n.published) : true,
  featured: n.featured !== undefined ? Boolean(n.featured) : Boolean(n.isFeatured),
});

const getLocalNotes = () => {
  try {
    const saved = localStorage.getItem(LOCAL_NOTES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read local notes cache:', err);
  }
  const seeded = demoNotes.map(normalizeDemoNote);
  try {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(seeded));
  } catch {
    // ignore quota issues
  }
  return seeded;
};

const saveLocalNotes = (notes) => {
  try {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
  } catch (err) {
    console.warn('Could not save local notes cache:', err);
  }
};

/**
 * Fetch all published notes for student-facing pages.
 */
export const getPublishedNotes = async () => {
  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalNotes().filter((n) => n.published !== false) : [];
  }

  try {
    const q = query(
      collection(db, NOTES_COLLECTION),
      where('published', '==', true)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching published notes from Firestore:', err);
    return [];
  }
};

/**
 * Fetch all notes (both published and draft) for the admin portal.
 */
export const getAllNotes = async () => {
  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalNotes() : [];
  }

  try {
    const q = query(collection(db, NOTES_COLLECTION));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching all notes for admin:', err);
    return [];
  }
};

/**
 * Fetch a single note by ID.
 */
export const getNoteById = async (noteId) => {
  if (!noteId) return null;

  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalNotes().find((n) => n.id === noteId) || null : null;
  }

  try {
    const docRef = doc(db, NOTES_COLLECTION, noteId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    return null;
  } catch (err) {
    console.error('Error fetching note by ID:', err);
    return null;
  }
};

/**
 * Create a new note (in Firestore or local demo storage).
 */
export const createNote = async (noteData) => {
  const payload = {
    title: noteData.title.trim(),
    slug: noteData.slug || noteData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    description: noteData.description || '',
    shortDescription: noteData.shortDescription || noteData.description?.substring(0, 150) || '',
    categoryId: noteData.categoryId,
    category: noteData.category || noteData.categoryId,
    categorySlug: noteData.categorySlug || noteData.categoryId,
    subject: noteData.subject || '',
    semester: noteData.semester || 'All Levels',
    language: noteData.language || 'English',
    price: Number(noteData.price) || 0,
    originalPrice: Number(noteData.originalPrice) || Number(noteData.price) || 0,
    pages: Number(noteData.pages) || 1,
    thumbnailUrl: noteData.thumbnailUrl || '',
    previewUrl: noteData.previewUrl || '',
    driveUrl: noteData.driveUrl || '',
    coverColor: noteData.coverColor || 'from-indigo-600 to-blue-700',
    published: Boolean(noteData.published),
    featured: Boolean(noteData.featured),
    rating: 5.0,
    reviewCount: 0,
    format: 'High-Resolution PDF',
  };

  if (!isFirebaseConfigured || !db) {
    const newNote = {
      id: `note-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const existing = getLocalNotes();
    saveLocalNotes([newNote, ...existing]);
    return newNote;
  }

  const docRef = await addDoc(collection(db, NOTES_COLLECTION), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, ...payload };
};

/**
 * Update an existing note (partial or full update).
 */
export const updateNote = async (noteId, noteData) => {
  const payload = { ...noteData };
  if (payload.price !== undefined) payload.price = Number(payload.price) || 0;
  if (payload.originalPrice !== undefined) payload.originalPrice = Number(payload.originalPrice) || Number(payload.price) || 0;
  if (payload.pages !== undefined) payload.pages = Number(payload.pages) || 0;

  delete payload.id;
  delete payload.createdAt;

  if (!isFirebaseConfigured || !db) {
    const existing = getLocalNotes();
    let updatedItem = null;
    const nextList = existing.map((n) => {
      if (n.id === noteId) {
        updatedItem = { ...n, ...payload, updatedAt: new Date().toISOString() };
        return updatedItem;
      }
      return n;
    });
    saveLocalNotes(nextList);
    return updatedItem || { id: noteId, ...payload };
  }

  const docRef = doc(db, NOTES_COLLECTION, noteId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    // Seeded demo note edited while Firebase is active: persist full doc to Firestore so checkout verifies it
    const existing = getLocalNotes();
    const baseItem = existing.find((n) => n.id === noteId) || {};
    const mergedItem = { ...baseItem, ...payload };
    delete mergedItem.id;
    delete mergedItem.createdAt;
    await setDoc(docRef, {
      ...mergedItem,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const nextList = existing.map((n) => (n.id === noteId ? { ...n, ...payload } : n));
    saveLocalNotes(nextList);
    return { id: noteId, ...mergedItem };
  }

  await updateDoc(docRef, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
  return { id: noteId, ...payload };
};

/**
 * Delete a note.
 */
export const deleteNote = async (noteId) => {
  if (!isFirebaseConfigured || !db) {
    const existing = getLocalNotes().filter((n) => n.id !== noteId);
    saveLocalNotes(existing);
    return true;
  }

  const docRef = doc(db, NOTES_COLLECTION, noteId);
  await deleteDoc(docRef);
  const existing = getLocalNotes().filter((n) => n.id !== noteId);
  saveLocalNotes(existing);
  return true;
};

/**
 * Toggle published status of a note.
 */
export const togglePublishNote = async (noteId, currentStatus) => {
  return updateNote(noteId, { published: !currentStatus });
};

/**
 * Toggle featured status of a note.
 */
export const toggleFeatureNote = async (noteId, currentStatus) => {
  return updateNote(noteId, { featured: !currentStatus });
};
