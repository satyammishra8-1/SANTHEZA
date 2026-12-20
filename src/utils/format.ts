import type {Department, ProductCondition, Semester} from '@/src/types/marketplace';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysUntilExpiry(expiresAt: string): number {
  const expiry = new Date(expiresAt).getTime();
  const now = Date.now();
  return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleaned = phone.replace(/\D/g, '');
  const fullNumber = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function getConditionNote(condition: ProductCondition): string {
  switch (condition) {
    case 'Like New':
      return 'Minimal signs of use, fully functional';
    case 'Good':
      return 'Light wear from regular semester use';
    case 'Fair':
      return 'Visible cosmetic wear, works as intended';
    case 'Heavily Used':
      return 'Well-used item, priced accordingly';
  }
}

export function formatSemester(semester: Semester): string {
  if (semester === 1) return '1st Sem';
  if (semester === 2) return '2nd Sem';
  if (semester === 3) return '3rd Sem';
  return `${semester}th Sem`;
}

export function normalizeDepartment(raw?: string): Department | undefined {
  if (!raw) return undefined;
  const value = raw.toLowerCase();
  if (value.includes('ai') || value.includes('machine learning')) return 'AIML';
  if (value.includes('computer') || value.includes('cse') || value.includes('information science')) {
    return 'CSE';
  }
  if (value.includes('electronics') || value.includes('ece')) return 'ECE';
  if (value.includes('mechanical')) return 'Mechanical';
  if (value.includes('civil')) return 'Civil';
  return 'Other';
}

export function parseSemesterFromLabel(raw?: string): Semester | undefined {
  if (!raw) return undefined;
  const match = raw.match(/([1-8])/);
  if (!match) return undefined;
  return Number(match[1]) as Semester;
}
