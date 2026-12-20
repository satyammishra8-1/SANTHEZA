import type {Announcement} from '@/src/types/marketplace';

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann-exam-exchange',
    title: 'Semester-End Book & Notes Exchange Week',
    body: 'List your current-semester VTU textbooks, solved question banks, and lab records early so juniors can pick them up near the Central Library before exams.',
    category: 'Exam Week',
    pinned: true,
    active: true,
    publishedBy: 'Priya Menon',
    createdAt: daysAgoIso(1),
  },
  {
    id: 'ann-campus-safety',
    title: 'Meet Inside GCEM for Inspections & Payments',
    body: 'Always inspect calculators, ESP32 kits, and laptops in daylight near the Library Portico, CS Block Lobby, or Canteen Lawn before sending UPI or cash.',
    category: 'Safety',
    pinned: false,
    active: true,
    publishedBy: 'Priya Menon',
    createdAt: daysAgoIso(3),
  },
  {
    id: 'ann-robotics-swap',
    title: 'Mini-Project Components & Arduino Reuse',
    body: 'Finished your 4th or 6th semester mini-project? Help CSE, AIML, and ECE teams save budget by listing working Arduino, ESP32, and sensor kits.',
    category: 'Campus',
    pinned: false,
    active: true,
    publishedBy: 'Priya Menon',
    createdAt: daysAgoIso(6),
  },
];
