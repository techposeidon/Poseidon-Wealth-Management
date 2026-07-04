import React from 'react';
import { Check, ShieldCheck, Play, Briefcase, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Pricing = () => {
  const navigate = useNavigate();

  return (
    <section className="w-full bg-[#F6F6F2] py-24 px-6 border-b border-[#E5E5E5]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Our Divisions
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#191919] leading-tight mb-4">
            Plans That Fit Your Needs
          </h2>
          <p className="font-sans text-sm text-neutral-500 max-w-2xl mx-auto">
            Choose between our retail wealth management or corporate advisory services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Retail Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-10 shadow-sm hover:shadow-lg transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                <span className="text-2xl">🏦</span>
              </div>
              <span className="text-xs font-bold text-accent uppercase tracking-wider">Retail</span>
            </div>
            <h3 className="font-serif text-2xl text-[#191919] mb-3">Wealth Management</h3>
            <p className="text-sm text-neutral-500 leading-relaxed mb-6">
              Comprehensive financial planning and portfolio management for individuals and families.
            </p>
            <div className="space-y-3 mb-8">
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>2% annual advisory fee on AUA</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>Comprehensive financial planning</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>Quarterly portfolio reviews</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/retail/features')}
              className="w-full py-3 bg-accent text-white rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-colors flex items-center justify-center gap-2 group-hover:shadow-md"
            >
              Explore Retail <Play size={16} />
            </button>
          </div>

          {/* Corporate Card */}
          <div className="bg-white rounded-2xl border-2 border-accent/30 p-8 sm:p-10 shadow-sm hover:shadow-lg transition-all duration-300 group relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl">
              RECOMMENDED
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                <span className="text-2xl">🏢</span>
              </div>
              <span className="text-xs font-bold text-accent uppercase tracking-wider">Corporate</span>
            </div>
            <h3 className="font-serif text-2xl text-[#191919] mb-3">Strategic Advisory</h3>
            <p className="text-sm text-neutral-500 leading-relaxed mb-6">
              Corporate consulting, M&A advisory, and strategic growth planning for businesses.
            </p>
            <div className="space-y-3 mb-8">
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>Success-based fee models</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>M&A and transaction advisory</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-neutral-600">
                <Check size={16} className="text-accent shrink-0 mt-0.5" />
                <span>Strategic growth consulting</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/corporate/structure')}
              className="w-full py-3 bg-accent text-white rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-colors flex items-center justify-center gap-2 group-hover:shadow-md"
            >
              Explore Corporate <Briefcase size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;