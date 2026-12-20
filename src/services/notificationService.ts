import {STORAGE_KEYS} from '@/src/config/constants';
import {mockNotifications} from '@/src/data/notifications';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {NotificationItem, NotificationType} from '@/src/types/marketplace';

function getStoredNotifications(): NotificationItem[] {
  const stored = readStorage<NotificationItem[] | null>(
    STORAGE_KEYS.NOTIFICATIONS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.NOTIFICATIONS, mockNotifications);
  return mockNotifications;
}

export const notificationService = {
  getNotificationsForUser(userId: string): NotificationItem[] {
    return getStoredNotifications()
      .filter((n) => n.userId === userId || n.userId === 'all')
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  getUnreadCount(userId: string): number {
    return this.getNotificationsForUser(userId).filter((n) => !n.read).length;
  },

  pushNotification(payload: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    link?: string;
  }): NotificationItem {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...payload,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const all = getStoredNotifications();
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, [item, ...all]);
    return item;
  },

  markRead(id: string): void {
    const all = getStoredNotifications();
    const next = all.map((n) => (n.id === id ? {...n, read: true} : n));
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
  },

  markAllRead(userId: string): void {
    const all = getStoredNotifications();
    const next = all.map((n) =>
      n.userId === userId || n.userId === 'all' ? {...n, read: true} : n
    );
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
  },
};
