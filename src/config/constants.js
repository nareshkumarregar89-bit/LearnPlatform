/**
 * Application Constants & Configuration
 */

export const APP_CONFIG = {
  name: 'LearnPlatform',
  tagline: 'Premium Study Notes & Complete Video Courses',
  description: 'Your premier digital learning hub for high-yield study materials, handwritten notes, downloadable PDFs, and expert-led courses.',
  supportEmail: 'support@learnplatform.com',
};

export const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Notes', path: '/notes' },
  { name: 'Courses', path: '/courses' },
];

export const CATEGORIES = [
  'All Materials',
  'Exam Preparation',
  'Skill Mastery',
  'Business & Finance',
  'Languages & Communication',
  'General Studies',
];

export const VALID_COUPONS = {};

/**
 * Resolve coupon discount (no hardcoded demo coupons enabled in production).
 */
export const calculateCouponDiscount = (subtotal) => {
  return {
    coupon: null,
    discount: 0,
    subtotal: Math.max(0, Number(subtotal) || 0),
  };
};
