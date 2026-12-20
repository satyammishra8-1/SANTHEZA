import {
  Bike,
  BookOpen,
  Bot,
  Calculator,
  Cpu,
  FileText,
  FlaskConical,
  GraduationCap,
  LampDesk,
  NotebookPen,
  Package,
  Ruler,
  type LucideIcon,
} from 'lucide-react';
import {motion} from 'motion/react';
import {Link} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {CAMPUS_COLLECTIONS} from '@/src/data/collections';
import {productService} from '@/src/services/productService';
import type {CampusCollection} from '@/src/types/marketplace';

const ICON_MAP: Record<CampusCollection['iconKey'], LucideIcon> = {
  graduation: GraduationCap,
  book: BookOpen,
  notes: NotebookPen,
  papers: FileText,
  flask: FlaskConical,
  ruler: Ruler,
  calculator: Calculator,
  cpu: Cpu,
  bot: Bot,
  lamp: LampDesk,
  bike: Bike,
  package: Package,
};

export function CategoriesSection() {
  const {catalogVersion} = useMarketplace();
  void catalogVersion;

  return (
    <section
      id="categories"
      className="scroll-mt-20 border-t border-white/[0.06] bg-[#081510] pb-16 pt-12 text-white sm:pb-20 sm:pt-16"
    >
      <Container>
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#a3e635]">
              GCEM Discovery Sections
            </p>
            <h2 className="mt-1.5 font-display-sans text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
              Browse by academic & campus category
            </h2>
          </div>
          <Link
            to="/explore"
            className="text-sm font-medium text-[#a3e635] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
          >
            View full catalogue
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {CAMPUS_COLLECTIONS.map((collection, index) => {
            const Icon = ICON_MAP[collection.iconKey];
            const count = productService.getCollectionCount(collection);
            return (
              <motion.div
                key={collection.id}
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{
                  duration: 0.35,
                  delay: (index % 6) * 0.03,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Link
                  to={collection.href}
                  title={collection.description}
                  className="group flex h-full flex-col items-center rounded-2xl border border-white/[0.09] bg-white/[0.04] p-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#a3e635]/45 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#112e21] text-[#a3e635] transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold leading-snug text-white transition-colors group-hover:text-[#a3e635]">
                    {collection.shortLabel}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#94aba0]">
                    {collection.title}
                  </p>
                  <p className="mt-auto pt-2.5 font-mono text-[11px] text-[#a3e635]/90 tabular-nums">
                    {count} {count === 1 ? 'item' : 'items'}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
