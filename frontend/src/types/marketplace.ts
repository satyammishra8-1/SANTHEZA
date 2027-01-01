export type ProductCondition = 'Like New' | 'Good' | 'Fair' | 'Heavily Used';

export type ListingStatus = 'active' | 'sold' | 'expired' | 'removed';

export type SortOption = 'newest' | 'price_asc' | 'price_desc';

export type VerificationStatus = 'verified' | 'pending' | 'rejected';

export type UserRole = 'student' | 'admin';

export type AccountStatus = 'active' | 'suspended';

export type PaymentMethod = 'UPI' | 'Cash';

export type Department =
  | 'CSE'
  | 'AIML'
  | 'ECE'
  | 'Mechanical'
  | 'Civil'
  | 'Other';

export type Semester = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type StudioIllustrationKey =
  | 'headphones'
  | 'ssd'
  | 'drafter'
  | 'chair'
  | 'kettle'
  | 'labcoat'
  | 'guitar';

export interface ProductMediaItem {
  id: string;
  label: string;
  src?: string;
  illustration?: StudioIllustrationKey;
  tone: string;
  alt: string;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  password: string; // Simulated frontend-only password
  usn: string;
  usnMasked: string;
  phone: string;
  department: string;
  year: string;
  hostelOrArea: string;
  upiHandleMock: string;
  avatarUrl?: string;
  collegeIdPreview?: string;
  emailVerified: boolean;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  accountStatus: AccountStatus;
  memberSince: string;
  listingsSold: number;
  responseNote: string;
  createdAt: string;
}

// Preserved alias for public seller presentation
export interface SellerProfile {
  id: string;
  name: string;
  usnMasked: string;
  department: string;
  year: string;
  hostelOrArea: string;
  whatsappNumber: string;
  upiHandleMock: string;
  verificationStatus: VerificationStatus;
  memberSince: string;
  listingsSold: number;
  responseNote: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  active: boolean;
}

export interface Product {
  id: string;
  title: string;
  categorySlug: string;
  description: string;
  priceInr: number;
  originalPriceInr?: number;
  condition: ProductCondition;
  status: ListingStatus;
  sellerId: string;
  media: ProductMediaItem[];
  highlights: string[];
  pickupPoint: string;
  preferredPayments: PaymentMethod[];
  createdAt: string;
  expiresAt: string;
  soldAt?: string;
  removedReason?: string;
  viewsCount: number;
  featured?: boolean;
  negotiable?: boolean;
  isAcademic?: boolean;
  department?: Department;
  semester?: Semester;
}

export interface ProductFilters {
  query?: string;
  categorySlug?: string;
  condition?: ProductCondition | 'All';
  department?: Department | 'All';
  semester?: Semester | 'All';
  academicOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
  recentOnly?: boolean;
}

export interface CampusCollection {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  href: string;
  categorySlug?: string;
  academicOnly?: boolean;
  iconKey:
    | 'graduation'
    | 'book'
    | 'notes'
    | 'papers'
    | 'flask'
    | 'ruler'
    | 'calculator'
    | 'cpu'
    | 'bot'
    | 'lamp'
    | 'bike'
    | 'package';
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'Notice' | 'Exam Week' | 'Safety' | 'Campus';
  pinned: boolean;
  active: boolean;
  publishedBy: string;
  createdAt: string;
}

export interface EnquiryDraft {
  id: string;
  productId: string;
  productTitle: string;
  buyerName: string;
  buyerContact: string;
  message: string;
  preferredPayment: PaymentMethod;
  createdAt: string;
}

export type ReportReason =
  | 'Prohibited or unsafe item'
  | 'Misleading description or price'
  | 'Suspected scam or duplicate'
  | 'Inappropriate content'
  | 'Abusive or suspicious user'
  | 'Other';

export interface ListingReport {
  id: string;
  targetType?: 'listing' | 'user';
  productId: string;
  productTitle: string;
  reportedUserId?: string;
  reporterId?: string;
  reporterName?: string;
  reason: ReportReason;
  details: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  adminNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface Conversation {
  id: string;
  productId: string;
  productTitle: string;
  productPriceInr: number;
  buyerId: string;
  sellerId: string;
  participantIds: [string, string];
  lastMessageAt: string;
  lastMessagePreview: string;
  unreadBy: Record<string, number>;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  readBy: string[];
}

export type TransactionStatus =
  | 'awaiting_payment'
  | 'payment_initiated'
  | 'confirmed'
  | 'rejected';

export interface PaymentTransaction {
  id: string;
  productId: string;
  productTitle: string;
  amountInr: number;
  buyerId: string;
  sellerId: string;
  method: PaymentMethod;
  sellerUpiMock: string;
  paymentReference: string;
  status: TransactionStatus;
  note?: string;
  sellerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'enquiry'
  | 'message'
  | 'expiry_reminder'
  | 'listing_expired'
  | 'listing_sold'
  | 'verification_approved'
  | 'verification_rejected'
  | 'admin_announcement'
  | 'payment_update';

export interface NotificationItem {
  id: string;
  userId: string; // specific user id or 'all'
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface AdminActivityLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetType: 'student' | 'listing' | 'report' | 'category' | 'announcement';
  targetLabel: string;
  details: string;
  createdAt: string;
}
