import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import {connectSocket, disconnectSocket} from '@/src/services/socketClient';
import type {
  ApiCategory,
  ApiConversation,
  ApiListing,
  ApiNotification,
} from '@/src/types/api';

interface ToastState {
  id: number;
  message: string;
}

interface MarketplaceContextValue {
  categories: ApiCategory[];
  catalogVersion: number;
  refreshAll: () => void;
  wishlistIds: string[];
  wishlistProducts: ApiListing[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, title?: string) => Promise<void>;
  submitReport: (payload: {
    targetType: 'listing' | 'user' | 'request';
    targetId: string;
    targetLabel: string;
    reason: string;
    details: string;
  }) => Promise<boolean>;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  toast: ToastState | null;
  dismissToast: () => void;
  showToast: (message: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({children}: {children: ReactNode}) {
  const {user, isAuthenticated} = useAuth();
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ApiListing[]>([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const refreshAll = useCallback(() => {
    setCatalogVersion((v) => v + 1);
  }, []);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({id, message});
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    apiRequest<{categories: ApiCategory[]}>('/api/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, [catalogVersion]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setWishlistIds([]);
      setWishlistProducts([]);
      setUnreadMessagesCount(0);
      setUnreadNotificationsCount(0);
      disconnectSocket();
      return;
    }

    apiRequest<{ids: string[]; items: ApiListing[]}>('/api/wishlist')
      .then((res) => {
        setWishlistIds(res.ids);
        setWishlistProducts(res.items);
      })
      .catch(() => {});

    apiRequest<{conversations: ApiConversation[]}>('/api/messages/conversations')
      .then((res) => {
        const total = res.conversations.reduce(
          (sum, c) => sum + c.unreadCount,
          0
        );
        setUnreadMessagesCount(total);
      })
      .catch(() => {});

    apiRequest<{unreadCount: number; items: ApiNotification[]}>(
      '/api/notifications'
    )
      .then((res) => setUnreadNotificationsCount(res.unreadCount))
      .catch(() => {});
  }, [isAuthenticated, user, catalogVersion]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const socket = connectSocket();

    const handleNewMessage = () => {
      setCatalogVersion((v) => v + 1);
    };
    const handleNewNotification = (notif: ApiNotification) => {
      setCatalogVersion((v) => v + 1);
      if (notif?.title) {
        showToast(notif.title);
      }
    };

    socket.on('message:new', handleNewMessage);
    socket.on('notification:new', handleNewNotification);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('notification:new', handleNewNotification);
    };
  }, [isAuthenticated, user, showToast]);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string, title?: string) => {
      if (!isAuthenticated) {
        showToast('Sign in to save items to your wishlist.');
        return;
      }
      try {
        const res = await apiRequest<{added: boolean; ids: string[]}>(
          '/api/wishlist/toggle',
          {
            method: 'POST',
            body: JSON.stringify({listingId: productId}),
          }
        );
        setWishlistIds(res.ids);
        setCatalogVersion((v) => v + 1);
        const label = title ? `"${title}"` : 'Item';
        showToast(
          res.added
            ? `${label} saved to wishlist.`
            : `${label} removed from wishlist.`
        );
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Could not update wishlist.'
        );
      }
    },
    [isAuthenticated, showToast]
  );

  const submitReport = useCallback(
    async (payload: {
      targetType: 'listing' | 'user' | 'request';
      targetId: string;
      targetLabel: string;
      reason: string;
      details: string;
    }) => {
      if (!isAuthenticated) {
        showToast('Please sign in to submit a report.');
        return false;
      }
      try {
        await apiRequest('/api/reports', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Report submitted for moderation review.');
        return true;
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Failed to submit report.'
        );
        return false;
      }
    },
    [isAuthenticated, showToast]
  );

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      categories,
      catalogVersion,
      refreshAll,
      wishlistIds,
      wishlistProducts,
      isWishlisted,
      toggleWishlist,
      submitReport,
      unreadMessagesCount,
      unreadNotificationsCount,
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
      submitReport,
      unreadMessagesCount,
      unreadNotificationsCount,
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
