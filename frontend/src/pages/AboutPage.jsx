import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Target,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Factory,
  Gauge,
} from 'lucide-react';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';

export default function AboutPage() {
  usePageMeta(
    'About Us',
    `Learn about ${COMPANY_CONFIG.name}, our 18+ years of industrial diesel generator engineering, CPCB IV+ quality standards, and 24/7 power support.`
  );

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-[#0A192F] text-white py-16 sm:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
            About {COMPANY_CONFIG.name}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold mt-2 max-w-3xl">
            Engineering Uninterrupted Power for Industry & Infrastructure
          </h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl leading-relaxed">
            For over 18 years, {COMPANY_CONFIG.name} has delivered reliable diesel power generation systems, turnkey commissioning, and lifecycle maintenance across India.
          </p>
        </div>
      </section>

      {/* Company Introduction & History */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
            <img
              src="/images/about-facility.jpg"
              alt="Saroj Enterprise generator manufacturing and load testing facility"
              className="w-full h-80 sm:h-96 object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Our Story
            </span>
            <h2 className="font-display text-3xl font-bold text-[#0A192F] mt-1">
              Built on Precision Engineering & Field Reliability
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Founded to bridge the gap between industrial power demand and dependable backup infrastructure, {COMPANY_CONFIG.name} has grown into a trusted partner for manufacturing plants, healthcare institutions, commercial complexes, and infrastructure contractors.
            </p>
            <p className="mt-3 text-slate-600 leading-relaxed">
              From compact 5 kVA silent gensets to synchronized 2250 kVA multi-megawatt installations, we handle every stage—load assessment, acoustic engineering, AMF panel integration, statutory compliance, and 24/7 preventive maintenance.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <Factory className="w-5 h-5 text-blue-700 mb-2" />
                <div className="font-display font-bold text-[#0A192F]">Turnkey Execution</div>
                <div className="text-xs text-slate-600 mt-1">Site survey to load-bank testing</div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <Gauge className="w-5 h-5 text-orange-600 mb-2" />
                <div className="font-display font-bold text-[#0A192F]">CPCB IV+ Ready</div>
                <div className="text-xs text-slate-600 mt-1">Ultra-low emission & noise</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
            <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#0A192F]">Our Mission</h3>
            <p className="mt-3 text-slate-600 leading-relaxed">
              To deliver fuel-efficient, emission-compliant, and rugged power generation systems backed by responsive engineering support so our clients never lose productivity to grid instability.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
            <div className="w-12 h-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 mb-4">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#0A192F]">Our Vision</h3>
            <p className="mt-3 text-slate-600 leading-relaxed">
              To be India’s benchmark industrial power solutions partner—recognized for engineering integrity, clean CPCB IV+ compliance, and 99.8%+ uptime across every installed kVA.
            </p>
          </div>
        </div>
      </section>

      {/* Quality, Expertise & Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Quality & Expertise
              </span>
              <h2 className="font-display text-3xl font-bold text-[#0A192F] mt-1">
                Rigorous Testing & Acoustic Standards
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Every generator set undergoes multi-point factory inspection, resistive load-bank testing, insulation resistance checks, and sound-pressure verification before dispatch.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COMPANY_CONFIG.whyChooseUs.map((item) => (
                <div key={item.title} className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 font-display font-bold text-[#0A192F]">
                    <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
              <img
                src="/images/silent-genset.jpg"
                alt="Acoustic silent diesel generator installed outdoors"
                className="w-full h-80 object-cover"
              />
              <div className="p-5 bg-[#0A192F] text-white flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-orange-400 shrink-0" />
                <div className="text-xs text-slate-300">
                  Weatherproof powder-coated acoustic enclosures tested for continuous 24/7 operation.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Business Statistics */}
      <section className="bg-[#0A192F] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {COMPANY_CONFIG.stats.map((stat) => (
            <div key={stat.label} className="text-center sm:text-left border-l-2 border-orange-500 pl-4">
              <div className="font-display text-3xl sm:text-4xl font-extrabold">{stat.value}</div>
              <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Partner With {COMPANY_CONFIG.name} for Your Next Project
            </h2>
            <p className="text-slate-600 mt-1">
              Explore our CPCB IV+ generator lineup or schedule a technical consultation.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-[#0A192F] hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-lg transition-colors"
            >
              View Products
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-5 py-3 rounded-lg transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
