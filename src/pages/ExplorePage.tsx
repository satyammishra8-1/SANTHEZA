import {ArrowLeft, SearchX} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useParams, useSearchParams} from 'react-router-dom';
import {FilterBar} from '@/src/components/marketplace/FilterBar';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Button} from '@/src/components/ui/Button';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDebouncedValue} from '@/src/hooks/useDebouncedValue';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {productService} from '@/src/services/productService';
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
    ? productService.getCategoryBySlug(routeCategorySlug)
    : undefined;

  const [queryInput, setQueryInput] = useState(searchParams.get('q') ?? '');
  const debouncedQuery = useDebouncedValue(queryInput, 180);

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
  const academicOnly = searchParams.get('academic') === 'true';
  const minPrice = searchParams.get('min') ?? '';
  const maxPrice = searchParams.get('max') ?? '';
  const sort = (searchParams.get('sort') as SortOption) || 'newest';
  const recentOnly = searchParams.get('recent') === 'true';

  useDocumentTitle(
    currentCategory
      ? currentCategory.name
      : academicOnly
        ? 'Academic Materials'
        : 'Explore Marketplace'
  );

  useEffect(() => {
    const paramQ = searchParams.get('q') ?? '';
    setQueryInput(paramQ);
  }, [searchParams]);

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'All' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, {replace: true});
  }

  useEffect(() => {
    const currentParam = searchParams.get('q') ?? '';
    if (debouncedQuery.trim() !== currentParam) {
      updateParam('q', debouncedQuery.trim() || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  function handleResetFilters() {
    setQueryInput('');
    setSearchParams({}, {replace: true});
  }

  const parsedMin = minPrice.trim() ? Number(minPrice) : undefined;
  const parsedMax = maxPrice.trim() ? Number(maxPrice) : undefined;

  const products = useMemo(
    () =>
      productService.filterAndSortProducts({
        query: queryInput,
        categorySlug,
        condition,
        department,
        semester,
        academicOnly,
        minPrice: parsedMin,
        maxPrice: parsedMax,
        sort,
        recentOnly,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      queryInput,
      categorySlug,
      condition,
      department,
      semester,
      academicOnly,
      parsedMin,
      parsedMax,
      sort,
      recentOnly,
      catalogVersion,
    ]
  );

  const activeFilterCount = [
    queryInput.trim().length > 0,
    !routeCategorySlug && categorySlug !== 'all',
    condition !== 'All',
    department !== 'All',
    semester !== 'All',
    academicOnly,
    Boolean(minPrice.trim()),
    Boolean(maxPrice.trim()),
    recentOnly,
  ].filter(Boolean).length;

  if (routeCategorySlug && !currentCategory) {
    return (
      <section className="py-24">
        <Container>
          <EmptyState
            icon={SearchX}
            title="Category not found"
            description="We could not find that marketplace category. Browse all active GCEM listings instead."
            action={
              <Link
                to="/explore"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#14533c] px-5 text-sm font-medium text-[#f4f1ea] hover:bg-[#0e3e2d]"
              >
                Back to Explore
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  return (
    <section className="bg-[#f6f8f4] py-12 sm:py-16">
      <Container>
        <div className="mb-10 border-b border-[#ded9ce] pb-8">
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
                ) : (
                  <>
                    Explore the <em className="font-normal italic text-[#14533c]">market</em>
                  </>
                )}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#515b57] sm:text-base">
                {currentCategory
                  ? currentCategory.description
                  : 'Curated second-hand items posted by GCEM students. Listings past their 30-day cycle automatically rotate off the active catalogue.'}
              </p>
            </div>

            {currentCategory && (
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14533c] whitespace-nowrap shrink-0 underline underline-offset-4 hover:text-[#0e1a16]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All categories</span>
              </Link>
            )}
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
          academicOnly={academicOnly}
          onAcademicOnlyChange={(value) =>
            updateParam('academic', value ? 'true' : null)
          }
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={(value) => updateParam('min', value || null)}
          onMaxPriceChange={(value) => updateParam('max', value || null)}
          sort={sort}
          onSortChange={(value) =>
            updateParam('sort', value === 'newest' ? null : value)
          }
          recentOnly={recentOnly}
          onRecentOnlyChange={(value) => updateParam('recent', value ? 'true' : null)}
          categories={categories}
          hideCategorySelect={Boolean(routeCategorySlug)}
          activeFilterCount={activeFilterCount}
          onResetFilters={handleResetFilters}
          resultCount={products.length}
        />

        <div className="mt-9">
          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching listings"
              description="Try adjusting your INR range, selecting another category, or clearing search terms to discover more active items."
              action={
                <Button onClick={handleResetFilters}>Clear all filters</Button>
              }
            />
          )}
        </div>
      </Container>
    </section>
  );
}
