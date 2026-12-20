import {STORAGE_KEYS} from '@/src/config/constants';
import {readStorage, writeStorage} from '@/src/services/storage';

export const wishlistService = {
  getIds(): string[] {
    const raw = readStorage<string[]>(STORAGE_KEYS.WISHLIST, []);
    return Array.isArray(raw) ? raw : [];
  },

  saveIds(ids: string[]): void {
    writeStorage(STORAGE_KEYS.WISHLIST, ids);
  },

  toggle(productId: string): {ids: string[]; added: boolean} {
    const current = this.getIds();
    const exists = current.includes(productId);
    const updated = exists
      ? current.filter((id) => id !== productId)
      : [productId, ...current];
    this.saveIds(updated);
    return {ids: updated, added: !exists};
  },
};
