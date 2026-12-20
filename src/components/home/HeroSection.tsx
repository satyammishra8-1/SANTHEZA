import {ArrowDown} from 'lucide-react';
import {Container} from '@/src/components/ui/Container';
import {siteConfig} from '@/src/config/site';

export function HeroSection() {
  return (
    <section
      id="overview"
      className="border-b border-stone-200 bg-[#fafaf9] py-20 sm:py-28 lg:py-32"
    >
      <Container>
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-stone-600">
            {siteConfig.stackLabel.map((item, index) => (
              <span key={item} className="inline-flex items-center gap-2.5">
                {index > 0 && (
                  <span aria-hidden="true" className="text-stone-400">
                    ·
                  </span>
                )}
                <span>{item}</span>
              </span>
            ))}
          </div>

          <h1
            className="mt-6 font-display font-semibold tracking-tight text-stone-950 [text-wrap:balance]"
            style={{fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', lineHeight: 1.08}}
          >
            A minimal foundation for your next application.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            {siteConfig.description} This placeholder homepage keeps the initial setup
            lightweight, with no backend services, authentication, databases, or external
            integrations attached yet.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <a
              href="#structure"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafaf9]"
            >
              <span>Inspect Project Structure</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
