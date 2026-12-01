import QRCode from 'qrcode';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { APP_CONFIG } from '../config/constants';

const SETTINGS_COLLECTION = 'settings';
const PAYMENT_SETTINGS_DOC = 'payment';
const LOCAL_UPI_SETTINGS_KEY = 'learnplatform_upi_settings';

const PLACEHOLDER_UPI_IDS = new Set(['yourname@upi', 'example@upi', 'test@upi']);

const isLocalDemoMode = () => import.meta.env.DEV && (!isFirebaseConfigured || !db);

/**
 * Validate standard UPI VPA format (e.g. name@okaxis, 9876543210@ybl).
 */
export const isValidUpiId = (upiId) => {
  if (!upiId || typeof upiId !== 'string') return false;
  const trimmed = upiId.trim();
  if (PLACEHOLDER_UPI_IDS.has(trimmed.toLowerCase())) return false;
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9]{2,64}$/.test(trimmed);
};

/**
 * Strip whitespace from a UTR / UPI reference string.
 */
export const normalizeUtr = (utr) => String(utr || '').replace(/\s+/g, '').trim();

/**
 * Validate standard 12-digit Indian UPI UTR number.
 */
export const isValidUtr = (utr) => /^\d{12}$/.test(normalizeUtr(utr));

/**
 * Read active UPI payment settings from Firestore `settings/payment`
 * (or localStorage in local dev demo mode), falling back to env vars.
 */
export const getUpiSettings = async () => {
  const envUpiId = (import.meta.env.VITE_UPI_ID || '').trim();
  const envPayeeName = (import.meta.env.VITE_UPI_PAYEE_NAME || APP_CONFIG.name).trim();

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, SETTINGS_COLLECTION, PAYMENT_SETTINGS_DOC));
      if (snap.exists()) {
        const data = snap.data();
        const upiId = (data.upiId || envUpiId).trim();
        const payeeName = (data.payeeName || envPayeeName).trim();
        return {
          upiId,
          payeeName,
          isConfigured: isValidUpiId(upiId),
          source: data.upiId ? 'firestore' : 'env',
        };
      }
    } catch (err) {
      console.warn('Could not load UPI settings from Firestore:', err);
    }

    return {
      upiId: envUpiId,
      payeeName: envPayeeName,
      isConfigured: isValidUpiId(envUpiId),
      source: 'env',
    };
  }

  if (isLocalDemoMode()) {
    try {
      const saved = localStorage.getItem(LOCAL_UPI_SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const upiId = (parsed.upiId || envUpiId).trim();
        const payeeName = (parsed.payeeName || envPayeeName).trim();
        return {
          upiId,
          payeeName,
          isConfigured: isValidUpiId(upiId),
          source: parsed.upiId ? 'local' : 'env',
        };
      }
    } catch {
      // ignore storage errors
    }
  }

  return {
    upiId: envUpiId,
    payeeName: envPayeeName,
    isConfigured: isValidUpiId(envUpiId),
    source: 'env',
  };
};

/**
 * Persist merchant UPI ID and payee name in Firestore (or localStorage in dev demo mode).
 */
export const saveUpiSettings = async ({ upiId, payeeName, updatedBy = 'admin' }) => {
  const cleanUpiId = String(upiId || '').trim();
  const cleanPayeeName = String(payeeName || APP_CONFIG.name).trim();

  if (!isValidUpiId(cleanUpiId)) {
    throw new Error('Please enter a valid UPI ID (for example: yourname@okicici or 9876543210@ybl).');
  }
  if (!cleanPayeeName) {
    throw new Error('Payee / Business Name cannot be empty.');
  }

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, SETTINGS_COLLECTION, PAYMENT_SETTINGS_DOC),
      {
        upiId: cleanUpiId,
        payeeName: cleanPayeeName,
        updatedBy,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return { upiId: cleanUpiId, payeeName: cleanPayeeName, isConfigured: true, source: 'firestore' };
  }

  if (isLocalDemoMode()) {
    localStorage.setItem(
      LOCAL_UPI_SETTINGS_KEY,
      JSON.stringify({ upiId: cleanUpiId, payeeName: cleanPayeeName })
    );
    return { upiId: cleanUpiId, payeeName: cleanPayeeName, isConfigured: true, source: 'local' };
  }

  throw new Error('Firebase is not configured. Add your Firebase keys in .env to save UPI settings.');
};

/**
 * Build a standard NPCI UPI intent link.
 * Intentionally omits `tr` so consumer P2P UPI apps do not reject personal VPAs;
 * the order reference is passed in `tn`.
 */
export const buildUpiIntentUrl = ({ upiId, payeeName, amount, orderNumber, note }) => {
  const params = new URLSearchParams({
    pa: String(upiId || '').trim(),
    pn: String(payeeName || APP_CONFIG.name).trim(),
    am: Number(amount || 0).toFixed(2),
    cu: 'INR',
    tn: note || `Order ${orderNumber}`,
  });
  return `upi://pay?${params.toString()}`;
};

/**
 * Generate a local QR code Data URL for a UPI payment URI (no external network API needed).
 */
export const generateUpiQrDataUrl = async (upiIntentUrl) => {
  return QRCode.toDataURL(upiIntentUrl, {
    width: 280,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
};
