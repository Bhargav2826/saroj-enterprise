import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle, Star, MessageSquare, PlusCircle, ArrowRight, AlertCircle } from 'lucide-react';
import { fetchDashboardStats } from '../services/dashboardService';
import { usePageMeta } from '../hooks/usePageMeta';

export default function AdminDashboardPage() {
  usePageMeta('Admin Dashboard', 'Overview of generator inventory and customer inquiries.');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const res = await fetchDashboardStats();
        setData(res);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-3 text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentProducts = data?.recentProducts || [];
  const recentInquiries = data?.recentInquiries || [];

  const statCards = [
    {
      label: 'Total Products',
      value: stats.totalProducts ?? 0,
      icon: Package,
      accent: 'text-blue-700 bg-blue-50 border-blue-200',
    },
    {
      label: 'Active Products',
      value: stats.activeProducts ?? 0,
      icon: CheckCircle,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Featured Products',
      value: stats.featuredProducts ?? 0,
      icon: Star,
      accent: 'text-orange-600 bg-orange-50 border-orange-200',
    },
    {
      label: 'Total Inquiries',
      value: stats.totalInquiries ?? 0,
      sub: `${stats.newInquiries ?? 0} New`,
      icon: MessageSquare,
      accent: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time inventory and customer inquiry metrics from MongoDB.
          </p>
        </div>
        <Link
          to="/admin/products/add"
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors self-start"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </div>
                <div className="font-display text-3xl font-extrabold text-[#0A192F] mt-1">
                  {card.value}
                </div>
                {card.sub && (
                  <div className="text-xs font-semibold text-orange-600 mt-1">{card.sub}</div>
                )}
              </div>
              <div className={`w-11 h-11 rounded-lg border flex items-center justify-center ${card.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Products & Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Products */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Recent Products</h2>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              Manage All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No products added yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentProducts.map((p) => (
                <div key={p._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.images?.[0]?.url || '/images/silent-genset.jpg'}
                      alt={p.name}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{p.name}</div>
                      <div className="text-xs text-slate-500 truncate">{p.category}</div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded ${
                      p.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Inquiries */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Recent Inquiries</h2>
            <Link
              to="/admin/inquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentInquiries.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No inquiries received yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentInquiries.map((inq) => (
                <div key={inq._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {inq.customerName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {inq.productName || 'General Contact Inquiry'} • {inq.phone}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded shrink-0 ${
                      inq.status === 'New'
                        ? 'bg-orange-50 text-orange-700'
                        : inq.status === 'Contacted'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
