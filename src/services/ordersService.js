import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { demoUserLibrary } from '../data/demoData';
import { getPublishedNotes, getAllNotes, getNoteById } from './notesService';
import { getPublishedCourses, getAllCourses, getCourseById } from './coursesService';
import { calculateCouponDiscount } from '../config/constants';
import { isValidUtr, normalizeUtr } from './paymentService';

const ORDERS_COLLECTION = 'orders';
const PURCHASES_COLLECTION = 'user_purchases';
const USED_UTRS_COLLECTION = 'used_utrs';
const NOTES_COLLECTION = 'notes';
const COURSES_COLLECTION = 'courses';

const getLocalPurchasesKey = (userId) => `learnplatform_purchased_notes_${userId || 'guest'}`;
const getLocalCoursesKey = (userId) => `learnplatform_purchased_courses_${userId || 'guest'}`;
const getLocalOrdersKey = (userId) => `learnplatform_orders_${userId || 'guest'}`;
const ALL_DEMO_ORDERS_KEY = 'learnplatform_all_demo_orders';

export const ORDER_STATUS = {
  PENDING: 'Pending Verification',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
};

const isLocalDemoMode = () => import.meta.env.DEV && (!isFirebaseConfigured || !db);

const requireFirestoreOrDevDemo = () => {
  if (!isFirebaseConfigured || !db) {
    if (isLocalDemoMode()) return false;
    throw new Error(
      'Firebase is not configured. Please add your real Firebase keys in .env and Vercel Environment Variables.'
    );
  }
  return true;
};

/**
 * Generate a human-readable unique order reference.
 */
export const generateOrderNumber = () => {
  const suffix = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `ORD-${suffix}-${rand}`;
};

const toMillis = (value) => {
  if (!value) return 0;
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  if (typeof value === 'number') return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const formatOrderDate = (value) => {
  const ms = toMillis(value);
  if (!ms) return 'Recent';
  return new Date(ms).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const readJsonStorage = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJsonStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not save ${key} to localStorage:`, err);
  }
};

/**
 * Verify every cart item against Firestore catalog (or local catalog in dev demo mode).
 */
const verifyCatalogTotals = async (items, couponCode, useFirestore) => {
  const verifiedItems = [];

  for (const item of items) {
    const type = item.type === 'course' ? 'course' : 'note';
    let catalogItem = null;
    let resolvedId = item.id;

    if (useFirestore) {
      const collectionName = type === 'course' ? COURSES_COLLECTION : NOTES_COLLECTION;
      let itemSnap;
      try {
        itemSnap = await getDoc(doc(db, collectionName, item.id));
      } catch (err) {
        console.error(`[Order Catalog Check Error] ${collectionName}/${item.id}:`, err);
        if (err?.code === 'permission-denied') {
          throw new Error(
            `Permission denied checking "${item.title || item.id}" in Firestore (${collectionName}). Make sure this item is published and your latest firestore.rules are published in Firebase Console.`
          );
        }
        throw err;
      }
      if (!itemSnap.exists()) {
        throw new Error(`"${item.title || item.id}" is not published in Firestore yet. Please publish it in Admin Portal before purchasing.`);
      }
      catalogItem = itemSnap.data();
      resolvedId = itemSnap.id;
    } else {
      catalogItem =
        type === 'course' ? await getCourseById(item.id) : await getNoteById(item.id);
      if (!catalogItem) {
        throw new Error(`"${item.title || item.id}" is no longer available in the catalog.`);
      }
    }

    if (catalogItem.published === false) {
      throw new Error(`"${catalogItem.title || item.id}" is currently unpublished and cannot be purchased.`);
    }

    const price = Number(catalogItem.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Invalid catalog price for "${catalogItem.title || item.id}".`);
    }

    verifiedItems.push({
      id: resolvedId,
      title: catalogItem.title || item.title,
      price,
      type,
      category: catalogItem.category || item.category || '',
      pages: catalogItem.pages || item.pages || 0,
    });
  }

  const subtotal = verifiedItems.reduce((sum, it) => sum + it.price, 0);
  const { coupon, discount } = calculateCouponDiscount(subtotal, couponCode);
  const totalAmount = Math.max(0, subtotal - discount);

  return { verifiedItems, subtotal, discount, totalAmount, coupon };
};

/**
 * Submit a Direct UPI payment order with a 12-digit UTR for admin verification.
 * Never unlocks notes/courses directly; access is granted only after Admin approval.
 */
export const createUpiOrder = async ({
  orderNumber,
  userId,
  userEmail,
  userName = 'Student',
  items = [],
  coupon = null,
  utr = '',
  payerUpiId = '',
  upiIdPaidTo = '',
}) => {
  const useFirestore = requireFirestoreOrDevDemo();

  if (!userId) {
    throw new Error('You must be logged in to submit an order.');
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const { verifiedItems, discount, totalAmount, coupon: resolvedCoupon } =
    await verifyCatalogTotals(items, coupon?.code || coupon, useFirestore);

  const cleanUtr = totalAmount === 0 ? 'FREE_COUPON' : normalizeUtr(utr);
  if (totalAmount > 0 && !isValidUtr(cleanUtr)) {
    throw new Error('Please enter a valid 12-digit UTR / UPI Reference Number.');
  }

  const noteIds = verifiedItems.filter((i) => i.type === 'note').map((i) => i.id);
  const courseIds = verifiedItems.filter((i) => i.type === 'course').map((i) => i.id);
  const finalOrderNumber = orderNumber || generateOrderNumber();

  const orderData = {
    orderNumber: finalOrderNumber,
    userId,
    userEmail: userEmail || '',
    userName: userName || 'Student',
    items: verifiedItems,
    noteIds,
    courseIds,
    totalAmount,
    discount,
    coupon: resolvedCoupon ? resolvedCoupon.code : null,
    utr: cleanUtr,
    paymentId: cleanUtr,
    payerUpiId: String(payerUpiId || '').trim(),
    upiIdPaidTo: String(upiIdPaidTo || '').trim(),
    paymentMethod: totalAmount === 0 ? '100% Coupon Claim (Pending Review)' : 'Direct UPI (QR / App)',
    status: ORDER_STATUS.PENDING,
    rejectionReason: null,
    verifiedBy: null,
    verifiedAt: null,
    createdAtIso: new Date().toISOString(),
  };

  if (useFirestore) {
    if (totalAmount > 0) {
      let existingSnap;
      try {
        existingSnap = await getDocs(
          query(collection(db, ORDERS_COLLECTION), where('userId', '==', userId))
        );
      } catch (err) {
        console.error('[Order Duplicate UTR Check Error]:', err);
        if (err?.code === 'permission-denied') {
          throw new Error(
            'Permission denied reading your orders. Please ensure the latest firestore.rules are published in Firebase Console.'
          );
        }
        throw err;
      }

      const duplicate = existingSnap.docs.find((d) => {
        const data = d.data();
        return data.utr === cleanUtr && data.status !== ORDER_STATUS.REJECTED;
      });
      if (duplicate) {
        throw new Error('This UTR number has already been submitted on one of your orders.');
      }
    }

    try {
      const docRef = await addDoc(collection(db, ORDERS_COLLECTION), {
        ...orderData,
        createdAt: serverTimestamp(),
      });

      return { success: true, order: { id: docRef.id, ...orderData } };
    } catch (err) {
      console.error('[Order Create Error]:', err);
      if (err?.code === 'permission-denied') {
        throw new Error(
          'Permission denied saving order in Firestore. Make sure the latest firestore.rules (orders allow create) are published in Firebase Console.'
        );
      }
      throw err;
    }
  }

  // Local dev demo storage (only when import.meta.env.DEV && !isFirebaseConfigured)
  const allDemoOrders = readJsonStorage(ALL_DEMO_ORDERS_KEY, []);
  if (
    totalAmount > 0 &&
    allDemoOrders.some((o) => o.utr === cleanUtr && o.status !== ORDER_STATUS.REJECTED)
  ) {
    throw new Error('This UTR number has already been used in another demo order.');
  }

  const demoRecord = {
    id: `demo_ord_${Date.now()}`,
    ...orderData,
  };
  allDemoOrders.unshift(demoRecord);
  writeJsonStorage(ALL_DEMO_ORDERS_KEY, allDemoOrders);

  const userLocalOrders = readJsonStorage(getLocalOrdersKey(userId), []);
  userLocalOrders.unshift({
    id: finalOrderNumber,
    orderNumber: finalOrderNumber,
    date: formatOrderDate(Date.now()),
    total: totalAmount,
    paymentMethod: orderData.paymentMethod,
    status: ORDER_STATUS.PENDING,
    items: verifiedItems.map((it) => it.title),
    paymentId: cleanUtr,
    utr: cleanUtr,
    upiIdPaidTo: orderData.upiIdPaidTo,
  });
  writeJsonStorage(getLocalOrdersKey(userId), userLocalOrders);

  return { success: true, order: demoRecord };
};

/**
 * Read purchased noteIds / courseIds strictly from Firestore in production,
 * or local demo library + approved local purchases during local dev preview.
 */
const getUserPurchasedIds = async (userId, fieldName, localKeyFn, demoItems) => {
  if (!userId) return [];

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, PURCHASES_COLLECTION, userId));
      if (!snap.exists()) return [];
      const data = snap.data();
      return Array.isArray(data[fieldName]) ? Array.from(new Set(data[fieldName])) : [];
    } catch (err) {
      console.error(`Error fetching ${fieldName} from Firestore:`, err);
      return [];
    }
  }

  if (!isLocalDemoMode()) return [];

  const idSet = new Set();
  if (userId === 'demo-student-uid' || userId === 'demo-student') {
    demoItems.forEach((item) => idSet.add(item.id));
  }
  readJsonStorage(localKeyFn(userId), []).forEach((id) => idSet.add(id));
  return Array.from(idSet);
};

export const getUserPurchasedNoteIds = (userId) =>
  getUserPurchasedIds(userId, 'noteIds', getLocalPurchasesKey, demoUserLibrary.purchasedNotes);

export const getUserPurchasedCourseIds = (userId) =>
  getUserPurchasedIds(userId, 'courseIds', getLocalCoursesKey, demoUserLibrary.enrolledCourses);

export const checkUserNoteAccess = async (userId, noteId, userRole = 'student') => {
  if (!noteId) return false;
  if (userRole === 'admin') return true;
  if (!userId) return false;

  const purchasedIds = await getUserPurchasedNoteIds(userId);
  return purchasedIds.includes(noteId);
};

export const checkUserCourseAccess = async (userId, courseId, userRole = 'student') => {
  if (!courseId) return false;
  if (userRole === 'admin') return true;
  if (!userId) return false;

  const enrolledIds = await getUserPurchasedCourseIds(userId);
  return enrolledIds.includes(courseId);
};

export const getUserPurchasedNotes = async (userId) => {
  const purchasedIds = await getUserPurchasedNoteIds(userId);
  if (purchasedIds.length === 0) return [];

  const catalogList =
    isFirebaseConfigured && db ? await getPublishedNotes() : await getAllNotes();
  const catalogById = new Map(catalogList.map((n) => [n.id, n]));
  const result = [];

  for (const noteId of purchasedIds) {
    let n = catalogById.get(noteId);
    if (!n && isFirebaseConfigured && db) {
      try {
        const snap = await getDoc(doc(db, NOTES_COLLECTION, noteId));
        if (snap.exists()) n = { id: snap.id, ...snap.data() };
      } catch {
        // Note may be unpublished; ignore permission error gracefully
      }
    }
    if (n) {
      result.push({
        id: n.id,
        title: n.title,
        category: n.category,
        purchasedDate: n.purchasedDate || 'Active License',
        pages: n.pages || 1,
        fileSize: n.fileSize || '35 MB',
        coverColor: n.coverColor || 'from-indigo-600 to-blue-700',
        driveUrl: n.driveUrl || '',
      });
    }
  }

  return result;
};

export const getUserEnrolledCourses = async (userId) => {
  const enrolledIds = await getUserPurchasedCourseIds(userId);
  if (enrolledIds.length === 0) return [];

  const catalogList =
    isFirebaseConfigured && db ? await getPublishedCourses() : await getAllCourses();
  const catalogById = new Map(catalogList.map((c) => [c.id, c]));
  const result = [];

  for (const courseId of enrolledIds) {
    let c = catalogById.get(courseId);
    if (!c && isFirebaseConfigured && db) {
      try {
        const snap = await getDoc(doc(db, COURSES_COLLECTION, courseId));
        if (snap.exists()) c = { id: snap.id, ...snap.data() };
      } catch {
        // Course may be unpublished; ignore permission error gracefully
      }
    }
    if (c) {
      result.push({
        id: c.id,
        title: c.title,
        instructor: c.instructor?.name || 'Platform Educator',
        thumbnail: c.thumbnail,
        totalLessons: c.lessonsCount || 10,
        completedLessons: 0,
        progressPercentage: 0,
        nextLessonTitle: c.curriculum?.[0]?.lessons?.[0]?.title || 'Start Module 1',
        hasPdf: Boolean(c.hasPdf || c.driveUrl),
      });
    }
  }

  return result;
};

/**
 * Fetch logged-in student's order history (Firestore in live mode, local demo in dev preview).
 */
export const getUserOrders = async (userId) => {
  if (!userId) return [];

  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, ORDERS_COLLECTION), where('userId', '==', userId));
      const snap = await getDocs(q);
      const mapped = snap.docs.map((d) => {
        const dat = d.data();
        const createdMs = toMillis(dat.createdAt || dat.createdAtIso);
        return {
          docId: d.id,
          id: dat.orderNumber || d.id,
          orderNumber: dat.orderNumber || d.id,
          createdMs,
          date: formatOrderDate(dat.createdAt || dat.createdAtIso),
          total: Number(dat.totalAmount || 0),
          paymentMethod: dat.paymentMethod || 'Direct UPI',
          status: dat.status || ORDER_STATUS.PENDING,
          items: Array.isArray(dat.items) ? dat.items.map((i) => i.title) : ['Study Material'],
          paymentId: dat.utr || dat.paymentId || '',
          utr: dat.utr || dat.paymentId || '',
          upiIdPaidTo: dat.upiIdPaidTo || '',
          rejectionReason: dat.rejectionReason || '',
        };
      });
      return mapped.sort((a, b) => b.createdMs - a.createdMs);
    } catch (err) {
      console.error('Could not fetch Firestore orders:', err);
      return [];
    }
  }

  if (!isLocalDemoMode()) return [];

  const local = readJsonStorage(getLocalOrdersKey(userId), []);
  if (local.length > 0) return local;
  return demoUserLibrary.orders;
};

const normalizeAdminOrder = (id, dat) => {
  const createdMs = toMillis(dat.createdAt || dat.createdAtIso);
  return {
    docId: id,
    id,
    orderNumber: dat.orderNumber || id,
    userId: dat.userId || '',
    userEmail: dat.userEmail || '',
    userName: dat.userName || 'Student',
    items: Array.isArray(dat.items) ? dat.items : [],
    noteIds: Array.isArray(dat.noteIds) ? dat.noteIds : [],
    courseIds: Array.isArray(dat.courseIds) ? dat.courseIds : [],
    totalAmount: Number(dat.totalAmount || 0),
    discount: Number(dat.discount || 0),
    coupon: dat.coupon || null,
    utr: dat.utr || dat.paymentId || '',
    payerUpiId: dat.payerUpiId || '',
    upiIdPaidTo: dat.upiIdPaidTo || '',
    paymentMethod: dat.paymentMethod || 'Direct UPI',
    status: dat.status || ORDER_STATUS.PENDING,
    rejectionReason: dat.rejectionReason || '',
    verifiedBy: dat.verifiedBy || null,
    createdMs,
    date: formatOrderDate(dat.createdAt || dat.createdAtIso),
  };
};

/**
 * Admin: Fetch all student orders across the platform, newest first.
 */
export const getAllOrders = async () => {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, ORDERS_COLLECTION));
    const orders = snap.docs.map((d) => normalizeAdminOrder(d.id, d.data()));
    return orders.sort((a, b) => b.createdMs - a.createdMs);
  }

  if (!isLocalDemoMode()) return [];

  const allDemoOrders = readJsonStorage(ALL_DEMO_ORDERS_KEY, []);
  return allDemoOrders
    .map((dat) => normalizeAdminOrder(dat.id, dat))
    .sort((a, b) => b.createdMs - a.createdMs);
};

/**
 * Admin: Verify a UPI order and unlock purchased notes & courses atomically.
 * Uses an atomic `used_utrs/{utr}` lock and validates ordered IDs & catalog totals against tampering.
 */
export const approveUpiOrder = async ({ orderId, adminUid = '', adminEmail = '' }) => {
  const useFirestore = requireFirestoreOrDevDemo();
  if (!orderId) throw new Error('Order ID is required.');
  const verifier = adminEmail || adminUid || 'admin';

  if (useFirestore) {
    const orderSnapPre = await getDoc(doc(db, ORDERS_COLLECTION, orderId));
    if (!orderSnapPre.exists()) {
      throw new Error('Order document not found.');
    }
    const preOrder = orderSnapPre.data();
    if (preOrder.utr && preOrder.utr !== 'FREE_COUPON') {
      const sameUtrSnap = await getDocs(
        query(collection(db, ORDERS_COLLECTION), where('utr', '==', preOrder.utr))
      );
      const alreadyCompleted = sameUtrSnap.docs.find(
        (d) => d.id !== orderId && d.data().status === ORDER_STATUS.COMPLETED
      );
      if (alreadyCompleted) {
        throw new Error(
          `UTR ${preOrder.utr} was already approved on order ${alreadyCompleted.data().orderNumber || alreadyCompleted.id}.`
        );
      }
    }

    // Verify live catalog prices match ordered items (prevents client-side order total tampering)
    const preItems = Array.isArray(preOrder.items) ? preOrder.items : [];
    let liveCatalogTotal = 0;
    for (const item of preItems) {
      const col = item?.type === 'course' ? COURSES_COLLECTION : NOTES_COLLECTION;
      const itemSnap = await getDoc(doc(db, col, item.id));
      if (!itemSnap.exists()) {
        throw new Error(`Ordered item "${item.title || item.id}" no longer exists in catalog.`);
      }
      liveCatalogTotal += Number(itemSnap.data().price || 0);
    }
    const expectedLiveTotal = Math.max(0, liveCatalogTotal - Number(preOrder.discount || 0));
    if (Number(preOrder.totalAmount || 0) + 1 < expectedLiveTotal) {
      throw new Error(
        `Order amount mismatch (order: ₹${preOrder.totalAmount || 0}, catalog total: ₹${expectedLiveTotal}). Reject this order if payment was underpaid or tampered.`
      );
    }

    await runTransaction(db, async (transaction) => {
      const orderRef = doc(db, ORDERS_COLLECTION, orderId);
      const orderSnap = await transaction.get(orderRef);

      if (!orderSnap.exists()) {
        throw new Error('Order document not found.');
      }

      const order = orderSnap.data();
      if (order.status === ORDER_STATUS.COMPLETED) {
        return;
      }
      if (!order.userId) {
        throw new Error('Order is missing a student userId.');
      }

      const items = Array.isArray(order.items) ? order.items : [];
      const itemNoteIds = items.filter((i) => (i.type || 'note') === 'note').map((i) => i.id);
      const itemCourseIds = items.filter((i) => i.type === 'course').map((i) => i.id);

      if (
        Array.isArray(order.noteIds) &&
        (order.noteIds.length !== itemNoteIds.length ||
          order.noteIds.some((nid) => !itemNoteIds.includes(nid)))
      ) {
        throw new Error('Order integrity error: noteIds do not match ordered items.');
      }
      if (
        Array.isArray(order.courseIds) &&
        (order.courseIds.length !== itemCourseIds.length ||
          order.courseIds.some((cid) => !itemCourseIds.includes(cid)))
      ) {
        throw new Error('Order integrity error: courseIds do not match ordered items.');
      }

      const hasPaidUtr = Boolean(order.utr && order.utr !== 'FREE_COUPON');
      const userPurchasesRef = doc(db, PURCHASES_COLLECTION, order.userId);
      const utrLockRef = hasPaidUtr ? doc(db, USED_UTRS_COLLECTION, order.utr) : null;

      // Perform all transaction reads before any writes
      const [purchasesSnap, utrLockSnap] = await Promise.all([
        transaction.get(userPurchasesRef),
        utrLockRef ? transaction.get(utrLockRef) : Promise.resolve(null),
      ]);

      if (utrLockSnap?.exists() && utrLockSnap.data().orderId !== orderId) {
        throw new Error(`UTR ${order.utr} has already been approved on another order.`);
      }

      const existing = purchasesSnap.exists() ? purchasesSnap.data() : {};
      const mergedNotes = Array.from(new Set([...(existing.noteIds || []), ...itemNoteIds]));
      const mergedCourses = Array.from(new Set([...(existing.courseIds || []), ...itemCourseIds]));

      transaction.update(orderRef, {
        status: ORDER_STATUS.COMPLETED,
        rejectionReason: null,
        verifiedBy: verifier,
        verifiedAt: serverTimestamp(),
      });

      if (utrLockRef) {
        transaction.set(utrLockRef, {
          utr: order.utr,
          orderId,
          userId: order.userId,
          amount: Number(order.totalAmount || 0),
          approvedAt: serverTimestamp(),
        });
      }

      transaction.set(
        userPurchasesRef,
        {
          userId: order.userId,
          userEmail: order.userEmail || existing.userEmail || '',
          noteIds: mergedNotes,
          courseIds: mergedCourses,
          updatedAt: serverTimestamp(),
          ...(purchasesSnap.exists() ? {} : { createdAt: serverTimestamp() }),
        },
        { merge: true }
      );
    });

    return true;
  }

  // Local dev demo approval
  const allDemoOrders = readJsonStorage(ALL_DEMO_ORDERS_KEY, []);
  const target = allDemoOrders.find((o) => o.id === orderId);
  if (!target) throw new Error('Demo order not found.');

  if (target.utr && target.utr !== 'FREE_COUPON') {
    const duplicate = allDemoOrders.find(
      (o) => o.id !== orderId && o.utr === target.utr && o.status === ORDER_STATUS.COMPLETED
    );
    if (duplicate) {
      throw new Error(`UTR ${target.utr} was already approved on order ${duplicate.orderNumber}.`);
    }
  }

  target.status = ORDER_STATUS.COMPLETED;
  target.rejectionReason = null;
  target.verifiedBy = verifier;
  writeJsonStorage(ALL_DEMO_ORDERS_KEY, allDemoOrders);

  const userOrders = readJsonStorage(getLocalOrdersKey(target.userId), []);
  userOrders.forEach((o) => {
    if (o.orderNumber === target.orderNumber || o.id === target.orderNumber) {
      o.status = ORDER_STATUS.COMPLETED;
      o.rejectionReason = null;
    }
  });
  writeJsonStorage(getLocalOrdersKey(target.userId), userOrders);

  if (target.noteIds?.length) {
    const existingNotes = readJsonStorage(getLocalPurchasesKey(target.userId), []);
    writeJsonStorage(
      getLocalPurchasesKey(target.userId),
      Array.from(new Set([...existingNotes, ...target.noteIds]))
    );
  }
  if (target.courseIds?.length) {
    const existingCourses = readJsonStorage(getLocalCoursesKey(target.userId), []);
    writeJsonStorage(
      getLocalCoursesKey(target.userId),
      Array.from(new Set([...existingCourses, ...target.courseIds]))
    );
  }

  return true;
};

/**
 * Admin: Reject a pending order whose UTR could not be verified.
 */
export const rejectUpiOrder = async ({ orderId, reason = '', adminUid = '', adminEmail = '' }) => {
  const useFirestore = requireFirestoreOrDevDemo();
  if (!orderId) throw new Error('Order ID is required.');
  const verifier = adminEmail || adminUid || 'admin';
  const cleanReason =
    String(reason || '').trim() || 'Payment not received / UTR could not be verified.';

  if (useFirestore) {
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);
    const snap = await getDoc(orderRef);
    if (!snap.exists()) {
      throw new Error('Order document not found.');
    }
    if (snap.data().status === ORDER_STATUS.COMPLETED) {
      throw new Error('Completed orders must be revoked rather than directly rejected.');
    }

    await updateDoc(orderRef, {
      status: ORDER_STATUS.REJECTED,
      rejectionReason: cleanReason,
      verifiedBy: verifier,
      verifiedAt: serverTimestamp(),
    });
    return true;
  }

  // Local dev demo reject
  const allDemoOrders = readJsonStorage(ALL_DEMO_ORDERS_KEY, []);
  const target = allDemoOrders.find((o) => o.id === orderId);
  if (!target) throw new Error('Demo order not found.');
  if (target.status === ORDER_STATUS.COMPLETED) {
    throw new Error('Completed orders must be revoked rather than directly rejected.');
  }

  target.status = ORDER_STATUS.REJECTED;
  target.rejectionReason = cleanReason;
  target.verifiedBy = verifier;
  writeJsonStorage(ALL_DEMO_ORDERS_KEY, allDemoOrders);

  const userOrders = readJsonStorage(getLocalOrdersKey(target.userId), []);
  userOrders.forEach((o) => {
    if (o.orderNumber === target.orderNumber || o.id === target.orderNumber) {
      o.status = ORDER_STATUS.REJECTED;
      o.rejectionReason = cleanReason;
    }
  });
  writeJsonStorage(getLocalOrdersKey(target.userId), userOrders);

  return true;
};

/**
 * Admin: Revoke an approved order and recompute the student's remaining unlocked items
 * from their other Completed orders so legitimate purchases remain intact.
 */
export const revokeUpiOrder = async ({ orderId, reason = '', adminUid = '', adminEmail = '' }) => {
  const useFirestore = requireFirestoreOrDevDemo();
  if (!orderId) throw new Error('Order ID is required.');
  const verifier = adminEmail || adminUid || 'admin';
  const cleanReason = String(reason || '').trim() || 'Access revoked by administrator.';

  if (useFirestore) {
    const orderSnapPre = await getDoc(doc(db, ORDERS_COLLECTION, orderId));
    if (!orderSnapPre.exists()) {
      throw new Error('Order document not found.');
    }
    const targetUserId = orderSnapPre.data().userId;
    if (!targetUserId) {
      throw new Error('Order is missing a student userId.');
    }

    const userOrdersSnap = await getDocs(
      query(collection(db, ORDERS_COLLECTION), where('userId', '==', targetUserId))
    );

    const retainedNoteIds = new Set();
    const retainedCourseIds = new Set();
    userOrdersSnap.docs.forEach((d) => {
      if (d.id === orderId) return;
      const dat = d.data();
      if (dat.status === ORDER_STATUS.COMPLETED) {
        (dat.noteIds || []).forEach((id) => retainedNoteIds.add(id));
        (dat.courseIds || []).forEach((id) => retainedCourseIds.add(id));
      }
    });

    await runTransaction(db, async (transaction) => {
      const orderRef = doc(db, ORDERS_COLLECTION, orderId);
      const purchasesRef = doc(db, PURCHASES_COLLECTION, targetUserId);
      const preUtr = orderSnapPre.data().utr;
      const utrLockRef =
        preUtr && preUtr !== 'FREE_COUPON' ? doc(db, USED_UTRS_COLLECTION, preUtr) : null;

      const [orderSnap, purchasesSnap, utrLockSnap] = await Promise.all([
        transaction.get(orderRef),
        transaction.get(purchasesRef),
        utrLockRef ? transaction.get(utrLockRef) : Promise.resolve(null),
      ]);

      if (!orderSnap.exists()) {
        throw new Error('Order document not found.');
      }

      transaction.update(orderRef, {
        status: ORDER_STATUS.REJECTED,
        rejectionReason: cleanReason,
        verifiedBy: verifier,
        verifiedAt: serverTimestamp(),
      });

      if (utrLockSnap?.exists() && utrLockSnap.data().orderId === orderId) {
        transaction.delete(utrLockRef);
      }

      if (purchasesSnap.exists()) {
        transaction.set(
          purchasesRef,
          {
            noteIds: Array.from(retainedNoteIds),
            courseIds: Array.from(retainedCourseIds),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    });

    return true;
  }

  // Local dev demo revoke
  const allDemoOrders = readJsonStorage(ALL_DEMO_ORDERS_KEY, []);
  const target = allDemoOrders.find((o) => o.id === orderId);
  if (!target) throw new Error('Demo order not found.');

  target.status = ORDER_STATUS.REJECTED;
  target.rejectionReason = cleanReason;
  target.verifiedBy = verifier;
  writeJsonStorage(ALL_DEMO_ORDERS_KEY, allDemoOrders);

  const retainedNotes = new Set();
  const retainedCourses = new Set();
  allDemoOrders.forEach((o) => {
    if (o.userId === target.userId && o.status === ORDER_STATUS.COMPLETED) {
      (o.noteIds || []).forEach((id) => retainedNotes.add(id));
      (o.courseIds || []).forEach((id) => retainedCourses.add(id));
    }
  });
  writeJsonStorage(getLocalPurchasesKey(target.userId), Array.from(retainedNotes));
  writeJsonStorage(getLocalCoursesKey(target.userId), Array.from(retainedCourses));

  const userOrders = readJsonStorage(getLocalOrdersKey(target.userId), []);
  userOrders.forEach((o) => {
    if (o.orderNumber === target.orderNumber || o.id === target.orderNumber) {
      o.status = ORDER_STATUS.REJECTED;
      o.rejectionReason = cleanReason;
    }
  });
  writeJsonStorage(getLocalOrdersKey(target.userId), userOrders);

  return true;
};
