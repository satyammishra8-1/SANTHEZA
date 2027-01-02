import {ArrowLeft, Gift, SearchX} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useParams, useSearchParams} from 'react-router-dom';
import {FilterBar} from '@/src/components/marketplace/FilterBar';
import {MarketplaceSubnav} from '@/src/components/marketplace/MarketplaceSubnav';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Button} from '@/src/components/ui/Button';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDebouncedValue} from '@/src/hooks/useDebouncedValue';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiListing} from '@/src/types/api';
import type {
  Department,
  ProductCondition,
  Semester,
  SortOption,
} from '@/src/types/marketplace';

export function ExplorePage() {
  const {slug: routeCategorySlug} = useParams<{slug?: string}>();
  const [searchParams, setSearchParams] = useSearchParams();
  const {categories, catalogVersion} = useMarketplace();

  const currentCategory = routeCategorySlug
    ? categories.find((c) => c.slug === routeCategorySlug)
    : undefined;

  const [queryInput, setQueryInput] = useState(searchParams.get('q') ?? '');
  const lastUrlQuery = useRef(searchParams.get('q') ?? '');
  const debouncedQuery = useDebouncedValue(queryInput, 220);
  const urlQuery = searchParams.get('q') ?? '';

  useEffect(() => {
    if (urlQuery !== lastUrlQuery.current) {
      lastUrlQuery.current = urlQuery;
      setQueryInput(urlQuery);
    }
  }, [urlQuery]);

  const categorySlug =
    routeCategorySlug ?? searchParams.get('category') ?? 'all';
  const condition =
    (searchParams.get('condition') as ProductCondition | 'All') || 'All';
  const department =
    (searchParams.get('dept') as Department | 'All') || 'All';
  const rawSem = searchParams.get('sem');
  const parsedSem = rawSem ? Number(rawSem) : NaN;
  const semester: Semester | 'All' =
    Number.isInteger(parsedSem) && parsedSem >= 1 && parsedSem <= 8
      ? (parsedSem as Semester)
      : 'All';
  const freeOnly = searchParams.get('free') === 'true';
  const minPrice = searchParams.get('min') ?? '';
  const maxPrice = searchParams.get('max') ?? '';
  const sort = (searchParams.get('sort') as SortOption) || 'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [products, setProducts] = useState<ApiListing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(
    currentCategory
      ? currentCategory.name
      : freeOnly
        ? 'Free Giveaways'
        : 'Explore Marketplace'
  );

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'All' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next, {replace: true});
  }

  useEffect(() => {
    const currentParam = searchParams.get('q') ?? '';
    if (debouncedQuery.trim() !== currentParam) {
      updateParam('q', debouncedQuery.trim() || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (debouncedQuery.trim()) qs.set('q', debouncedQuery.trim());
    if (categorySlug && categorySlug !== 'all') qs.set('category', categorySlug);
    if (condition !== 'All') qs.set('condition', condition);
    if (department !== 'All') qs.set('department', department);
    if (semester !== 'All') qs.set('semester', String(semester));
    if (freeOnly) qs.set('freeOnly', 'true');
    if (minPrice.trim()) qs.set('minPrice', minPrice.trim());
    if (maxPrice.trim()) qs.set('maxPrice', maxPrice.trim());
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '18');

    setLoading(true);
    apiRequest<{
      items: ApiListing[];
      pagination: {total: number; totalPages: number};
    }>(`/api/listings?${qs.toString()}`)
      .then((res) => {
        setProducts(res.items);
        setTotal(res.pagination.total);
        setTotalPages(res.pagination.totalPages);
      })
      .catch(() => {
        setProducts([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [
    debouncedQuery,
    categorySlug,
    condition,
    department,
    semester,
    freeOnly,
    minPrice,
    maxPrice,
    sort,
    page,
    catalogVersion,
  ]);

  function handleResetFilters() {
    setQueryInput('');
    setSearchParams({}, {replace: true});
  }

  const activeFilterCount = [
    queryInput.trim().length > 0,
    !routeCategorySlug && categorySlug !== 'all',
    condition !== 'All',
    department !== 'All',
    semester !== 'All',
    freeOnly,
    Boolean(minPrice.trim()),
    Boolean(maxPrice.trim()),
  ].filter(Boolean).length;

  return (
    <>
      <MarketplaceSubnav />
      <section className="bg-[#f6f5f1] py-10 sm:py-12">
      <Container>
        <div className="mb-8 border-b border-[#ded9ce] pb-8">
          <div className="flex items-center gap-2 text-xs text-[#5d6662]">
            <Link to="/" className="hover:text-[#0e1a16] hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            {currentCategory ? (
              <>
                <Link to="/explore" className="hover:text-[#0e1a16] hover:underline">
                  Explore
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-[#0e1a16]">{currentCategory.shortName}</span>
              </>
            ) : (
              <span className="text-[#0e1a16]">Explore</span>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1
                className="font-display-serif font-medium tracking-[-0.03em] text-[#0e1a16] [text-wrap:balance]"
                style={{fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', lineHeight: 1.06}}
              >
                {currentCategory ? (
                  currentCategory.name
                ) : freeOnly ? (
                  <>
                    Campus <em className="font-normal italic text-[#14533c]">giveaways</em>
                  </>
                ) : (
                  <>
                    Explore the <em className="font-normal italic text-[#14533c]">market</em>
                  </>
                )}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#515b57] sm:text-base">
                {currentCategory
                  ? currentCategory.description
                  : 'Live listings posted by GCEM students for direct campus pickup.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => updateParam('free', freeOnly ? null : 'true')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  freeOnly
                    ? 'bg-[#a3e635] text-[#07110d]'
                    : 'border border-[#0b1812]/15 bg-white text-[#0b1812] hover:bg-[#eef4ea]'
                }`}
              >
                <Gift className="h-3.5 w-3.5" />
                Free Giveaways Only
              </button>
              {currentCategory && (
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14533c] underline underline-offset-4 hover:text-[#0e1a16]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>All categories</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        <FilterBar
          query={queryInput}
          onQueryChange={setQueryInput}
          categorySlug={categorySlug}
          onCategoryChange={(value) => updateParam('category', value)}
          condition={condition}
          onConditionChange={(value) => updateParam('condition', value)}
          department={department}
          onDepartmentChange={(value) => updateParam('dept', value)}
          semester={semester}
          onSemesterChange={(value) =>
            updateParam('sem', value === 'All' ? null : String(value))
          }
          academicOnly={false}
          onAcademicOnlyChange={() => {}}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={(value) => updateParam('min', value || null)}
          onMaxPriceChange={(value) => updateParam('max', value || null)}
          sort={sort}
          onSortChange={(value) =>
            updateParam('sort', value === 'newest' ? null : value)
          }
          recentOnly={false}
          onRecentOnlyChange={() => {}}
          categories={categories}
          hideCategorySelect={Boolean(routeCategorySlug)}
          activeFilterCount={activeFilterCount}
          onResetFilters={handleResetFilters}
          resultCount={total}
        />

        <div className="mt-9">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-[#e2e7e0] bg-white"
                />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                  >
                    Previous
                  </Button>
                  <span className="font-mono text-xs text-[#4a5d53]">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching listings"
              description="Try adjusting your filters or post what you need on the Wanted Request Board."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button onClick={handleResetFilters}>Clear all filters</Button>
                  <Link
                    to="/requests"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#14533c] px-4 text-sm font-medium text-[#14533c] hover:bg-[#eef5ec]"
                  >
                    Post a Wanted Request
                  </Link>
                </div>
              }
            />
          )}
        </div>
      </Container>
    </section>
    </>
  );
}
