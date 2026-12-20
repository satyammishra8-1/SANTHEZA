import {mockCategories} from '@/src/data/categories';
import {mockProducts} from '@/src/data/products';
import {
  EXPIRY_REMINDER_DAYS,
  LISTING_VALIDITY_DAYS,
  STORAGE_KEYS,
} from '@/src/config/constants';
import {authService} from '@/src/services/authService';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {
  CampusCollection,
  Category,
  Department,
  ListingStatus,
  PaymentMethod,
  Product,
  ProductCondition,
  ProductFilters,
  ProductMediaItem,
  SellerProfile,
  Semester,
  StudioIllustrationKey,
} from '@/src/types/marketplace';

const ACADEMIC_CATEGORY_SLUGS = new Set([
  'books-study',
  'semester-notes',
  'question-papers',
  'lab-manuals',
  'drawing-instruments',
  'engineering-equipment',
  'robotics-kits',
]);

function getStoredCategories(): Category[] {
  const stored = readStorage<Category[] | null>(STORAGE_KEYS.CATEGORIES, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    const existingSlugs = new Set(stored.map((c) => c.slug));
    const missing = mockCategories.filter((c) => !existingSlugs.has(c.slug));
    if (missing.length > 0) {
      const merged = [...stored, ...missing];
      writeStorage(STORAGE_KEYS.CATEGORIES, merged);
      return merged;
    }
    return stored;
  }
  writeStorage(STORAGE_KEYS.CATEGORIES, mockCategories);
  return mockCategories;
}

function getAllStoredProducts(): Product[] {
  const stored = readStorage<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.PRODUCTS, mockProducts);
  return mockProducts;
}

function saveProducts(products: Product[]): void {
  writeStorage(STORAGE_KEYS.PRODUCTS, products);
}

export function getEffectiveStatus(product: Product): ListingStatus {
  if (product.status === 'active') {
    if (new Date(product.expiresAt).getTime() <= Date.now()) {
      return 'expired';
    }
  }
  return product.status;
}

export function isProductActive(product: Product): boolean {
  return getEffectiveStatus(product) === 'active';
}

export function getDaysRemaining(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

const DEFAULT_ILLUSTRATION_BY_CATEGORY: Record<
  string,
  {illustration: StudioIllustrationKey; tone: string}
> = {
  'books-study': {illustration: 'drafter', tone: '#e7e4dc'},
  'engineering-equipment': {illustration: 'drafter', tone: '#e9e7e0'},
  'electronics-accessories': {illustration: 'headphones', tone: '#e5eaeb'},
  'laptops-peripherals': {illustration: 'ssd', tone: '#e4e7e9'},
  'hostel-furniture': {illustration: 'chair', tone: '#e5ebe6'},
  'cycles-accessories': {illustration: 'kettle', tone: '#ecebe6'},
  'other-essentials': {illustration: 'labcoat', tone: '#e8eceb'},
};

export interface CreateListingPayload {
  sellerId?: string;
  title: string;
  categorySlug: string;
  priceInr: number;
  originalPriceInr?: number;
  condition: ProductCondition;
  description: string;
  pickupPoint: string;
  preferredPayments: PaymentMethod[];
  negotiable: boolean;
  isAcademic?: boolean;
  department?: Department;
  semester?: Semester;
  imageDataUrl?: string;
  images?: string[];
  highlights?: string[];
}

function buildMediaItems(
  title: string,
  categorySlug: string,
  images?: string[],
  singleImage?: string
): ProductMediaItem[] {
  const combined = images && images.length > 0 ? images : singleImage ? [singleImage] : [];
  if (combined.length > 0) {
    return combined.map((src, idx) => ({
      id: `m-${Date.now()}-${idx}`,
      label: idx === 0 ? 'Primary photo' : `Photo ${idx + 1}`,
      src,
      tone: '#eaece8',
      alt: `${title} — image ${idx + 1}`,
    }));
  }
  const fallback = DEFAULT_ILLUSTRATION_BY_CATEGORY[categorySlug] ?? {
    illustration: 'ssd' as StudioIllustrationKey,
    tone: '#e8eceb',
  };
  return [
    {
      id: `m-${Date.now()}`,
      label: 'Listing preview',
      illustration: fallback.illustration,
      tone: fallback.tone,
      alt: title,
    },
  ];
}

export const productService = {
  // Categories
  getCategories(): Category[] {
    return getStoredCategories().filter((cat) => cat.active);
  },

  getAllCategories(): Category[] {
    return getStoredCategories();
  },

  getCategoryBySlug(slug: string): Category | undefined {
    return getStoredCategories().find((cat) => cat.slug === slug);
  },

  createCategory(input: {
    name: string;
    shortName: string;
    description: string;
  }): {ok: true; category: Category} | {ok: false; error: string} {
    const categories = getStoredCategories();
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug) {
      return {ok: false, error: 'Please enter a valid category name.'};
    }
    if (categories.some((c) => c.slug === slug)) {
      return {ok: false, error: 'A category with that name already exists.'};
    }
    const created: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name: input.name.trim(),
      shortName: input.shortName.trim() || input.name.trim(),
      description: input.description.trim(),
      active: true,
    };
    writeStorage(STORAGE_KEYS.CATEGORIES, [...categories, created]);
    return {ok: true, category: created};
  },

  updateCategory(
    id: string,
    updates: Partial<Pick<Category, 'name' | 'shortName' | 'description' | 'active'>>
  ): Category | null {
    const categories = getStoredCategories();
    const index = categories.findIndex((c) => c.id === id);
    if (index === -1) return null;
    const updated: Category = {
      ...categories[index],
      ...updates,
    };
    const next = [...categories];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.CATEGORIES, next);
    return updated;
  },

  toggleCategoryActive(id: string): Category | null {
    const categories = getStoredCategories();
    const target = categories.find((c) => c.id === id);
    if (!target) return null;
    return this.updateCategory(id, {active: !target.active});
  },

  // Listings
  createListing(input: CreateListingPayload): Product {
    const sellerId = input.sellerId || authService.getSessionUserId() || 'seller-ananya';
    const seller = authService.getUserById(sellerId);
    if (seller && seller.role === 'student' && seller.verificationStatus !== 'verified') {
      throw new Error('Only verified GCEM students can publish listings.');
    }

    const all = getAllStoredProducts();
    const now = new Date();
    const expires = new Date(
      now.getTime() + LISTING_VALIDITY_DAYS * 24 * 60 * 60 * 1000
    );

    const newProduct: Product = {
      id: `item-${Date.now()}`,
      title: input.title.trim(),
      categorySlug: input.categorySlug,
      description: input.description.trim(),
      priceInr: input.priceInr,
      originalPriceInr: input.originalPriceInr,
      condition: input.condition,
      status: 'active',
      sellerId,
      media: buildMediaItems(
        input.title.trim(),
        input.categorySlug,
        input.images,
        input.imageDataUrl
      ),
      highlights:
        input.highlights && input.highlights.length > 0
          ? input.highlights
          : [
              `Campus handover at ${input.pickupPoint}`,
              `Direct ${input.preferredPayments.join(' or ')} payment`,
              `${LISTING_VALIDITY_DAYS}-day active listing cycle`,
            ],
      pickupPoint: input.pickupPoint.trim(),
      preferredPayments: input.preferredPayments,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      viewsCount: 1,
      featured: true,
      negotiable: input.negotiable,
      isAcademic:
        input.isAcademic ?? ACADEMIC_CATEGORY_SLUGS.has(input.categorySlug),
      department: input.department,
      semester: input.semester,
    };

    saveProducts([newProduct, ...all]);
    return newProduct;
  },

  updateListing(
    id: string,
    updates: Partial<
      Pick<
        Product,
        | 'title'
        | 'categorySlug'
        | 'description'
        | 'priceInr'
        | 'originalPriceInr'
        | 'condition'
        | 'pickupPoint'
        | 'preferredPayments'
        | 'negotiable'
        | 'isAcademic'
        | 'department'
        | 'semester'
        | 'media'
        | 'highlights'
      >
    >
  ): Product | null {
    const all = getAllStoredProducts();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const updated: Product = {
      ...all[index],
      ...updates,
    };
    const next = [...all];
    next[index] = updated;
    saveProducts(next);
    return updated;
  },

  deleteListing(id: string): boolean {
    const all = getAllStoredProducts();
    const next = all.filter((p) => p.id !== id);
    if (next.length === all.length) return false;
    saveProducts(next);
    return true;
  },

  markListingSold(id: string): Product | null {
    const all = getAllStoredProducts();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const current = all[index];
    if (current.status === 'sold') return current;
    const updated: Product = {
      ...current,
      status: 'sold',
      soldAt: new Date().toISOString(),
    };
    const next = [...all];
    next[index] = updated;
    saveProducts(next);
    authService.incrementListingsSold(current.sellerId);
    return updated;
  },

  renewListing(id: string): Product | null {
    const all = getAllStoredProducts();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const expires = new Date(
      Date.now() + LISTING_VALIDITY_DAYS * 24 * 60 * 60 * 1000
    );
    const updated: Product = {
      ...all[index],
      status: 'active',
      createdAt: all[index].createdAt,
      expiresAt: expires.toISOString(),
      removedReason: undefined,
    };
    const next = [...all];
    next[index] = updated;
    saveProducts(next);
    return updated;
  },

  removeListingAdmin(id: string, reason: string): Product | null {
    const all = getAllStoredProducts();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const updated: Product = {
      ...all[index],
      status: 'removed',
      removedReason: reason.trim(),
    };
    const next = [...all];
    next[index] = updated;
    saveProducts(next);
    return updated;
  },

  restoreListingAdmin(id: string): Product | null {
    const all = getAllStoredProducts();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const item = all[index];
    const stillValid = new Date(item.expiresAt).getTime() > Date.now();
    const expires = stillValid
      ? item.expiresAt
      : new Date(Date.now() + LISTING_VALIDITY_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const updated: Product = {
      ...item,
      status: 'active',
      expiresAt: expires,
      removedReason: undefined,
    };
    const next = [...all];
    next[index] = updated;
    saveProducts(next);
    return updated;
  },

  getAllProductsForAdmin(): Product[] {
    return getAllStoredProducts().map((p) => ({
      ...p,
      status: getEffectiveStatus(p),
    }));
  },

  getSellerProducts(sellerId: string): Product[] {
    return getAllStoredProducts()
      .filter((p) => p.sellerId === sellerId)
      .map((p) => ({
        ...p,
        status: getEffectiveStatus(p),
      }))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  getExpiringSoonProducts(sellerId: string): Product[] {
    return this.getSellerProducts(sellerId).filter((p) => {
      if (p.status !== 'active') return false;
      const days = getDaysRemaining(p.expiresAt);
      return days > 0 && days <= EXPIRY_REMINDER_DAYS;
    });
  },

  getActiveProducts(): Product[] {
    const activeSlugs = new Set(this.getCategories().map((c) => c.slug));
    return getAllStoredProducts().filter((product) => {
      if (!isProductActive(product)) return false;
      if (!activeSlugs.has(product.categorySlug)) return false;
      const seller = authService.getUserById(product.sellerId);
      if (seller && seller.accountStatus === 'suspended') return false;
      return true;
    });
  },

  getProductById(id: string): Product | undefined {
    const found = getAllStoredProducts().find((item) => item.id === id);
    if (!found) return undefined;
    return {
      ...found,
      status: getEffectiveStatus(found),
    };
  },

  getSellerById(sellerId: string): SellerProfile | undefined {
    return authService.getPublicSellerById(sellerId);
  },

  getCategoryCounts(): Record<string, number> {
    const active = this.getActiveProducts();
    const counts: Record<string, number> = {};
    for (const item of active) {
      counts[item.categorySlug] = (counts[item.categorySlug] ?? 0) + 1;
    }
    return counts;
  },

  getAllCategoryCounts(): Record<string, number> {
    const all = this.getAllProductsForAdmin().filter((p) => p.status === 'active');
    const counts: Record<string, number> = {};
    for (const item of all) {
      counts[item.categorySlug] = (counts[item.categorySlug] ?? 0) + 1;
    }
    return counts;
  },

  getFeaturedProducts(limit = 6): Product[] {
    return this.getActiveProducts()
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, limit);
  },

  getRecentlyAdded(limit = 4): Product[] {
    return this.getActiveProducts()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  },

  isAcademicProduct(product: Product): boolean {
    return (
      Boolean(product.isAcademic) ||
      ACADEMIC_CATEGORY_SLUGS.has(product.categorySlug)
    );
  },

  getAcademicProducts(limit = 6): Product[] {
    return this.getActiveProducts()
      .filter((item) => this.isAcademicProduct(item))
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, limit);
  },

  getCampusRecommendations(
    department?: Department,
    semester?: Semester,
    limit = 3
  ): Product[] {
    const active = this.getActiveProducts();
    if (!department && !semester) {
      return active
        .filter((item) => this.isAcademicProduct(item) || item.featured)
        .sort((a, b) => b.viewsCount - a.viewsCount)
        .slice(0, limit);
    }

    const scored = active.map((item) => {
      let score = item.viewsCount * 0.01;
      if (department && item.department === department) score += 10;
      if (semester && item.semester === semester) score += 6;
      if (this.isAcademicProduct(item)) score += 2;
      return {item, score};
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((entry) => entry.item);
  },

  getCollectionCount(collection: CampusCollection): number {
    const active = this.getActiveProducts();
    if (collection.academicOnly) {
      return active.filter((item) => this.isAcademicProduct(item)).length;
    }
    if (collection.categorySlug) {
      return active.filter((item) => item.categorySlug === collection.categorySlug).length;
    }
    return active.length;
  },

  getRelatedProducts(product: Product, limit = 3): Product[] {
    const active = this.getActiveProducts().filter(
      (item) => item.id !== product.id
    );
    const sameCategory = active.filter(
      (item) => item.categorySlug === product.categorySlug
    );
    const fallback = active.filter(
      (item) => item.categorySlug !== product.categorySlug
    );
    return [...sameCategory, ...fallback].slice(0, limit);
  },

  filterAndSortProducts(filters: ProductFilters): Product[] {
    let results = this.getActiveProducts();

    const query = filters.query?.trim().toLowerCase();
    if (query) {
      results = results.filter((item) => {
        const category = this.getCategoryBySlug(item.categorySlug);
        return (
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.pickupPoint.toLowerCase().includes(query) ||
          (item.department?.toLowerCase().includes(query) ?? false) ||
          (category?.name.toLowerCase().includes(query) ?? false)
        );
      });
    }

    if (filters.academicOnly) {
      results = results.filter((item) => this.isAcademicProduct(item));
    }

    if (filters.categorySlug && filters.categorySlug !== 'all') {
      results = results.filter(
        (item) => item.categorySlug === filters.categorySlug
      );
    }

    if (filters.department && filters.department !== 'All') {
      results = results.filter((item) => item.department === filters.department);
    }

    if (filters.semester && filters.semester !== 'All') {
      results = results.filter((item) => item.semester === filters.semester);
    }

    if (filters.condition && filters.condition !== 'All') {
      results = results.filter((item) => item.condition === filters.condition);
    }

    if (
      typeof filters.minPrice === 'number' &&
      Number.isFinite(filters.minPrice) &&
      filters.minPrice >= 0
    ) {
      results = results.filter((item) => item.priceInr >= filters.minPrice!);
    }

    if (
      typeof filters.maxPrice === 'number' &&
      Number.isFinite(filters.maxPrice) &&
      filters.maxPrice > 0
    ) {
      results = results.filter((item) => item.priceInr <= filters.maxPrice!);
    }

    if (filters.recentOnly) {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      results = results.filter(
        (item) => new Date(item.createdAt).getTime() >= sevenDaysAgo
      );
    }

    const sort = filters.sort ?? 'newest';
    results = [...results].sort((a, b) => {
      if (sort === 'price_asc') return a.priceInr - b.priceInr;
      if (sort === 'price_desc') return b.priceInr - a.priceInr;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return results;
  },
};
