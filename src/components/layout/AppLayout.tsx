import type {ReactNode} from 'react';
import {Footer} from '@/src/components/layout/Footer';
import {Header} from '@/src/components/layout/Header';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({children}: AppLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafaf9] text-stone-900">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
