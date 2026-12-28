import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  Send,
  Phone,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { fetchProductBySlug } from '../services/productService';
import { submitInquiry } from '../services/inquiryService';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import { useProductSync } from '../hooks/useProductSync';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { slug } = useParams();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    product?.name || 'Product Details',
    product?.shortDescription || 'View generator technical specifications and request a quote.'
  );

  const loadProduct = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setActiveImageIndex(0);
      }
      setError('');
      const res = await fetchProductBySlug(slug);
      setProduct(res.product);
      setRelatedProducts(res.relatedProducts || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadProduct]);

  useProductSync(() => loadProduct(true));

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.email.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error('Please fill in all required inquiry fields.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await submitInquiry({
        ...form,
        productId: product._id,
        source: 'product',
      });
      toast.success(res.message || 'Inquiry submitted successfully!');
      setForm({ customerName: '', email: '', phone: '', company: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-pulse">
        <div className="h-5 w-40 bg-slate-200 rounded mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="h-96 bg-slate-200 rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-24 bg-slate-200 rounded w-full" />
            <div className="h-12 bg-slate-200 rounded w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold text-slate-900">Product Not Found</h1>
        <p className="text-slate-600 mt-2">{error || 'The requested generator could not be found.'}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 bg-[#0A192F] text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '/images/silent-genset.jpg' }];
  const activeImage = images[activeImageIndex]?.url || images[0].url;

  return (
    <div className="bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Products
        </Link>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          {/* Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.publicId || idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      idx === activeImageIndex
                        ? 'border-orange-600 ring-2 ring-orange-200'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Summary */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center gap-2">
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">
                {product.category}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A192F] mt-4">
              {product.name}
            </h1>

            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {product.shortDescription}
            </p>

            <div className="mt-5 pt-5 border-t border-slate-200">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">
                Overview
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {product.features?.length > 0 && (
              <div className="mt-6">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 mb-3">
                  Key Features
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <a
                href="#inquiry-form"
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Request Quote / Inquire Now
              </a>
              <a
                href={`tel:${COMPANY_CONFIG.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 bg-[#0A192F] hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call Sales
              </a>
            </div>
          </div>
        </div>

        {/* Technical Specifications & Inquiry Form */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Technical Specifications */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#0A192F] mb-5">
              Technical Specifications
            </h2>
            {product.specifications?.length > 0 ? (
              <div className="overflow-hidden border border-slate-200 rounded-lg">
                <table className="w-full text-sm text-left">
                  <tbody className="divide-y divide-slate-200">
                    {product.specifications.map((spec, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                        <th className="px-4 py-3 font-semibold text-slate-700 w-1/2">
                          {spec.label}
                        </th>
                        <td className="px-4 py-3 text-slate-900 font-medium">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Contact our engineering team for detailed specification sheets and GA drawings for this model.
              </p>
            )}
          </div>

          {/* Product Inquiry Form */}
          <div
            id="inquiry-form"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Direct Quotation
            </span>
            <h2 className="font-display text-2xl font-bold text-[#0A192F] mt-1">
              Inquire About {product.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1 mb-6">
              Submit your contact details and our power engineering team will send pricing and lead-time details.
            </p>

            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="Rajesh Sharma"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98260 XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message / Site Requirements *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={`I would like a quote for ${product.name}...`}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Inquiry...' : 'Submit Product Inquiry'}
              </button>
            </form>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F] mb-6">
              Related Generators
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
