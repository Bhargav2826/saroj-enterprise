import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Eye, Trash2, X, Mail, Phone, Building2, MessageSquare } from 'lucide-react';
import {
  fetchInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../services/inquiryService';
import { usePageMeta } from '../hooks/usePageMeta';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_OPTIONS = ['New', 'Contacted', 'Completed'];

export default function AdminInquiriesPage() {
  usePageMeta('Manage Inquiries', 'View and manage customer generator inquiries.');

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadInquiries = useCallback(async () => {
    try {
      setLoading(true);
      const params = { limit: 50 };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      const res = await fetchInquiries(params);
      setInquiries(res.inquiries || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await updateInquiryStatus(id, newStatus);
      toast.success(res.message || `Status updated to ${newStatus}`);
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
      );
      if (selectedInquiry?._id === id) {
        setSelectedInquiry((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteInquiry(deleteTarget._id);
      toast.success('Inquiry deleted.');
      setDeleteTarget(null);
      if (selectedInquiry?._id === deleteTarget._id) {
        setSelectedInquiry(null);
      }
      loadInquiries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
          Customer Inquiries
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Track product quote requests and general contact leads.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchQuery(searchInput);
          }}
          className="relative flex-1"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (e.target.value === '') setSearchQuery('');
            }}
            placeholder="Search by customer name, email, phone, or product..."
            className="w-full pl-10 pr-20 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#0A192F] text-white text-xs font-semibold px-3 py-1 rounded-md"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading inquiries...</div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-slate-800">No Inquiries Found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Customer inquiries submitted from the website will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-5 py-3.5 font-semibold">Contact</th>
                  <th className="px-5 py-3.5 font-semibold">Product / Source</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inq) => (
                  <tr key={inq._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{inq.customerName}</div>
                      {inq.company && (
                        <div className="text-xs text-slate-500">{inq.company}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-900">{inq.phone}</div>
                      <div className="text-xs text-slate-500">{inq.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800 font-medium max-w-xs truncate">
                        {inq.productName || 'General Contact Form'}
                      </div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        {inq.source}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border focus:outline-none ${
                          inq.status === 'New'
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : inq.status === 'Contacted'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inq)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Details Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                  Inquiry Details
                </span>
                <h3 className="font-display text-xl font-bold text-[#0A192F]">
                  {selectedInquiry.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-blue-700" />
                <span>{selectedInquiry.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-blue-700" />
                <span>{selectedInquiry.email}</span>
              </div>
              {selectedInquiry.company && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Building2 className="w-4 h-4 text-blue-700" />
                  <span>{selectedInquiry.company}</span>
                </div>
              )}
              {selectedInquiry.productName && (
                <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-xs font-semibold text-blue-800">
                  Product: {selectedInquiry.productName}
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Message</div>
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {selectedInquiry.message}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Status:</span>
                <select
                  value={selectedInquiry.status}
                  onChange={(e) => handleStatusChange(selectedInquiry._id, e.target.value)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-4 py-2 text-sm font-semibold bg-[#0A192F] text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Inquiry"
        message={`Are you sure you want to delete the inquiry from "${deleteTarget?.customerName}"?`}
        confirmLabel="Delete Inquiry"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
