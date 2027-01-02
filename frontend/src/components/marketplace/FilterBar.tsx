import {Search, SlidersHorizontal, X} from 'lucide-react';
import {useState} from 'react';
import {Button} from '@/src/components/ui/Button';
import {Modal} from '@/src/components/ui/Modal';
import {GCEM_DEPARTMENTS, SEMESTERS} from '@/src/config/constants';
import type {
  Category,
  Department,
  ProductCondition,
  Semester,
  SortOption,
} from '@/src/types/marketplace';
import {formatSemester} from '@/src/utils/format';

export const CONDITIONS: Array<ProductCondition | 'All'> = [
  'All',
  'Like New',
  'Good',
  'Fair',
  'Heavily Used',
];

interface FilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  categorySlug: string;
  onCategoryChange: (slug: string) => void;
  condition: ProductCondition | 'All';
  onConditionChange: (condition: ProductCondition | 'All') => void;
  department: Department | 'All';
  onDepartmentChange: (department: Department | 'All') => void;
  semester: Semester | 'All';
  onSemesterChange: (semester: Semester | 'All') => void;
  academicOnly: boolean;
  onAcademicOnlyChange: (value: boolean) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  recentOnly: boolean;
  onRecentOnlyChange: (value: boolean) => void;
  categories: Category[];
  hideCategorySelect?: boolean;
  activeFilterCount: number;
  onResetFilters: () => void;
  resultCount: number;
}

export function FilterBar({
  query,
  onQueryChange,
  categorySlug,
  onCategoryChange,
  condition,
  onConditionChange,
  department,
  onDepartmentChange,
  semester,
  onSemesterChange,
  academicOnly,
  onAcademicOnlyChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  sort,
  onSortChange,
  recentOnly,
  onRecentOnlyChange,
  categories,
  hideCategorySelect = false,
  activeFilterCount,
  onResetFilters,
  resultCount,
}: FilterBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filterFormBody = (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="modal-filter-condition"
          className="block text-xs font-semibold text-[#101614]"
        >
          Condition
        </label>
        <div
          id="modal-filter-condition"
          className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {CONDITIONS.map((item) => {
            const active = condition === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onConditionChange(item)}
                className={`min-h-[38px] rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0e1a16] bg-[#0e1a16] text-[#f4f1ea]'
                    : 'border-[#ded9ce] bg-[#faf8f4] text-[#101614] hover:border-[#b7b0a2]'
                }`}
              >
                {item === 'All' ? 'Any' : item}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#101614]">
          Price range (INR)
        </span>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="modal-min-price" className="block text-[11px] text-[#5d6662]">
              Minimum
            </label>
            <input
              id="modal-min-price"
              type="number"
              min={0}
              inputMode="numeric"
              value={minPrice}
              onChange={(event) => onMinPriceChange(event.target.value)}
              placeholder="₹ 0"
              className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-3 font-mono text-sm text-[#101614] placeholder:text-[#7c8581] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="modal-max-price" className="block text-[11px] text-[#5d6662]">
              Maximum
            </label>
            <input
              id="modal-max-price"
              type="number"
              min={0}
              inputMode="numeric"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(event.target.value)}
              placeholder="Any"
              className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-3 font-mono text-sm text-[#101614] placeholder:text-[#7c8581] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20 tabular-nums"
            />
          </div>
        </div>
      </div>

      <label className="flex min-h-[42px] cursor-pointer items-center justify-between rounded-md border border-[#ded9ce] bg-[#faf8f4] px-3.5 text-sm text-[#101614]">
        <span>Academic materials only</span>
        <input
          type="checkbox"
          checked={academicOnly}
          onChange={(event) => onAcademicOnlyChange(event.target.checked)}
          className="h-4 w-4 accent-[#14533c]"
        />
      </label>

      <label className="flex min-h-[42px] cursor-pointer items-center justify-between rounded-md border border-[#ded9ce] bg-[#faf8f4] px-3.5 text-sm text-[#101614]">
        <span>Posted in the last 7 days</span>
        <input
          type="checkbox"
          checked={recentOnly}
          onChange={(event) => onRecentOnlyChange(event.target.checked)}
          className="h-4 w-4 accent-[#14533c]"
        />
      </label>
    </div>
  );

  return (
    <>
      <div className="space-y-5">
        {!hideCategorySelect && (
          <div
            role="tablist"
            aria-label="Filter by category"
            className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto pb-1 md:flex"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categorySlug === 'all'}
              onClick={() => onCategoryChange('all')}
              className={`min-h-[38px] rounded-md px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categorySlug === 'all'
                  ? 'bg-[#0e1a16] text-[#f4f1ea]'
                  : 'text-[#515b57] hover:bg-[#e6e1d6] hover:text-[#0e1a16]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => {
              const active = categorySlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat.slug)}
                  className={`min-h-[38px] rounded-md px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0e1a16] text-[#f4f1ea]'
                      : 'text-[#515b57] hover:bg-[#e6e1d6] hover:text-[#0e1a16]'
                  }`}
                >
                  {cat.shortName}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-xl border border-[#ded9ce] bg-[#faf8f4] p-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64706b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search by item name, subject, or pickup point..."
              aria-label="Search marketplace listings"
              className="h-10 w-full rounded-lg bg-transparent pr-9 pl-10 text-sm text-[#101614] placeholder:text-[#727d78] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-[#64706b] hover:bg-[#ebe7de] hover:text-[#101614] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-[#e4dfd4] pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
            <Button
              variant={activeFilterCount > 0 ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setFiltersOpen(true)}
              className="h-11 flex-1 sm:flex-initial"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </Button>

            <label htmlFor="sort-select" className="sr-only">
              Sort listings
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className="hidden h-10 flex-1 rounded-md border border-[#d6d1c5] bg-white px-3 text-xs font-medium text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20 md:block md:flex-initial"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>
        </div>

        {/* Quick Department & Semester Discovery Row */}
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          <select
            aria-label="Filter by department"
            value={department}
            onChange={(event) =>
              onDepartmentChange(event.target.value as Department | 'All')
            }
            className="h-9 rounded-lg border border-[#d6d1c5] bg-white px-3 text-xs font-medium text-[#101614] focus:border-[#14533c] focus:outline-none"
          >
            <option value="All">All Departments</option>
            {GCEM_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'Other' ? 'Other Departments' : dept}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by semester"
            value={semester === 'All' ? 'All' : String(semester)}
            onChange={(event) =>
              onSemesterChange(
                event.target.value === 'All'
                  ? 'All'
                  : (Number(event.target.value) as Semester)
              )
            }
            className="h-9 rounded-lg border border-[#d6d1c5] bg-white px-3 text-xs font-medium text-[#101614] focus:border-[#14533c] focus:outline-none"
          >
            <option value="All">All Semesters</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                {formatSemester(sem)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onAcademicOnlyChange(!academicOnly)}
            aria-pressed={academicOnly}
            className={`h-9 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              academicOnly
                ? 'border-[#14533c] bg-[#14533c] text-white'
                : 'border-[#d6d1c5] bg-white text-[#2f453a] hover:border-[#14533c]'
            }`}
          >
            Academic Only
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5d6662]">
          <p className="tabular-nums">
            <span className="font-mono font-medium text-[#0e1a16]">{resultCount}</span>{' '}
            {resultCount === 1 ? 'active listing' : 'active listings'}
            {academicOnly ? ' · Academic' : ''}
            {department !== 'All' ? ` · ${department}` : ''}
            {semester !== 'All' ? ` · ${formatSemester(semester)}` : ''}
            {condition !== 'All' ? ` · ${condition}` : ''}
            {recentOnly ? ' · Last 7 days' : ''}
            {minPrice || maxPrice ? ` · ₹${minPrice || '0'}–${maxPrice || 'Any'}` : ''}
          </p>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="font-medium text-[#14533c] underline underline-offset-4 hover:text-[#0e1a16] cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Marketplace filters"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 h-full w-full bg-[#111111]/40"
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl">
            <div className="shrink-0 border-b border-[#ecebe6] px-5 pb-4 pt-3">
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#d6d5cf]" />
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#111111]">
                    Filters
                  </h2>
                  <p className="mt-0.5 text-xs text-[#68686e]">
                    Narrow your campus marketplace results.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setFiltersOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[#68686e] hover:bg-[#f6f5f1]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-5 py-5">
              <div className="mb-5 grid grid-cols-2 gap-3">
                <select
                  aria-label="Filter by department"
                  value={department}
                  onChange={(event) =>
                    onDepartmentChange(event.target.value as Department | 'All')
                  }
                  className="h-11 min-w-0 rounded-xl border border-[#ecebe6] bg-[#f6f5f1] px-3 text-xs font-medium text-[#111111]"
                >
                  <option value="All">All Departments</option>
                  {GCEM_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === 'Other' ? 'Other Departments' : dept}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by semester"
                  value={semester === 'All' ? 'All' : String(semester)}
                  onChange={(event) =>
                    onSemesterChange(
                      event.target.value === 'All'
                        ? 'All'
                        : (Number(event.target.value) as Semester)
                    )
                  }
                  className="h-11 min-w-0 rounded-xl border border-[#ecebe6] bg-[#f6f5f1] px-3 text-xs font-medium text-[#111111]"
                >
                  <option value="All">All Semesters</option>
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {formatSemester(sem)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Sort listings"
                  value={sort}
                  onChange={(event) => onSortChange(event.target.value as SortOption)}
                  className="col-span-2 h-11 rounded-xl border border-[#ecebe6] bg-[#f6f5f1] px-3 text-sm font-medium text-[#111111]"
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: Low to high</option>
                  <option value="price_desc">Price: High to low</option>
                </select>
              </div>
              {filterFormBody}
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#ecebe6] px-5 py-4">
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="min-h-11 text-sm font-medium text-[#68686e] underline underline-offset-4"
                >
                  Clear all
                </button>
              ) : (
                <span />
              )}
              <Button onClick={() => setFiltersOpen(false)}>
                Show {resultCount} {resultCount === 1 ? 'listing' : 'listings'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="hidden md:block">
        <Modal
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          title="Refine discovery"
          description="Narrow active campus listings by condition, INR budget, and recency."
        >
          {filterFormBody}
          <div className="mt-6 flex items-center justify-between border-t border-[#ded9ce] pt-4">
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-sm font-medium text-[#515b57] underline underline-offset-4 hover:text-[#0e1a16] cursor-pointer"
              >
                Clear all
              </button>
            ) : (
              <span />
            )}
            <Button onClick={() => setFiltersOpen(false)}>
              Show {resultCount} {resultCount === 1 ? 'listing' : 'listings'}
            </Button>
          </div>
        </Modal>
      </div>
    </>
  );
}
