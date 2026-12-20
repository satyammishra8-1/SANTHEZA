import {Container} from '@/src/components/ui/Container';
import {siteConfig} from '@/src/config/site';

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#fafaf9]/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-8">
        <a
          href="#overview"
          className="font-display text-base font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafaf9]"
        >
          {siteConfig.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {siteConfig.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-stone-950 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafaf9]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#structure"
            className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafaf9]"
          >
            View Structure
          </a>
        </div>
      </Container>
    </header>
  );
}
