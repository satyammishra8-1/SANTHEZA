import type {SiteConfig} from '@/src/types/site';

export const siteConfig: SiteConfig = {
  name: 'App Foundation',
  description:
    'A clean React, Vite, and TypeScript workspace organized for staged feature development.',
  navLinks: [
    {label: 'Overview', href: '#overview'},
    {label: 'Structure', href: '#structure'},
    {label: 'Principles', href: '#principles'},
  ],
  stackLabel: ['React 19', 'Vite 8', 'TypeScript', 'Tailwind CSS'],
  directories: [
    {
      path: 'src/components/layout/',
      purpose: 'Shared page chrome including header, footer, and outer layout wrappers.',
    },
    {
      path: 'src/components/home/',
      purpose: 'Feature-scoped sections that compose the initial placeholder homepage.',
    },
    {
      path: 'src/components/ui/',
      purpose: 'Reusable low-level layout and interface primitives ready to expand.',
    },
    {
      path: 'src/pages/',
      purpose: 'Route-level page components separating navigation concerns from modules.',
    },
    {
      path: 'src/config/',
      purpose: 'Centralized site copy, navigation definitions, and typed constants.',
    },
    {
      path: 'src/types/',
      purpose: 'Shared TypeScript interfaces used across configuration and components.',
    },
  ],
  readinessItems: [
    {
      title: '01. Strictly Client-Side',
      description:
        'No backend routes, authentication flows, databases, or third-party integrations are configured yet.',
    },
    {
      title: '02. Predictable Boundaries',
      description:
        'Layout shells, reusable primitives, pages, and domain configuration live in dedicated directories.',
    },
    {
      title: '03. Ready for Stages',
      description:
        'Future features can be introduced into isolated folders without reworking the base entry point.',
    },
  ],
};

export const directoryTreeSnippet = `src/
├── components/
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── PrinciplesSection.tsx
│   │   └── StructureSection.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── Footer.tsx
│   │   └── Header.tsx
│   └── ui/
│       └── Container.tsx
├── config/
│   └── site.ts
├── pages/
│   └── HomePage.tsx
├── types/
│   └── site.ts
├── App.tsx
├── index.css
└── main.tsx`;
