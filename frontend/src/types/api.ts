export interface ApiUser {
  id: string;
  collegeId: string;
  role: 'student' | 'admin';
  accountStatus: 'active' | 'suspended';
  name: string;
  email: string;
  usn: string;
  department: string;
  semester: number | null;
  hostelOrArea: string;
  bio: string;
  phone: string;
  showPhoneInChat: boolean;
  ratingAvg: number;
  ratingCount: number;
  completedSalesCount: number;
  createdAt: string;
}

export interface ApiPublicSeller {
  id: string;
  name: string;
  department: string;
  semester: number | null;
  hostelOrArea: string;
  bio: string;
  ratingAvg: number;
  ratingCount: number;
  completedSalesCount: number;
  memberSince: string;
}

export interface ApiCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  active: boolean;
  count?: number;
}

export interface ApiListing {
  id: string;
  collegeId: string;
  sellerId: string;
  title: string;
  description: string;
  categorySlug: string;
  priceInr: number;
  isFree: boolean;
  originalPriceInr?: number;
  condition: 'Like New' | 'Good' | 'Fair' | 'Heavily Used';
  status: 'active' | 'reserved' | 'sold' | 'archived' | 'removed' | 'expired';
  images: Array<{url: string; publicId?: string}>;
  pickupPoint: string;
  negotiable: boolean;
  department?: string;
  semester?: number;
  viewsCount: number;
  reservedForBuyerId?: string;
  reservedUntil?: string;
  expiresAt: string;
  removedReason?: string;
  createdAt: string;
  updatedAt: string;
  seller?: ApiPublicSeller;
}

export interface ApiBuyerRequest {
  id: string;
  collegeId: string;
  requesterId: string;
  title: string;
  description: string;
  categorySlug: string;
  maxBudgetInr: number;
  department?: string;
  semester?: number;
  neededBy?: string;
  status: 'open' | 'fulfilled' | 'closed';
  responsesCount: number;
  createdAt: string;
  updatedAt: string;
  requester?: ApiPublicSeller;
}

export interface ApiConversation {
  id: string;
  listing: {
    id: string;
    title: string;
    priceInr: number;
    isFree: boolean;
    status: string;
    pickupPoint: string;
    imageUrl?: string;
  } | null;
  request: {
    id: string;
    title: string;
    maxBudgetInr: number;
    status: string;
  } | null;
  peer: {
    id: string;
    name: string;
    department: string;
    semester: number | null;
    ratingAvg: number;
    phone?: string;
    isBlocked: boolean;
  } | null;
  lastMessageAt: string;
  lastMessagePreview: string;
  unreadCount: number;
}

export interface ApiMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  readBy: string[];
  createdAt: string;
}

export interface ApiOffer {
  id: string;
  amountInr: number;
  message?: string;
  pickupPoint?: string;
  proposedTime?: string;
  status: 'pending' | 'accepted' | 'declined' | 'countered' | 'withdrawn' | 'expired';
  counterAmountInr?: number;
  counterMessage?: string;
  expiresAt: string;
  createdAt: string;
  listing: {
    id: string;
    title: string;
    priceInr: number;
    isFree: boolean;
    status: string;
    pickupPoint: string;
    imageUrl?: string;
  } | null;
  buyer: {id: string; name: string} | null;
  seller: {id: string; name: string} | null;
}

export interface ApiTransaction {
  id: string;
  agreedAmountInr: number;
  pickupPoint: string;
  scheduledAt?: string;
  status: 'handover_planned' | 'completed' | 'cancelled';
  buyerConfirmed: boolean;
  sellerConfirmed: boolean;
  completedAt?: string;
  createdAt: string;
  hasReviewed: boolean;
  listing: {
    id: string;
    title: string;
    imageUrl?: string;
  } | null;
  buyer: {id: string; name: string} | null;
  seller: {id: string; name: string} | null;
}

export interface ApiNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface ApiAnnouncement {
  id: string;
  title: string;
  body: string;
  category: 'Notice' | 'Exam Week' | 'Safety' | 'Campus';
  pinned: boolean;
  active: boolean;
  publishedBy: string;
  createdAt: string;
}
