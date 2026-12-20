import type {ChatMessage, Conversation} from '@/src/types/marketplace';

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    productId: 'item-vtu-core-bundle',
    productTitle: 'VTU Engineering Core Textbooks Bundle (3 Hardcovers)',
    productPriceInr: 780,
    buyerId: 'seller-rohan',
    sellerId: 'seller-ananya',
    participantIds: ['seller-rohan', 'seller-ananya'],
    lastMessageAt: hoursAgoIso(2),
    lastMessagePreview: 'Sure, I can bring all 3 books to the library portico at 4:15 PM.',
    unreadBy: {
      'seller-ananya': 1,
      'seller-rohan': 0,
    },
    createdAt: hoursAgoIso(10),
  },
  {
    id: 'conv-2',
    productId: 'item-commuter-hybrid-cycle',
    productTitle: 'Matte Charcoal Commuter Hybrid Cycle (Single Speed)',
    productPriceInr: 5800,
    buyerId: 'seller-ananya',
    sellerId: 'seller-vikram',
    participantIds: ['seller-ananya', 'seller-vikram'],
    lastMessageAt: hoursAgoIso(18),
    lastMessagePreview: 'Brakes were tuned last weekend. You can take a short test ride near Gate 1.',
    unreadBy: {
      'seller-ananya': 0,
      'seller-vikram': 0,
    },
    createdAt: hoursAgoIso(28),
  },
];

export const mockMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'seller-rohan',
    text: 'Hi Ananya, are all three VTU core textbooks still available? I need them before next week.',
    createdAt: hoursAgoIso(10),
    readBy: ['seller-rohan', 'seller-ananya'],
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'seller-ananya',
    text: 'Yes, all three are available! Minimal pencil notes in two chapters only.',
    createdAt: hoursAgoIso(8),
    readBy: ['seller-ananya', 'seller-rohan'],
  },
  {
    id: 'msg-3',
    conversationId: 'conv-1',
    senderId: 'seller-rohan',
    text: 'Awesome. Can we meet near the Central Library portico today around 4:15 PM? I can pay via UPI.',
    createdAt: hoursAgoIso(3),
    readBy: ['seller-rohan'],
  },
  {
    id: 'msg-4',
    conversationId: 'conv-1',
    senderId: 'seller-ananya',
    text: 'Sure, I can bring all 3 books to the library portico at 4:15 PM.',
    createdAt: hoursAgoIso(2),
    readBy: ['seller-ananya'],
  },
  {
    id: 'msg-5',
    conversationId: 'conv-2',
    senderId: 'seller-ananya',
    text: 'Hi Vikram, is the commuter cycle still up for grabs? How are the brakes and tires?',
    createdAt: hoursAgoIso(28),
    readBy: ['seller-ananya', 'seller-vikram'],
  },
  {
    id: 'msg-6',
    conversationId: 'conv-2',
    senderId: 'seller-vikram',
    text: 'Brakes were tuned last weekend. You can take a short test ride near Gate 1.',
    createdAt: hoursAgoIso(18),
    readBy: ['seller-vikram', 'seller-ananya'],
  },
];
