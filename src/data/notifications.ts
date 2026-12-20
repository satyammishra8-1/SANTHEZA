import type {NotificationItem} from '@/src/types/marketplace';

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const mockNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'seller-ananya',
    type: 'message',
    title: 'New message from Rohan Deshmukh',
    body: 'Asking to pick up VTU Engineering Core Textbooks Bundle at 4:15 PM.',
    link: '/dashboard/messages/conv-1',
    read: false,
    createdAt: hoursAgoIso(2),
  },
  {
    id: 'notif-2',
    userId: 'seller-ananya',
    type: 'payment_update',
    title: 'UPI payment marked initiated',
    body: 'Karthik Shetty submitted reference UPI-MOCK-49201831. Please confirm receipt.',
    link: '/dashboard/payments',
    read: false,
    createdAt: hoursAgoIso(6),
  },
  {
    id: 'notif-3',
    userId: 'seller-ananya',
    type: 'expiry_reminder',
    title: 'Listing expiring in 4 days',
    body: 'Your "USB-C Hub & Ethernet Adapter" listing is approaching its 30-day cycle.',
    link: '/dashboard/listings',
    read: false,
    createdAt: hoursAgoIso(22),
  },
  {
    id: 'notif-4',
    userId: 'all',
    type: 'admin_announcement',
    title: 'Semester exchange week is open',
    body: 'Reminder: always inspect items in person at GCEM before completing UPI or cash payments.',
    link: '/explore',
    read: true,
    createdAt: hoursAgoIso(48),
  },
  {
    id: 'notif-5',
    userId: 'seller-shruti',
    type: 'admin_announcement',
    title: 'Student verification pending',
    body: 'Your college ID preview is in the admin moderation queue. Once approved, you can publish and message sellers.',
    link: '/dashboard/profile',
    read: false,
    createdAt: hoursAgoIso(18),
  },
];
