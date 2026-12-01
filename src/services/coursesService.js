import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { demoCourses } from '../data/demoData';

const COURSES_COLLECTION = 'courses';
const COURSE_CONTENTS_COLLECTION = 'course_contents';
const LOCAL_COURSES_KEY = 'learnplatform_demo_courses';

const sanitizePublicCurriculum = (curriculum = []) => {
  if (!Array.isArray(curriculum)) return [];
  return curriculum.map((mod) => ({
    ...mod,
    lessons: Array.isArray(mod.lessons)
      ? mod.lessons.map((lesson) => ({
          ...lesson,
          videoUrl: lesson?.isPreview ? lesson.videoUrl || '' : '',
        }))
      : [],
  }));
};

const normalizeDemoCourse = (c) => ({
  ...c,
  published: c.published !== undefined ? Boolean(c.published) : true,
  featured: c.featured !== undefined ? Boolean(c.featured) : Boolean(c.isFeatured),
  curriculum: Array.isArray(c.curriculum) ? c.curriculum : [],
});

const getLocalCourses = () => {
  try {
    const saved = localStorage.getItem(LOCAL_COURSES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read local courses cache:', err);
  }
  const seeded = demoCourses.map(normalizeDemoCourse);
  try {
    localStorage.setItem(LOCAL_COURSES_KEY, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
};

const saveLocalCourses = (courses) => {
  try {
    localStorage.setItem(LOCAL_COURSES_KEY, JSON.stringify(courses));
  } catch (err) {
    console.warn('Could not save local courses cache:', err);
  }
};

/**
 * Fetch all published courses for student-facing catalog.
 */
export const getPublishedCourses = async () => {
  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalCourses().filter((c) => c.published !== false) : [];
  }

  try {
    const q = query(
      collection(db, COURSES_COLLECTION),
      where('published', '==', true)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching published courses:', err);
    return [];
  }
};

/**
 * Fetch all courses (published & drafts) for admin management.
 */
export const getAllCourses = async () => {
  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalCourses() : [];
  }

  try {
    const snapshot = await getDocs(collection(db, COURSES_COLLECTION));

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (err) {
    console.error('Error fetching all courses for admin:', err);
    return [];
  }
};

/**
 * Fetch single course by ID.
 */
export const getCourseById = async (courseId) => {
  if (!courseId) return null;

  if (!isFirebaseConfigured || !db) {
    return import.meta.env.DEV ? getLocalCourses().find((c) => c.id === courseId) || null : null;
  }

  try {
    const docRef = doc(db, COURSES_COLLECTION, courseId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (err) {
    console.error('Error fetching course by ID:', err);
    return null;
  }
};

/**
 * Fetch purchase-gated course video links & companion PDF from `course_contents`.
 * Protected by Firestore Rules so only enrolled students & admins can read them.
 */
export const getCourseContent = async (courseId) => {
  if (!courseId) return null;

  if (!isFirebaseConfigured || !db) {
    if (!import.meta.env.DEV) return null;
    const found = getLocalCourses().find((c) => c.id === courseId);
    return found
      ? { driveUrl: found.driveUrl || '', curriculum: found.curriculum || [] }
      : null;
  }

  try {
    const snap = await getDoc(doc(db, COURSE_CONTENTS_COLLECTION, courseId));
    if (snap.exists()) {
      const data = snap.data();
      return {
        driveUrl: data.driveUrl || '',
        curriculum: Array.isArray(data.curriculum) ? data.curriculum : null,
      };
    }
    return null;
  } catch (err) {
    console.warn('Could not fetch protected course content:', err?.code || err?.message);
    return null;
  }
};

/**
 * Helper to count total lessons across curriculum modules.
 */
const countLessons = (curriculum = []) => {
  return curriculum.reduce((sum, mod) => sum + (mod.lessons?.length || 0), 0);
};

/**
 * Create a new course (storing paid video URLs & companion PDF separately in `course_contents`).
 */
export const createCourse = async (courseData) => {
  const curriculum = Array.isArray(courseData.curriculum) ? courseData.curriculum : [];
  const driveUrl = String(courseData.driveUrl || '').trim();

  const basePayload = {
    title: courseData.title.trim(),
    slug: courseData.slug || courseData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    subtitle: courseData.subtitle || '',
    shortDescription: courseData.shortDescription || courseData.subtitle || '',
    fullDescription: courseData.fullDescription || courseData.shortDescription || '',
    category: courseData.category || 'General',
    categorySlug: courseData.categorySlug || 'general',
    level: courseData.level || 'Beginner to Intermediate',
    duration: courseData.duration || '12 hours',
    lessonsCount: Number(courseData.lessonsCount) || countLessons(curriculum) || 1,
    price: Number(courseData.price) || 0,
    originalPrice: Number(courseData.originalPrice) || Number(courseData.price) || 0,
    thumbnail: courseData.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    hasPdf: Boolean(driveUrl),
    instructor: courseData.instructor || {
      name: 'Platform Educator',
      role: 'Senior Instructor',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    whatYouWillLearn: Array.isArray(courseData.whatYouWillLearn) ? courseData.whatYouWillLearn : [],
    requirements: Array.isArray(courseData.requirements) ? courseData.requirements : [],
    published: Boolean(courseData.published),
    featured: Boolean(courseData.featured),
    rating: 5.0,
    reviewCount: 0,
  };

  if (!isFirebaseConfigured || !db) {
    const newCourse = {
      id: `course-${Date.now()}`,
      ...basePayload,
      driveUrl,
      curriculum,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const existing = getLocalCourses();
    saveLocalCourses([newCourse, ...existing]);
    return newCourse;
  }

  const publicPayload = {
    ...basePayload,
    curriculum: sanitizePublicCurriculum(curriculum),
  };

  const docRef = await addDoc(collection(db, COURSES_COLLECTION), {
    ...publicPayload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await setDoc(doc(db, COURSE_CONTENTS_COLLECTION, docRef.id), {
    driveUrl,
    curriculum,
    updatedAt: serverTimestamp(),
  });

  return { id: docRef.id, ...basePayload, driveUrl, curriculum };
};

/**
 * Update an existing course (or add more modules/lessons/pages to it).
 * Migrates paid video URLs & companion PDF out of public `courses` into `course_contents`.
 */
export const updateCourse = async (courseId, courseData) => {
  const payload = { ...courseData };
  if (payload.price !== undefined) payload.price = Number(payload.price) || 0;
  if (payload.originalPrice !== undefined) payload.originalPrice = Number(payload.originalPrice) || Number(payload.price) || 0;
  if (Array.isArray(payload.curriculum)) {
    payload.lessonsCount = countLessons(payload.curriculum) || payload.lessonsCount || 0;
  }

  const hasDriveField = Object.prototype.hasOwnProperty.call(payload, 'driveUrl');
  const hasCurriculumField = Array.isArray(payload.curriculum);
  const driveUrl = hasDriveField ? String(payload.driveUrl || '').trim() : undefined;
  const fullCurriculum = hasCurriculumField ? payload.curriculum : undefined;

  delete payload.id;
  delete payload.createdAt;

  if (!isFirebaseConfigured || !db) {
    const existing = getLocalCourses();
    let updatedItem = null;
    const nextList = existing.map((c) => {
      if (c.id === courseId) {
        updatedItem = {
          ...c,
          ...payload,
          ...(hasDriveField ? { hasPdf: Boolean(driveUrl) } : {}),
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      }
      return c;
    });
    saveLocalCourses(nextList);
    return updatedItem || { id: courseId, ...payload };
  }

  delete payload.driveUrl;
  if (hasDriveField) {
    payload.hasPdf = Boolean(driveUrl);
  }
  if (hasCurriculumField) {
    payload.curriculum = sanitizePublicCurriculum(fullCurriculum);
  }

  const docRef = doc(db, COURSES_COLLECTION, courseId);
  const contentRef = doc(db, COURSE_CONTENTS_COLLECTION, courseId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    const existing = getLocalCourses();
    const baseItem = existing.find((c) => c.id === courseId) || {};
    const mergedItem = { ...baseItem, ...payload };
    const fallbackDrive = driveUrl ?? String(baseItem.driveUrl || '').trim();
    const fallbackCurriculum = fullCurriculum ?? (Array.isArray(baseItem.curriculum) ? baseItem.curriculum : []);
    delete mergedItem.id;
    delete mergedItem.createdAt;
    delete mergedItem.driveUrl;
    mergedItem.hasPdf = Boolean(fallbackDrive);
    mergedItem.curriculum = sanitizePublicCurriculum(fallbackCurriculum);

    await setDoc(docRef, {
      ...mergedItem,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      contentRef,
      {
        driveUrl: fallbackDrive,
        curriculum: fallbackCurriculum,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    const nextList = existing.map((c) => (c.id === courseId ? { ...c, ...payload } : c));
    saveLocalCourses(nextList);
    return { id: courseId, ...mergedItem };
  }

  await updateDoc(docRef, {
    ...payload,
    driveUrl: deleteField(),
    updatedAt: serverTimestamp(),
  });

  if (hasDriveField || hasCurriculumField) {
    await setDoc(
      contentRef,
      {
        ...(hasDriveField ? { driveUrl } : {}),
        ...(hasCurriculumField ? { curriculum: fullCurriculum } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return { id: courseId, ...payload };
};

/**
 * Delete a course and its protected content document.
 */
export const deleteCourse = async (courseId) => {
  if (!isFirebaseConfigured || !db) {
    const existing = getLocalCourses().filter((c) => c.id !== courseId);
    saveLocalCourses(existing);
    return true;
  }

  await deleteDoc(doc(db, COURSES_COLLECTION, courseId));
  try {
    await deleteDoc(doc(db, COURSE_CONTENTS_COLLECTION, courseId));
  } catch {
    // ignore if protected content doc didn't exist
  }
  const existing = getLocalCourses().filter((c) => c.id !== courseId);
  saveLocalCourses(existing);
  return true;
};

/**
 * Toggle published status of a course.
 */
export const togglePublishCourse = async (courseId, currentStatus) => {
  return updateCourse(courseId, { published: !currentStatus });
};
