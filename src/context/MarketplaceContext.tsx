import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import {interactionService} from '@/src/services/interactionService';
import {messagingService} from '@/src/services/messagingService';
import {notificationService} from '@/src/services/notificationService';
import {productService} from '@/src/services/productService';
import {wishlistService} from '@/src/services/wishlistService';
import type {
  Category,
  EnquiryDraft,
  ListingReport,
  PaymentMethod,
  Product,
  ProductCondition,
  ReportReason,
} from '@/src/types/marketplace';

interface ToastState {
  id: number;
  message: string;
}

interface NewListingInput {
  title: string;
  categorySlug: string;
  priceInr: number;
  condition: ProductCondition;
  description: string;
  pickupPoint: string;
  preferredPayments: PaymentMethod[];
  negotiable: boolean;
  imageDataUrl?: string;
  images?: string[];
}

interface MarketplaceContextValue {
  categories: Category[];
  catalogVersion: number;
  refreshAll: () => void;
  wishlistIds: string[];
  wishlistProducts: Product[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, title?: string) => void;
  publishListing: (input: NewListingInput) => Product;
  isListItemOpen: boolean;
  openListItemModal: () => void;
  closeListItemModal: () => void;
  submitEnquiry: (payload: {
    productId: string;
    productTitle: string;
    buyerName: string;
    buyerContact: string;
    message: string;
    preferredPayment: PaymentMethod;
  }) => EnquiryDraft;
  submitReport: (payload: {
    productId: string;
    productTitle: string;
    reason: ReportReason;
    details: string;
    targetType?: 'listing' | 'user';
    reportedUserId?: string;
  }) => ListingReport;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  enquiryCount: number;
  toast: ToastState | null;
  dismissToast: () => void;
  showToast: (message: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({children}: {children: ReactNode}) {
  const {user, isVerifiedStudent} = useAuth();
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [isListItemOpen, setIsListItemOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    wishlistService.getIds()
  );
  const [enquiryCount, setEnquiryCount] = useState<number>(
    () => interactionService.getEnquiries().length
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const refreshAll = useCallback(() => {
    setCatalogVersion((v) => v + 1);
  }, []);

  const categories = useMemo(
    () => productService.getCategories(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogVersion]
  );

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({id, message});
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const openListItemModal = useCallback(() => {
    if (!user) {
      showToast('Sign in as a verified student to list an item.');
      return;
    }
    if (user.role === 'admin') {
      showToast('Switch to a student account to create marketplace listings.');
      return;
    }
    if (!isVerifiedStudent) {
      showToast('Your student verification is pending before publishing.');
      return;
    }
    setIsListItemOpen(true);
  }, [user, isVerifiedStudent, showToast]);

  const closeListItemModal = useCallback(() => setIsListItemOpen(false), []);

  const publishListing = useCallback(
    (input: NewListingInput) => {
      if (!user || !isVerifiedStudent) {
        throw new Error('Only verified GCEM students can publish listings.');
      }
      const created = productService.createListing({
        ...input,
        sellerId: user.id,
      });
      setCatalogVersion((v) => v + 1);
      showToast(`"${created.title}" is now live on campus.`);
      return created;
    },
    [user, isVerifiedStudent, showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (productId: string, title?: string) => {
      const {ids, added} = wishlistService.toggle(productId);
      setWishlistIds(ids);
      const label = title ? `"${title}"` : 'Item';
      showToast(
        added ? `${label} saved to wishlist.` : `${label} removed from wishlist.`
      );
    },
    [showToast]
  );

  const wishlistProducts = useMemo(() => {
    const activeMap = new Map(
      productService.getActiveProducts().map((item) => [item.id, item])
    );
    return wishlistIds
      .map((id) => activeMap.get(id))
      .filter((item): item is Product => Boolean(item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wishlistIds, catalogVersion]);

  const submitEnquiry = useCallback(
    (payload: {
      productId: string;
      productTitle: string;
      buyerName: string;
      buyerContact: string;
      message: string;
      preferredPayment: PaymentMethod;
    }) => {
      const entry = interactionService.submitEnquiry(payload);
      setEnquiryCount((count) => count + 1);
      setCatalogVersion((v) => v + 1);
      showToast('Enquiry sent and saved.');
      return entry;
    },
    [showToast]
  );

  const submitReport = useCallback(
    (payload: {
      productId: string;
      productTitle: string;
      reason: ReportReason;
      details: string;
      targetType?: 'listing' | 'user';
      reportedUserId?: string;
    }) => {
      const report = interactionService.submitReport({
        ...payload,
        reporterId: user?.id,
        reporterName: user?.name ?? 'Campus Visitor',
      });
      setCatalogVersion((v) => v + 1);
      showToast('Report submitted for moderation review.');
      return report;
    },
    [user, showToast]
  );

  const unreadMessagesCount = useMemo(() => {
    if (!user || user.role !== 'student') return 0;
    return messagingService.getUnreadCountForUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  const unreadNotificationsCount = useMemo(() => {
    if (!user) return 0;
    return notificationService.getUnreadCount(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      categories,
      catalogVersion,
      refreshAll,
      wishlistIds,
      wishlistProducts,
      isWishlisted,
      toggleWishlist,
      publishListing,
      isListItemOpen,
      openListItemModal,
      closeListItemModal,
      submitEnquiry,
      submitReport,
      unreadMessagesCount,
      unreadNotificationsCount,
      enquiryCount,
      toast,
      dismissToast,
      showToast,
    }),
    [
      categories,
      catalogVersion,
      refreshAll,
      wishlistIds,
      wishlistProducts,
      isWishlisted,
      toggleWishlist,
      publishListing,
      isListItemOpen,
      openListItemModal,
      closeListItemModal,
      submitEnquiry,
      submitReport,
      unreadMessagesCount,
      unreadNotificationsCount,
      enquiryCount,
      toast,
      dismissToast,
      showToast,
    ]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
