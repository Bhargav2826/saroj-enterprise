import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, AlertCircle, PackageOpen, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { fetchProducts } from '../services/productService';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import { useProductSync } from '../hooks/useProductSync';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

export default function ProductsPage() {
  usePageMeta(
    'Diesel Generators & Power Products',
    'Browse CPCB IV+ silent diesel generators, industrial high-kVA gensets, compact sets, and AMF panels from Saroj Enterprise.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', ...COMPANY_CONFIG.categories]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setSelectedCategory(paramCat);
    setPage(1);
  }, [searchParams]);

  const loadProducts = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const params = { page, limit: 9 };
      if (selectedCategory && selectedCategory !== 'All') {
        params.category = selectedCategory;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      const res = await fetchProducts(params);
      setProducts(res.products || []);
      setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });

      const mergedCategories = Array.from(
        new Set(['All', ...COMPANY_CONFIG.categories, ...(res.categories || [])])
      );
      setCategories(mergedCategories);
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Failed to load products. Please try again.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, selectedCategory, searchQuery]);

  useEffect(() => {
    loadProducts(false);
  }, [loadProducts]);

  useProductSync(() => loadProducts(true));

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setPage(1);
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    handleCategoryChange('All');
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0A192F] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
            Product Catalog
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold mt-1">
            Industrial Generators & Power Systems
          </h1>
          <p className="mt-3 text-slate-300 max-w-2xl">
            Explore our range of CPCB IV+ compliant silent diesel generators, high-capacity industrial units, and synchronizing panels.
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="bg-white border-b border-slate-200 sticky top-[108px] z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === '') {
                  setSearchQuery('');
                  setPage(1);
                }
              }}
              placeholder="Search generators by name or kVA..."
              className="w-full pl-10 pr-24 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#0A192F] hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-md transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <Filter className="w-4 h-4 text-slate-500 shrink-0 mr-1" />
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!loading && !error && (
          <div className="mb-6 flex items-center justify-between text-sm text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{products.length}</strong> of{' '}
              <strong className="text-slate-900">{pagination.total}</strong> products
              {selectedCategory !== 'All' && (
                <>
                  {' '}
                  in <strong className="text-blue-700">{selectedCategory}</strong>
                </>
              )}
            </span>
            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <ProductSkeleton count={6} />
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-xl p-10 text-center max-w-lg mx-auto">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Unable to Load Products
            </h2>
            <p className="text-sm text-slate-600 mt-2">{error}</p>
            <button
              type="button"
              onClick={loadProducts}
              className="mt-5 inline-flex items-center gap-2 bg-[#0A192F] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-lg mx-auto">
            <PackageOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-slate-900">No Products Found</h2>
            <p className="text-sm text-slate-600 mt-2">
              {searchQuery || selectedCategory !== 'All'
                ? 'No generators match your current search or category filter.'
                : 'Products are currently being updated. Please check back shortly or contact our sales team.'}
            </p>
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <span className="px-4 py-2 text-sm font-semibold text-slate-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
