import React from 'react'
import { ShieldCheck, Check } from 'lucide-react'

const RetailPlanFees = () => {
  return (
    <div className="pt-[80px] min-h-screen w-full">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Retail Fees Alignment
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Plan | Fees | Work
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            At Poseidon Wealth Planners, we believe our success should be explicitly and unconditionally aligned with our clients' success.
          </p>
        </div>
      </header>

      {/* Fee Section */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        {/* Annual Rate Display */}
        <div className="bg-white border-2 border-[#4D5324] rounded-3xl p-10 sm:p-16 text-center max-w-2xl mx-auto mb-16 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#4D5324]" />
          <h3 className="font-sans font-bold text-[#4D5324] text-sm uppercase tracking-[0.15em] mb-4">
            Annual Advisory Fee
          </h3>
          <div className="font-serif text-7xl sm:text-8xl font-bold text-[#191919] tracking-tight mb-2">
            2%
          </div>
          <p className="font-sans text-neutral-500 font-medium text-sm sm:text-base">
            per annum of Assets Under Advisory (AUA)
          </p>
          <div className="mt-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4D5324]/5 text-[#4D5324] text-xs font-semibold">
            <ShieldCheck size={14} /> Full Custody Integrity
          </div>
        </div>

        {/* Service Lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-sm">
            <h4 className="font-sans font-bold text-sm text-[#191919] uppercase tracking-wider mb-6 pb-2 border-b border-neutral-100">
              Included in standard retainer:
            </h4>
            <ul className="space-y-4">
              {[
                'Comprehensive Financial Planning Integration',
                'Strategic Portfolio Allocation Construction',
                'Direct Asset & Equities Risk Assessments',
                'Continual Capital Monitoring Protocols'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-neutral-600">
                  <Check size={16} className="text-[#4D5324] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-sm">
            <h4 className="font-sans font-bold text-sm text-[#191919] uppercase tracking-wider mb-6 pb-2 border-b border-neutral-100">
              Specialized Premium Add-ons:
            </h4>
            <ul className="space-y-4">
              {[
                'Quarterly Performance Auditing Reports',
                'Discrete Metal and Commodities Allocation Checks',
                'Goal-Based Future Capitalization Mapping',
                'Continual Dynamic Advisory Access'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-neutral-600">
                  <Check size={16} className="text-[#4D5324] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Special Disclosures */}
        <div className="bg-white border-l-4 border-[#4D5324] p-6 rounded-r-xl shadow-sm mb-16">
          <h4 className="font-sans font-bold text-[#191919] text-sm mb-2">Performance-Based Mandates</h4>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
            For select high-conviction mandates, an additional, strictly defined performance-linked fee structure may apply if portfolio returns exceed predetermined, compliant hurdles.
          </p>
        </div>

        {/* Suitability */}
        <div className="bg-[#191919] text-white p-8 sm:p-12 rounded-2xl text-center">
          <h4 className="font-serif text-lg text-[#4D5324] font-semibold mb-6">Designed Specifically For:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-xs sm:text-sm font-medium">
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• High Earner Professionals</div>
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• HNIs & UHNI Families</div>
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• Business Founders</div>
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• Strategic Corporates</div>
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• Capital Preservation Lists</div>
            <div className="p-4 bg-[#222222] rounded-xl border border-neutral-800">• Non-Resident Indians (NRIs)</div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default RetailPlanFees