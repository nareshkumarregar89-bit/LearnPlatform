import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { APP_CONFIG } from '../config/constants';

const SETTINGS_COLLECTION = 'settings';
const SITE_SETTINGS_DOC = 'site';
const LOCAL_SITE_CONFIG_KEY = 'learnplatform_site_config';

export const THEME_PRESETS = {
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    swatch: '#4f46e5',
    logoBg: 'bg-indigo-600 group-hover:bg-indigo-700',
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    accentText: 'text-indigo-600',
    accentHoverText: 'hover:text-indigo-800',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    softIconBg: 'bg-indigo-50 text-indigo-600',
    navActive: 'text-indigo-600 bg-indigo-50/70 font-semibold',
    ctaGradient: 'from-indigo-700 to-indigo-900',
    ctaSubtext: 'text-indigo-100',
    ctaBtnText: 'text-indigo-900',
    darkEyebrow: 'text-indigo-400',
    stepNumber: 'text-indigo-400/80',
    announcementBg: 'bg-indigo-600 text-white',
  },
  blue: {
    id: 'blue',
    label: 'Ocean Blue',
    swatch: '#2563eb',
    logoBg: 'bg-blue-600 group-hover:bg-blue-700',
    primaryBtn: 'bg-blue-600 hover:bg-blue-700 text-white',
    accentText: 'text-blue-600',
    accentHoverText: 'hover:text-blue-800',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-100',
    softIconBg: 'bg-blue-50 text-blue-600',
    navActive: 'text-blue-600 bg-blue-50/70 font-semibold',
    ctaGradient: 'from-blue-700 to-blue-900',
    ctaSubtext: 'text-blue-100',
    ctaBtnText: 'text-blue-900',
    darkEyebrow: 'text-blue-400',
    stepNumber: 'text-blue-400/80',
    announcementBg: 'bg-blue-600 text-white',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#059669',
    logoBg: 'bg-emerald-600 group-hover:bg-emerald-700',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    accentText: 'text-emerald-600',
    accentHoverText: 'hover:text-emerald-800',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    softIconBg: 'bg-emerald-50 text-emerald-600',
    navActive: 'text-emerald-700 bg-emerald-50/70 font-semibold',
    ctaGradient: 'from-emerald-700 to-teal-900',
    ctaSubtext: 'text-emerald-100',
    ctaBtnText: 'text-emerald-900',
    darkEyebrow: 'text-emerald-400',
    stepNumber: 'text-emerald-400/80',
    announcementBg: 'bg-emerald-600 text-white',
  },
  violet: {
    id: 'violet',
    label: 'Royal Violet',
    swatch: '#7c3aed',
    logoBg: 'bg-violet-600 group-hover:bg-violet-700',
    primaryBtn: 'bg-violet-600 hover:bg-violet-700 text-white',
    accentText: 'text-violet-600',
    accentHoverText: 'hover:text-violet-800',
    badgeBg: 'bg-violet-50 text-violet-700 border-violet-100',
    softIconBg: 'bg-violet-50 text-violet-600',
    navActive: 'text-violet-600 bg-violet-50/70 font-semibold',
    ctaGradient: 'from-violet-700 to-purple-900',
    ctaSubtext: 'text-violet-100',
    ctaBtnText: 'text-violet-900',
    darkEyebrow: 'text-violet-400',
    stepNumber: 'text-violet-400/80',
    announcementBg: 'bg-violet-600 text-white',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    swatch: '#e11d48',
    logoBg: 'bg-rose-600 group-hover:bg-rose-700',
    primaryBtn: 'bg-rose-600 hover:bg-rose-700 text-white',
    accentText: 'text-rose-600',
    accentHoverText: 'hover:text-rose-800',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-100',
    softIconBg: 'bg-rose-50 text-rose-600',
    navActive: 'text-rose-600 bg-rose-50/70 font-semibold',
    ctaGradient: 'from-rose-700 to-rose-900',
    ctaSubtext: 'text-rose-100',
    ctaBtnText: 'text-rose-900',
    darkEyebrow: 'text-rose-400',
    stepNumber: 'text-rose-400/80',
    announcementBg: 'bg-rose-600 text-white',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    swatch: '#d97706',
    logoBg: 'bg-amber-600 group-hover:bg-amber-700',
    primaryBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
    accentText: 'text-amber-600',
    accentHoverText: 'hover:text-amber-800',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    softIconBg: 'bg-amber-50 text-amber-600',
    navActive: 'text-amber-700 bg-amber-50/70 font-semibold',
    ctaGradient: 'from-amber-600 to-orange-800',
    ctaSubtext: 'text-amber-100',
    ctaBtnText: 'text-amber-950',
    darkEyebrow: 'text-amber-400',
    stepNumber: 'text-amber-400/80',
    announcementBg: 'bg-amber-600 text-white',
  },
  slate: {
    id: 'slate',
    label: 'Minimal Dark',
    swatch: '#0f172a',
    logoBg: 'bg-slate-900 group-hover:bg-slate-800',
    primaryBtn: 'bg-slate-900 hover:bg-slate-800 text-white',
    accentText: 'text-slate-900',
    accentHoverText: 'hover:text-slate-700',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-200',
    softIconBg: 'bg-slate-100 text-slate-800',
    navActive: 'text-slate-900 bg-slate-100 font-semibold',
    ctaGradient: 'from-slate-800 to-slate-950',
    ctaSubtext: 'text-slate-200',
    ctaBtnText: 'text-slate-900',
    darkEyebrow: 'text-slate-300',
    stepNumber: 'text-slate-400/80',
    announcementBg: 'bg-slate-900 text-white',
  },
};

export const DEFAULT_SITE_CONFIG = {
  brand: {
    name: APP_CONFIG.name,
    tagline: 'Notes & Courses',
    supportEmail: APP_CONFIG.supportEmail,
    announcementEnabled: false,
    announcementText: 'New study guides and courses are now live!',
  },
  theme: {
    primaryColor: 'indigo',
    heroStyle: 'centered', // 'centered' | 'dark-banner' | 'split'
    cardRadius: 'rounded-xl', // 'rounded-xl' | 'rounded-2xl' | 'rounded-lg'
  },
  sections: {
    showValueStrip: true,
    showFeaturedNotes: true,
    showCategories: true,
    showFeaturedCourses: true,
    showHowItWorks: true,
    showBenefits: true,
    showFaq: true,
    showBottomCta: true,
  },
  hero: {
    badge: 'Digital Study Notes & Video Courses',
    title: 'Learn faster with resources made for real progress.',
    subtitle:
      'Structured study notes, concise revision guides, and practical video courses — all in one place with simple Google sign-in and direct UPI payment.',
    primaryCtaText: 'Explore Notes',
    primaryCtaLink: '/notes',
    secondaryCtaText: 'Browse Courses',
    secondaryCtaLink: '/courses',
  },
  valueStrip: [
    { title: 'Organized Material', subtitle: 'Clear topic-by-topic layout' },
    { title: 'Direct UPI Pay', subtitle: 'Zero extra platform fee' },
    { title: 'Mobile Friendly', subtitle: 'Read on any device' },
    { title: 'Google Synced', subtitle: 'Lifetime library access' },
  ],
  howItWorks: {
    eyebrow: 'Simple 4-Step Process',
    title: 'How the Platform Works',
    subtitle: 'Sign in with Google, pay directly via UPI, and unlock your library.',
    steps: [
      {
        title: 'Sign in with Google',
        description:
          'Log in with your Gmail in one click so all your purchases remain linked to your account.',
      },
      {
        title: 'Choose notes or courses',
        description:
          'Explore categories, check syllabus details, and add study materials to your cart.',
      },
      {
        title: 'Pay via UPI & submit UTR',
        description:
          'Scan the QR code with GPay, PhonePe, or Paytm and submit your 12-digit UTR reference.',
      },
      {
        title: 'Start learning',
        description:
          'Once verified, read notes inside your protected in-app viewer and stream lessons anytime.',
      },
    ],
  },
  benefits: {
    eyebrow: 'Built For Learners',
    title: 'Why Learners Choose Us',
    subtitle: 'Designed to remove clutter and focus directly on clarity and results.',
    items: [
      {
        title: 'Focused & Practical',
        description:
          'Every resource highlights key concepts, summaries, and practical examples without unnecessary filler.',
      },
      {
        title: 'Lifetime Access & Updates',
        description:
          'Pay once per product with no recurring monthly subscriptions. Future updates appear right in your account.',
      },
      {
        title: 'Study From Any Device',
        description:
          'Sign in with the same Gmail on your phone, tablet, or laptop to access your reader and courses.',
      },
    ],
  },
  faqs: [
    {
      id: 'faq-1',
      question: 'How do I sign in and keep my purchased courses?',
      answer:
        'Click "Continue with Google" to sign in with your Gmail account. All your unlocked notes, courses, and orders stay linked to that Gmail forever across devices.',
    },
    {
      id: 'faq-2',
      question: 'How does UPI payment & UTR verification work?',
      answer:
        'At checkout, scan the UPI QR code (or tap Open UPI App on mobile) using GPay, PhonePe, Paytm, or BHIM. Submit the 12-digit UTR number, and once verified by the admin, your materials unlock.',
    },
    {
      id: 'faq-3',
      question: 'Where do I read purchased notes and watch courses?',
      answer:
        'Open Student Dashboard → My Notes or My Courses to read PDFs inside the protected in-app viewer and play unlocked video lessons.',
    },
    {
      id: 'faq-4',
      question: 'Do I get lifetime access with no recurring fees?',
      answer:
        'Yes. You pay once per study note or course and keep permanent access in your account.',
    },
  ],
  bottomCta: {
    title: 'Ready to start learning with clarity?',
    subtitle: 'Browse our curated study notes and practical video courses today.',
    primaryText: 'Browse Study Notes',
    secondaryText: 'Explore Courses',
  },
  footer: {
    description:
      'Curated study notes, practical guides, and structured video courses designed for focused learning.',
    bottomNote: 'Google Sign-In • Zero-Fee Direct UPI Payments',
  },
};

export const mergeSiteConfig = (raw = {}) => {
  const safe = raw && typeof raw === 'object' ? raw : {};
  return {
    brand: { ...DEFAULT_SITE_CONFIG.brand, ...(safe.brand || {}) },
    theme: { ...DEFAULT_SITE_CONFIG.theme, ...(safe.theme || {}) },
    sections: { ...DEFAULT_SITE_CONFIG.sections, ...(safe.sections || {}) },
    hero: { ...DEFAULT_SITE_CONFIG.hero, ...(safe.hero || {}) },
    valueStrip:
      Array.isArray(safe.valueStrip) && safe.valueStrip.length === 4
        ? safe.valueStrip
        : DEFAULT_SITE_CONFIG.valueStrip,
    howItWorks: {
      ...DEFAULT_SITE_CONFIG.howItWorks,
      ...(safe.howItWorks || {}),
      steps:
        Array.isArray(safe.howItWorks?.steps) && safe.howItWorks.steps.length === 4
          ? safe.howItWorks.steps
          : DEFAULT_SITE_CONFIG.howItWorks.steps,
    },
    benefits: {
      ...DEFAULT_SITE_CONFIG.benefits,
      ...(safe.benefits || {}),
      items:
        Array.isArray(safe.benefits?.items) && safe.benefits.items.length === 3
          ? safe.benefits.items
          : DEFAULT_SITE_CONFIG.benefits.items,
    },
    faqs: Array.isArray(safe.faqs) ? safe.faqs : DEFAULT_SITE_CONFIG.faqs,
    bottomCta: { ...DEFAULT_SITE_CONFIG.bottomCta, ...(safe.bottomCta || {}) },
    footer: { ...DEFAULT_SITE_CONFIG.footer, ...(safe.footer || {}) },
  };
};

export const getThemePreset = (colorKey) => {
  return THEME_PRESETS[colorKey] || THEME_PRESETS.indigo;
};

/**
 * Fetch active storefront customization config from Firestore `settings/site`
 * (or localStorage during local dev demo mode).
 */
export const getSiteConfig = async () => {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC));
      if (snap.exists()) {
        return mergeSiteConfig(snap.data());
      }
      return mergeSiteConfig();
    } catch (err) {
      console.warn('Could not load site config from Firestore:', err);
      return mergeSiteConfig();
    }
  }

  if (import.meta.env.DEV) {
    try {
      const raw = localStorage.getItem(LOCAL_SITE_CONFIG_KEY);
      if (raw) return mergeSiteConfig(JSON.parse(raw));
    } catch {
      // ignore storage errors
    }
  }

  return mergeSiteConfig();
};

/**
 * Admin-only: Persist website design & content config.
 */
export const saveSiteConfig = async (config, updatedBy = 'admin') => {
  const merged = mergeSiteConfig(config);

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC),
      {
        ...merged,
        updatedBy,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return merged;
  }

  if (import.meta.env.DEV) {
    localStorage.setItem(LOCAL_SITE_CONFIG_KEY, JSON.stringify(merged));
    return merged;
  }

  throw new Error('Firebase must be configured to publish website design changes.');
};

/**
 * Admin-only: Reset storefront design back to clean defaults.
 */
export const resetSiteConfig = async (updatedBy = 'admin') => {
  return saveSiteConfig(DEFAULT_SITE_CONFIG, updatedBy);
};
