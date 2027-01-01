import {useEffect, useState} from 'react';
import {ArrowRight, ClipboardList, Megaphone, Pin} from 'lucide-react';
import {Link} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {GCEM_DEPARTMENTS, SEMESTERS} from '@/src/config/constants';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiAnnouncement} from '@/src/types/api';
import {formatRelativeDate, formatSemester} from '@/src/utils/format';

export function CampusDiscoverySection() {
  const {catalogVersion} = useMarketplace();
  const [announcements, setAnnouncements] = useState<ApiAnnouncement[]>([]);

  useEffect(() => {
    apiRequest<{announcements: ApiAnnouncement[]}>('/api/announcements')
      .then((res) => setAnnouncements(res.announcements.slice(0, 3)))
      .catch(() => {});
  }, [catalogVersion]);

  return (
    <section className="border-t border-[#e2e7e0] bg-white py-16 text-[#0d1712] sm:py-20">
      <Container className="space-y-12">
        {announcements.length > 0 && (
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b1812] text-[#a3e635]">
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display-sans text-lg font-bold tracking-[-0.02em] text-[#07110d] sm:text-xl">
                  GCEM Campus Announcements
                </h2>
                <p className="text-xs text-[#59665f]">
                  Official notices from Santheza campus moderators
                </p>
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
                      {item.pinned && <Pin className="h-3 w-3" />}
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

        <div className="rounded-3xl border border-[#dce4d9] bg-[#f6f8f4] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="font-display-sans text-base font-bold text-[#07110d]">
                Find by department
              </h3>
              <p className="mt-1 text-xs text-[#59665f]">
                Jump straight to textbooks, notes, lab records, and kits tagged
                for your branch.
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
                Browse semester-specific study materials from 1st to 8th
                semester.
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

        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#07110d] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#a3e635] text-[#07110d]">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display-sans text-xl font-bold">
                Can’t find what you need?
              </h3>
              <p className="mt-1 text-sm text-[#a6bbb0]">
                Post on the Wanted Request Board with your budget—seniors who
                have it can message you directly.
              </p>
            </div>
          </div>
          <Link
            to="/requests"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-[#07110d] transition hover:bg-[#bef264]"
          >
            <span>Open Wanted Board</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
