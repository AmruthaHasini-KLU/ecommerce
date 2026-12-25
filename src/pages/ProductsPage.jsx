import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useProducts } from '../hooks/useProducts';
import { useDebounce } from '../hooks/useDebounce';
import { formatCurrency } from '../utils/formatters';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/common/Button';

const ITEMS_PER_PAGE = 9;
const MAX_PRICE_LIMIT = 120000;

export default function ProductsPage() {
  const { products, isLoadingProducts } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT);
  const [minRating, setMinRating] = useState(0);
  const [onlyDeals, setOnlyDeals] = useState(searchParams.get('deal') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchText(searchParams.get('q') || '');
    setSortBy(searchParams.get('sort') || 'featured');
    setOnlyDeals(searchParams.get('deal') === 'true');
    setCurrentPage(1);
  }, [searchParams]);

  const { debouncedValue: debouncedSearch, isPending: isSearchPending } = useDebounce(
    searchText,
    450
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, debouncedSearch, maxPrice, minRating, onlyDeals, sortBy]);

  const filteredProducts = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (onlyDeals && !product.flashDeal) return false;
      if (product.price > maxPrice) return false;
      if (product.rating < minRating) return false;
      if (query) {
        const hay = `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'popular':
        sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
        break;
    }

    return sorted;
  }, [products, selectedCategory, onlyDeals, maxPrice, minRating, debouncedSearch, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const categoryCounts = useMemo(() => {
    const map = { All: products.length };
    CATEGORIES.forEach((cat) => {
      map[cat.id] = products.filter((p) => p.category === cat.id).length;
    });
    return map;
  }, [products]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchText('');
    setMaxPrice(MAX_PRICE_LIMIT);
    setMinRating(0);
    setOnlyDeals(false);
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    Boolean(searchText.trim()) ||
    maxPrice < MAX_PRICE_LIMIT ||
    minRating > 0 ||
    onlyDeals;

  return (
    <section className="page-section">
      <div className="container">
        <div className="catalog-layout">
          {/* Left Filter Sidebar */}
          <aside className="filters-panel" aria-label="Product filters">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.96rem' }}>
                <Filter size={16} color="var(--brand-blue)" /> Filters
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  style={{ border: 'none', background: 'transparent', color: 'var(--brand-blue)', fontWeight: 700, fontSize: '0.76rem', cursor: 'pointer' }}
                >
                  CLEAR ALL
                </button>
              )}
            </div>

            <div className="filter-group">
              <div className="filter-title">Departments</div>
              {['All', ...CATEGORIES.map((c) => c.id)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-option ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span>{cat}</span>
                  <span style={{ fontSize: '0.76rem', opacity: 0.7 }}>{categoryCounts[cat] ?? 0}</span>
                </button>
              ))}
            </div>

            <div className="filter-group">
              <div className="filter-title">
                Price: <span style={{ color: 'var(--brand-blue)' }}>Up to {formatCurrency(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={MAX_PRICE_LIMIT}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="range-input"
                aria-label="Maximum price"
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                <span>₹1,000</span>
                <span>₹1,20,000</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                {[3000, 10000, 25000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMaxPrice(val)}
                    style={{
                      fontSize: '0.7rem',
                      padding: '3px 7px',
                      borderRadius: 3,
                      border: '1px solid var(--border-strong)',
                      background: maxPrice === val ? 'var(--brand-blue-soft)' : '#fff',
                      color: maxPrice === val ? 'var(--brand-blue)' : 'var(--text-secondary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Under {formatCurrency(val)}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-title">Customer Rating</div>
              {[0, 4, 4.5, 4.8].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  className={`filter-option ${minRating === rating ? 'active' : ''}`}
                  onClick={() => setMinRating(rating)}
                >
                  <span>{rating === 0 ? 'All Ratings' : `${rating}★ & above`}</span>
                </button>
              ))}
            </div>

            <div className="filter-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyDeals}
                  onChange={(e) => setOnlyDeals(e.target.checked)}
                />
                Today&apos;s Deals Only
              </label>
            </div>
          </aside>

          {/* Main Results Column */}
          <div>
            <div className="catalog-toolbar">
              <div>
                <h1 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {onlyDeals
                    ? "Today's Flash Deals"
                    : selectedCategory === 'All'
                    ? 'All Products'
                    : selectedCategory}
                </h1>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Showing {paginatedProducts.length} of {filteredProducts.length} results
                  {isSearchPending ? ' · updating…' : ''}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <div className="catalog-search-input">
                  <Search size={15} color="#6B7280" />
                  <input
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search products, brands…"
                    aria-label="Filter catalog"
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setSearchText('')}
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <label htmlFor="sort-select" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Sort:
                  </label>
                  <select
                    id="sort-select"
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="featured">Relevance</option>
                    <option value="popular">Popularity</option>
                    <option value="rating">Customer Rating</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="active-filters-row">
                {selectedCategory !== 'All' && (
                  <span className="filter-chip">
                    {selectedCategory}
                    <button type="button" onClick={() => setSelectedCategory('All')} aria-label="Remove category filter">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {searchText.trim() && (
                  <span className="filter-chip">
                    &ldquo;{searchText.trim()}&rdquo;
                    <button type="button" onClick={() => setSearchText('')} aria-label="Remove search filter">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {maxPrice < MAX_PRICE_LIMIT && (
                  <span className="filter-chip">
                    Under {formatCurrency(maxPrice)}
                    <button type="button" onClick={() => setMaxPrice(MAX_PRICE_LIMIT)} aria-label="Remove price filter">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {minRating > 0 && (
                  <span className="filter-chip">
                    {minRating}★+
                    <button type="button" onClick={() => setMinRating(0)} aria-label="Remove rating filter">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {onlyDeals && (
                  <span className="filter-chip">
                    Flash Deals
                    <button type="button" onClick={() => setOnlyDeals(false)} aria-label="Remove deals filter">
                      <X size={12} />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.74rem' }}
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>
            )}

            <ProductGrid
              products={paginatedProducts}
              loading={isLoadingProducts}
              columns={3}
              skeletonCount={6}
              emptyAction={
                <Button variant="primary" onClick={handleResetFilters}>
                  Clear All Filters
                </Button>
              }
            />

            {totalPages > 1 && (
              <div className="pagination-bar" role="navigation" aria-label="Pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => p - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const page = idx + 1;
                  return (
                    <button
                      key={page}
                      type="button"
                      className={`page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => p + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
