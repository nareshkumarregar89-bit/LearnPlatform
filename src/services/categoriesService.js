import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { demoCategories } from '../data/demoData';

const CATEGORIES_COLLECTION = 'categories';
const NOTES_COLLECTION = 'notes';

/**
 * Fetch all categories.
 * If Firestore collection is empty, returns demoCategories.
 */
export const getCategories = async () => {
  if (!isFirebaseConfigured || !db) {
    return demoCategories;
  }

  try {
    const q = query(collection(db, CATEGORIES_COLLECTION));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return demoCategories;
    }

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching categories from Firestore:', err);
    return demoCategories;
  }
};

/**
 * Create a new category.
 */
export const createCategory = async (categoryData) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase credentials are not configured in `.env`.');
  }

  const payload = {
    name: categoryData.name.trim(),
    shortName: categoryData.shortName || categoryData.name.trim(),
    slug: categoryData.slug || categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    description: categoryData.description || '',
    iconName: categoryData.iconName || 'BookOpen',
    enabled: categoryData.enabled !== undefined ? categoryData.enabled : true,
    notesCount: 0,
    coursesCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, CATEGORIES_COLLECTION), payload);
  return { id: docRef.id, ...payload };
};

/**
 * Update an existing category.
 */
export const updateCategory = async (categoryId, categoryData) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase credentials are not configured in `.env`.');
  }

  const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);

  const payload = {
    ...categoryData,
    updatedAt: serverTimestamp(),
  };

  delete payload.id;
  delete payload.createdAt;

  await updateDoc(docRef, payload);
  return { id: categoryId, ...payload };
};

/**
 * Delete a category.
 * Prevents deletion if any notes in the `notes` collection are assigned to this category.
 */
export const deleteCategory = async (categoryId, categorySlug) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase credentials are not configured in `.env`.');
  }

  // Check if any notes in Firestore reference this category
  try {
    const q1 = query(
      collection(db, NOTES_COLLECTION),
      where('categoryId', '==', categoryId)
    );
    const snap1 = await getDocs(q1);

    if (!snap1.empty) {
      throw new Error(
        `Cannot delete this category because ${snap1.size} note(s) are currently assigned to it. Please reassign or delete those notes first.`
      );
    }

    if (categorySlug) {
      const q2 = query(
        collection(db, NOTES_COLLECTION),
        where('categorySlug', '==', categorySlug)
      );
      const snap2 = await getDocs(q2);
      if (!snap2.empty) {
        throw new Error(
          `Cannot delete this category because ${snap2.size} note(s) are assigned to it. Please reassign those notes first.`
        );
      }
    }
  } catch (checkErr) {
    if (checkErr.message.includes('Cannot delete this category')) {
      throw checkErr;
    }
    // If index or query fails, proceed with warning
    console.warn('Could not verify note references before category deletion', checkErr);
  }

  const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
  await deleteDoc(docRef);
  return true;
};
