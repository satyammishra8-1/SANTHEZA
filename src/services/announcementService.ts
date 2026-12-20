import {STORAGE_KEYS} from '@/src/config/constants';
import {mockAnnouncements} from '@/src/data/announcements';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {Announcement} from '@/src/types/marketplace';

function getStoredAnnouncements(): Announcement[] {
  const stored = readStorage<Announcement[] | null>(
    STORAGE_KEYS.ANNOUNCEMENTS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, mockAnnouncements);
  return mockAnnouncements;
}

function sortAnnouncements(list: Announcement[]): Announcement[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export const announcementService = {
  getAllAnnouncements(): Announcement[] {
    return sortAnnouncements(getStoredAnnouncements());
  },

  getActiveAnnouncements(limit?: number): Announcement[] {
    const active = sortAnnouncements(
      getStoredAnnouncements().filter((item) => item.active)
    );
    return typeof limit === 'number' ? active.slice(0, limit) : active;
  },

  createAnnouncement(input: {
    title: string;
    body: string;
    category: Announcement['category'];
    pinned: boolean;
    publishedBy: string;
  }): {ok: true; announcement: Announcement} | {ok: false; error: string} {
    const title = input.title.trim();
    const body = input.body.trim();
    if (title.length < 4) {
      return {ok: false, error: 'Announcement title must be at least 4 characters.'};
    }
    if (body.length < 10) {
      return {ok: false, error: 'Please write a short message (at least 10 characters).'};
    }

    const created: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      body,
      category: input.category,
      pinned: input.pinned,
      active: true,
      publishedBy: input.publishedBy,
      createdAt: new Date().toISOString(),
    };

    const existing = getStoredAnnouncements();
    writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, [created, ...existing]);
    return {ok: true, announcement: created};
  },

  updateAnnouncement(
    id: string,
    updates: Partial<Pick<Announcement, 'title' | 'body' | 'category' | 'pinned' | 'active'>>
  ): Announcement | null {
    const existing = getStoredAnnouncements();
    const index = existing.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const updated: Announcement = {...existing[index], ...updates};
    const next = [...existing];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, next);
    return updated;
  },

  deleteAnnouncement(id: string): boolean {
    const existing = getStoredAnnouncements();
    const next = existing.filter((item) => item.id !== id);
    if (next.length === existing.length) return false;
    writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, next);
    return true;
  },
};
