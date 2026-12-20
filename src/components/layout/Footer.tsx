import {Container} from '@/src/components/ui/Container';
import {siteConfig} from '@/src/config/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-200 bg-white">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-500">
          <span className="font-display font-medium text-stone-800">
            {siteConfig.name}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{year}</span>
          <span aria-hidden="true">·</span>
          <span>Initial project scaffold</span>
        </div>

        <nav aria-label="Footer navigation" className="flex items-center gap-6 text-sm text-stone-600">
          {siteConfig.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
