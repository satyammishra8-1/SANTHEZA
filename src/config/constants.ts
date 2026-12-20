export const STORAGE_KEYS = {
  WISHLIST: 'santheza_wishlist_v1',
  ENQUIRIES: 'santheza_enquiries_v1',
  REPORTS: 'santheza_reports_v1',
  PRODUCTS: 'santheza_products_v1',
  CATEGORIES: 'santheza_categories_v1',
  USERS: 'santheza_users_v1',
  SESSION: 'santheza_session_v1',
  CONVERSATIONS: 'santheza_conversations_v1',
  MESSAGES: 'santheza_messages_v1',
  TRANSACTIONS: 'santheza_transactions_v1',
  NOTIFICATIONS: 'santheza_notifications_v1',
  ADMIN_LOGS: 'santheza_admin_logs_v1',
  BLOCKED_USERS: 'santheza_blocked_users_v1',
  PENDING_RESET: 'santheza_pending_reset_v1',
  ANNOUNCEMENTS: 'santheza_announcements_v1',
} as const;

export const GCEM_DEPARTMENTS = [
  'CSE',
  'AIML',
  'ECE',
  'Mechanical',
  'Civil',
  'Other',
] as const;

export const DEPARTMENT_LABELS: Record<(typeof GCEM_DEPARTMENTS)[number], string> = {
  CSE: 'Computer Science (CSE)',
  AIML: 'AI & Machine Learning (AIML)',
  ECE: 'Electronics & Comm. (ECE)',
  Mechanical: 'Mechanical Engineering',
  Civil: 'Civil Engineering',
  Other: 'Other Departments',
};

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const LISTING_VALIDITY_DAYS = 30;
export const EXPIRY_REMINDER_DAYS = 5;

export const MAX_LISTING_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const DEMO_OTP_CODE = '482916';

export const DEMO_ACCOUNTS = {
  studentVerified: {
    label: 'Verified Student',
    email: 'ananya.rao@santheza.demo',
    password: 'Password123',
    note: 'Full buying, selling, messaging & payment coordination access',
  },
  studentPending: {
    label: 'Pending Verification Student',
    email: 'shruti.nair@santheza.demo',
    password: 'Password123',
    note: 'Can browse & wishlist; verification required to publish or message',
  },
  admin: {
    label: 'Admin Console',
    email: 'admin@santheza.demo',
    password: 'AdminPassword123',
    note: 'Manually provisioned demo admin account for moderation & analytics',
  },
} as const;

export const BRAND_INFO = {
  name: 'Santheza',
  tagline: 'GCEM Campus Marketplace',
  collegeName: 'Gopalan College of Engineering and Management',
  collegeShort: 'GCEM',
  city: 'Bengaluru',
  campusLocation: 'Hoodi, Whitefield, Bengaluru',
} as const;
