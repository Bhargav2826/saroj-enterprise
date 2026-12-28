import { useState } from 'react';
import toast from 'react-hot-toast';
import { Phone, Mail, MapPin, Clock, Send, MessageCircle } from 'lucide-react';
import { submitInquiry } from '../services/inquiryService';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';

export default function ContactPage() {
  usePageMeta(
    'Contact Us',
    `Get in touch with ${COMPANY_CONFIG.name} for industrial diesel generator quotations, rentals, AMC, and 24/7 technical support.`
  );

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.email.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await submitInquiry({ ...form, source: 'contact' });
      toast.success(res.message || 'Your message has been sent!');
      setForm({ customerName: '', email: '', phone: '', company: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${COMPANY_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${COMPANY_CONFIG.name}, I would like to inquire about a diesel generator.`
  )}`;

  return (
    <div className="bg-slate-50">
      {/* Header */}
      <section className="bg-[#0A192F] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
            Get In Touch
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold mt-1">
            Contact & Quote Request
          </h1>
          <p className="mt-3 text-slate-300 max-w-2xl">
            Reach our power engineering and sales team for new genset pricing, AMC proposals, or emergency rental support.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xs space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#0A192F]">
                Company Contact Details
              </h2>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Phone Numbers
                  </div>
                  <a
                    href={`tel:${COMPANY_CONFIG.phone.replace(/\s+/g, '')}`}
                    className="block font-semibold text-slate-900 hover:text-blue-700 mt-0.5"
                  >
                    {COMPANY_CONFIG.phone}
                  </a>
                  <a
                    href={`tel:${COMPANY_CONFIG.secondaryPhone.replace(/\s+/g, '')}`}
                    className="block text-sm text-slate-600 hover:text-blue-700"
                  >
                    {COMPANY_CONFIG.secondaryPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email Addresses
                  </div>
                  <a
                    href={`mailto:${COMPANY_CONFIG.email}`}
                    className="block font-semibold text-slate-900 hover:text-blue-700 mt-0.5"
                  >
                    {COMPANY_CONFIG.email}
                  </a>
                  <a
                    href={`mailto:${COMPANY_CONFIG.supportEmail}`}
                    className="block text-sm text-slate-600 hover:text-blue-700"
                  >
                    {COMPANY_CONFIG.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Office & Facility Address
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5 leading-relaxed">
                    {COMPANY_CONFIG.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Business Hours
                  </div>
                  <div className="space-y-1 text-sm">
                    {COMPANY_CONFIG.businessHours.map((item) => (
                      <div key={item.day} className="flex justify-between gap-2">
                        <span className="text-slate-600">{item.day}</span>
                        <span className="font-semibold text-slate-900">{item.hours}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-3 rounded-lg transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div
            id="quote-form"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Send an Inquiry
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F] mt-1">
              Request a Custom Power Proposal
            </h2>
            <p className="text-sm text-slate-600 mt-2 mb-6">
              Share your required kVA capacity, application sector, or service needs and our engineers will respond promptly.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                    placeholder="Enter your name"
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
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company / Organization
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
                  Message / Requirement Details *
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your kVA requirement, location, or service inquiry..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-lg transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
              </button>
            </form>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="mt-12 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <iframe
            title={`${COMPANY_CONFIG.name} Location Map`}
            src={COMPANY_CONFIG.mapEmbedUrl}
            className="w-full h-80 sm:h-96 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
