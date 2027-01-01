import {STORAGE_KEYS} from '@/src/config/constants';
import {mockConversations, mockMessages} from '@/src/data/conversations';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {ChatMessage, Conversation, Product} from '@/src/types/marketplace';

function getStoredConversations(): Conversation[] {
  const stored = readStorage<Conversation[] | null>(
    STORAGE_KEYS.CONVERSATIONS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.CONVERSATIONS, mockConversations);
  return mockConversations;
}

function getStoredMessages(): ChatMessage[] {
  const stored = readStorage<ChatMessage[] | null>(STORAGE_KEYS.MESSAGES, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.MESSAGES, mockMessages);
  return mockMessages;
}

function getBlockedMap(): Record<string, string[]> {
  return readStorage<Record<string, string[]>>(STORAGE_KEYS.BLOCKED_USERS, {});
}

export const messagingService = {
  getConversationsForUser(userId: string): Conversation[] {
    return getStoredConversations()
      .filter((c) => c.participantIds.includes(userId))
      .sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );
  },

  getConversationById(id: string): Conversation | undefined {
    return getStoredConversations().find((c) => c.id === id);
  },

  getOrCreateConversation(
    product: Pick<Product, 'id' | 'title' | 'priceInr' | 'sellerId'>,
    buyerId: string
  ): Conversation {
    const all = getStoredConversations();
    const existing = all.find(
      (c) =>
        c.productId === product.id &&
        c.buyerId === buyerId &&
        c.sellerId === product.sellerId
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const created: Conversation = {
      id: `conv-${Date.now()}`,
      productId: product.id,
      productTitle: product.title,
      productPriceInr: product.priceInr,
      buyerId,
      sellerId: product.sellerId,
      participantIds: [buyerId, product.sellerId],
      lastMessageAt: now,
      lastMessagePreview: 'Started a new conversation about this item.',
      unreadBy: {
        [buyerId]: 0,
        [product.sellerId]: 0,
      },
      createdAt: now,
    };

    writeStorage(STORAGE_KEYS.CONVERSATIONS, [created, ...all]);
    return created;
  },

  getMessages(conversationId: string): ChatMessage[] {
    return getStoredMessages()
      .filter((m) => m.conversationId === conversationId)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  },

  sendMessage(
    conversationId: string,
    senderId: string,
    text: string
  ): ChatMessage | null {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const conversations = getStoredConversations();
    const idx = conversations.findIndex((c) => c.id === conversationId);
    if (idx === -1) return null;

    const conv = conversations[idx];
    const recipientId = conv.participantIds.find((id) => id !== senderId);
    const now = new Date().toISOString();

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId,
      text: trimmed,
      createdAt: now,
      readBy: [senderId],
    };

    const messages = getStoredMessages();
    writeStorage(STORAGE_KEYS.MESSAGES, [...messages, msg]);

    const updatedConv: Conversation = {
      ...conv,
      lastMessageAt: now,
      lastMessagePreview: trimmed.slice(0, 120),
      unreadBy: {
        ...conv.unreadBy,
        [senderId]: 0,
        ...(recipientId
          ? {[recipientId]: (conv.unreadBy[recipientId] ?? 0) + 1}
          : {}),
      },
    };
    const nextConvs = [...conversations];
    nextConvs[idx] = updatedConv;
    writeStorage(STORAGE_KEYS.CONVERSATIONS, nextConvs);

    return msg;
  },

  markConversationRead(conversationId: string, userId: string): void {
    const conversations = getStoredConversations();
    const idx = conversations.findIndex((c) => c.id === conversationId);
    if (idx !== -1 && (conversations[idx].unreadBy[userId] ?? 0) > 0) {
      const nextConvs = [...conversations];
      nextConvs[idx] = {
        ...nextConvs[idx],
        unreadBy: {
          ...nextConvs[idx].unreadBy,
          [userId]: 0,
        },
      };
      writeStorage(STORAGE_KEYS.CONVERSATIONS, nextConvs);
    }

    const messages = getStoredMessages();
    let changed = false;
    const nextMessages = messages.map((m) => {
      if (m.conversationId === conversationId && !m.readBy.includes(userId)) {
        changed = true;
        return {...m, readBy: [...m.readBy, userId]};
      }
      return m;
    });
    if (changed) {
      writeStorage(STORAGE_KEYS.MESSAGES, nextMessages);
    }
  },

  getUnreadCountForUser(userId: string): number {
    return this.getConversationsForUser(userId).reduce(
      (sum, conv) => sum + (conv.unreadBy[userId] ?? 0),
      0
    );
  },

  getBlockedUsers(userId: string): string[] {
    const map = getBlockedMap();
    return Array.isArray(map[userId]) ? map[userId] : [];
  },

  isBlocked(userId: string, targetUserId: string): boolean {
    return this.getBlockedUsers(userId).includes(targetUserId);
  },

  toggleBlockUser(userId: string, targetUserId: string): boolean {
    const map = getBlockedMap();
    const current = Array.isArray(map[userId]) ? map[userId] : [];
    const exists = current.includes(targetUserId);
    const next = exists
      ? current.filter((id) => id !== targetUserId)
      : [...current, targetUserId];
    writeStorage(STORAGE_KEYS.BLOCKED_USERS, {...map, [userId]: next});
    return !exists;
  },
};
