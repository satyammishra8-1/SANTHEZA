import {Container} from '@/src/components/ui/Container';
import {siteConfig} from '@/src/config/site';

export function PrinciplesSection() {
  return (
    <section id="principles" className="bg-[#fafaf9] py-16 sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl [text-wrap:balance]">
            Scaffold Scope
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600">
            This stage establishes the baseline frontend architecture and leaves room for
            subsequent milestones to be introduced cleanly.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-stone-200 pt-10 md:grid-cols-3 md:gap-8">
          {siteConfig.readinessItems.map((item) => (
            <div key={item.title}>
              <h3 className="font-display text-base font-semibold tracking-tight text-stone-900">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
