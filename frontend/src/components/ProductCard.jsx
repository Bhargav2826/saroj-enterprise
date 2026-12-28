import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';

export default function ProductCard({ product }) {
  const mainImage = product.images?.[0]?.url || '/images/silent-genset.jpg';

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 flex flex-col">
      <div className="relative h-56 bg-slate-100 overflow-hidden">
        <img
          src={mainImage}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="bg-[#0A192F]/90 text-white text-xs font-semibold px-2.5 py-1 rounded">
            {product.category}
          </span>
          {product.isFeatured && (
            <span className="bg-orange-600 text-white text-xs font-semibold px-2 py-1 rounded inline-flex items-center gap-1">
              <Star className="w-3 h-3 fill-white" />
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-lg font-bold text-[#0A192F] group-hover:text-blue-700 transition-colors line-clamp-2">
          {product.name}
        </h3>
        <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1 leading-relaxed">
          {product.shortDescription}
        </p>

        {product.specifications?.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
            {product.specifications.slice(0, 2).map((spec, idx) => (
              <div key={idx} className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-100">
                <span className="text-slate-500 block truncate">{spec.label}</span>
                <span className="font-semibold text-slate-800 block truncate">{spec.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5">
          <Link
            to={`/products/${product.slug}`}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0A192F] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            View Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
