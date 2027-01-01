import {useMemo, useState} from 'react';
import {ArrowRight, Megaphone, Pin} from 'lucide-react';
import {Link} from 'react-router-dom';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Container} from '@/src/components/ui/Container';
import {GCEM_DEPARTMENTS, SEMESTERS} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {announcementService} from '@/src/services/announcementService';
import {productService} from '@/src/services/productService';
import {
  formatRelativeDate,
  formatSemester,
  normalizeDepartment,
  parseSemesterFromLabel,
} from '@/src/utils/format';

type DiscoveryTab = 'academic' | 'recent' | 'recommended';

export function CampusDiscoverySection() {
  const {user} = useAuth();
  const {catalogVersion} = useMarketplace();
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('academic');

  const userDepartment = normalizeDepartment(user?.department);
  const userSemester = parseSemesterFromLabel(user?.year);

  const {announcements, items} = useMemo(() => {
    void catalogVersion;
    const activeAnnouncements = announcementService.getActiveAnnouncements(3);
    const list =
      activeTab === 'academic'
        ? productService.getAcademicProducts(3)
        : activeTab === 'recent'
          ? productService.getRecentlyAdded(3)
          : productService.getCampusRecommendations(userDepartment, userSemester, 3);
    return {announcements: activeAnnouncements, items: list};
  }, [activeTab, catalogVersion, userDepartment, userSemester]);

  const tabMeta: Record<DiscoveryTab, {label: string; href: string; cta: string}> = {
    academic: {
      label: 'Popular Academic Materials',
      href: '/explore?academic=true',
      cta: 'Browse academic materials',
    },
    recent: {
      label: 'Recently Listed',
      href: '/explore?sort=newest',
      cta: 'View newest listings',
    },
    recommended: {
      label: 'Recommended for You',
      href: userDepartment ? `/explore?dept=${encodeURIComponent(userDepartment)}` : '/explore',
      cta: 'Explore recommendations',
    },
  };

  return (
    <section className="border-t border-[#e2e7e0] bg-white py-16 text-[#0d1712] sm:py-20">
      <Container className="space-y-14">
        {/* College Announcements */}
        {announcements.length > 0 && (
          <div>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b1812] text-[#a3e635]">
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display-sans text-lg font-bold tracking-[-0.02em] text-[#07110d] sm:text-xl">
                    GCEM Campus Announcements
                  </h2>
                  <p className="text-xs text-[#59665f]">
                    Official notices published by Santheza admins
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {announcements.map((item) => (
                <article
                  key={item.id}
                  className={`flex flex-col rounded-2xl border p-5 ${
                    item.pinned
                      ? 'border-[#14533c]/30 bg-[#f3f8f1]'
                      : 'border-[#e2e7e0] bg-[#fafcfa]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#14533c]">
                      {item.pinned && <Pin className="h-3 w-3" aria-hidden="true" />}
                      {item.category}
                    </span>
                    <span className="text-[#697870]">
                      {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display-sans text-sm font-bold text-[#07110d]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4e5b54]">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Department & Semester Quick Browse */}
        <div className="rounded-3xl border border-[#dce4d9] bg-[#f6f8f4] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="font-display-sans text-base font-bold text-[#07110d]">
                Find by department
              </h3>
              <p className="mt-1 text-xs text-[#59665f]">
                Jump straight to textbooks, notes, lab records, and kits tagged for your branch.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {GCEM_DEPARTMENTS.map((dept) => (
                  <Link
                    key={dept}
                    to={`/explore?dept=${encodeURIComponent(dept)}`}
                    className="rounded-xl border border-[#d2dad0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b1812] transition hover:border-[#14533c] hover:bg-[#0b1812] hover:text-[#a3e635]"
                  >
                    {dept === 'Other' ? 'Other Departments' : dept}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display-sans text-base font-bold text-[#07110d]">
                Find by semester
              </h3>
              <p className="mt-1 text-xs text-[#59665f]">
                Browse semester-specific study materials from 1st to 8th semester.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {SEMESTERS.map((sem) => (
                  <Link
                    key={sem}
                    to={`/explore?sem=${sem}`}
                    className="rounded-xl border border-[#d2dad0] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#0b1812] transition hover:border-[#14533c] hover:bg-[#0b1812] hover:text-[#a3e635]"
                  >
                    {formatSemester(sem)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Academic / Recent / Recommended Listings */}
        <div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Campus discovery tabs">
              {(['academic', 'recent', 'recommended'] as DiscoveryTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                    activeTab === tab
                      ? 'bg-[#0b1812] text-white'
                      : 'border border-[#d6ddd3] bg-white text-[#41534a] hover:border-[#0b1812]'
                  }`}
                >
                  {tabMeta[tab].label}
                </button>
              ))}
            </div>

            <Link
              to={tabMeta[activeTab].href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14533c] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{tabMeta[activeTab].cta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {activeTab === 'recommended' && userDepartment && (
            <p className="mt-3 text-xs text-[#59665f]">
              Tailored for <strong className="text-[#0b1812]">{userDepartment}</strong>
              {userSemester ? ` · ${formatSemester(userSemester)}` : ''} based on your GCEM profile.
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
