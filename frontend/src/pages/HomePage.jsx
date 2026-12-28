import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Wrench,
  Clock,
  CheckCircle2,
  Award,
  Fuel,
  VolumeX,
  Headphones,
  Quote,
  AlertCircle,
  PackageOpen,
} from 'lucide-react';
import { fetchFeaturedProducts } from '../services/productService';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import { useProductSync } from '../hooks/useProductSync';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

const whyIcons = [Award, Fuel, VolumeX, Headphones];
const serviceIcons = [Zap, ShieldCheck, Clock, Wrench];

export default function HomePage() {
  usePageMeta(
    'Industrial Diesel Generators & Power Solutions',
    'Saroj Enterprise supplies CPCB IV+ silent diesel generators (5 kVA – 2250 kVA), AMF panels, rentals, and 24/7 AMC services.'
  );

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeatured = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await fetchFeaturedProducts(6);
      setFeaturedProducts(res.products || []);
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Unable to load featured generators right now.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeatured(false);
  }, [loadFeatured]);

  useProductSync(() => loadFeatured(true));

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0A192F] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-generator.jpg"
            alt="Industrial silent diesel generator in power facility"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A192F] via-[#0A192F]/85 to-[#0A192F]/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-blue-950/90 border border-blue-700/60 text-blue-200 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-md mb-6">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              CPCB IV+ Compliant • ISO 9001:2015 Certified
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              Reliable Industrial Power Generation Solutions
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-300 leading-relaxed max-w-2xl">
              {COMPANY_CONFIG.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3.5 rounded-lg transition-colors shadow-sm"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold px-6 py-3.5 rounded-lg transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Company Statistics */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {COMPANY_CONFIG.stats.map((stat) => (
              <div key={stat.label} className="border-l-4 border-orange-500 pl-4 py-1">
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A192F]">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-slate-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products (Dynamic from MongoDB) */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Featured Equipment
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F] mt-1">
                Featured Diesel Generators
              </h2>
              <p className="text-slate-600 mt-2 max-w-2xl">
                High-efficiency silent DG sets engineered for continuous industrial, commercial, and critical backup applications.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 shrink-0"
            >
              View All Generators
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <ProductSkeleton count={3} />
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <PackageOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-slate-800">
                No Featured Generators Available
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Browse our complete product catalog or contact our sales team for custom kVA requirements.
              </p>
              <Link
                to="/products"
                className="mt-4 inline-flex items-center gap-2 bg-[#0A192F] text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                Browse All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Product Categories */}
      <section className="py-16 sm:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Power Range & Lineup
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F] mt-1">
              Generator Categories
            </h2>
            <p className="text-slate-600 mt-2">
              Select a category tailored to your facility load profile and operational environment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {COMPANY_CONFIG.categories.map((category, idx) => (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group p-6 bg-slate-50 hover:bg-[#0A192F] border border-slate-200 hover:border-[#0A192F] rounded-xl transition-all duration-200 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-orange-600 group-hover:text-orange-400">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0A192F] group-hover:text-white mt-1">
                    {category}
                  </h3>
                  <span className="text-xs text-slate-500 group-hover:text-slate-300 mt-1 block">
                    Explore models & specifications
                  </span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-white group-hover:bg-blue-700 border border-slate-200 group-hover:border-blue-600 flex items-center justify-center text-[#0A192F] group-hover:text-white shrink-0 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 sm:py-20 bg-[#0A192F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
                Engineering Advantage
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Why Industry Leaders Choose {COMPANY_CONFIG.name}
              </h2>
              <p className="text-slate-300 mt-4 leading-relaxed">
                From manufacturing plants and hospitals to IT parks and construction sites, our power systems are built for uninterrupted performance under demanding Indian ambient conditions.
              </p>
              <div className="mt-6 rounded-xl overflow-hidden border border-slate-800">
                <img
                  src="/images/silent-genset.jpg"
                  alt="Weatherproof acoustic silent diesel generator installation"
                  className="w-full h-56 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {COMPANY_CONFIG.whyChooseUs.map((item, idx) => {
                const Icon = whyIcons[idx % whyIcons.length];
                return (
                  <div
                    key={item.title}
                    className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 hover:border-blue-700 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-lg bg-blue-950 border border-blue-800 flex items-center justify-center text-orange-400 mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Lifecycle Support
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F] mt-1">
              Comprehensive Power Services
            </h2>
            <p className="text-slate-600 mt-2">
              End-to-end engineering, installation, preventive maintenance, and rental solutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {COMPANY_CONFIG.services.map((service, idx) => {
              const Icon = serviceIcons[idx % serviceIcons.length];
              return (
                <div
                  key={service.title}
                  className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col"
                >
                  <div className="w-11 h-11 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0A192F]">{service.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                    {service.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                    <CheckCircle2 className="w-4 h-4 text-orange-500" />
                    Certified Engineers
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Client Trust
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F] mt-1">
              What Our Clients Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMPANY_CONFIG.testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-8 h-8 text-orange-500/70 mb-3" />
                  <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200">
                  <div className="font-display font-bold text-[#0A192F]">{t.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call-to-Action Banner */}
      <section className="bg-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Need Help Sizing a Generator for Your Facility?
            </h2>
            <p className="text-blue-100 mt-2 max-w-2xl">
              Speak with our power engineering team for a free load assessment and competitive quotation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact#quote-form"
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors shadow-sm"
            >
              Request a Quote
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:${COMPANY_CONFIG.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 bg-white text-[#0A192F] hover:bg-slate-100 font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              Call {COMPANY_CONFIG.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
