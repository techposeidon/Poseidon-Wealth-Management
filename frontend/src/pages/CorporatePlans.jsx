import React from 'react'
import { Check, Briefcase, Rocket, TrendingUp, Users, Target, Building2 } from 'lucide-react'

const CorporatePlans = () => {
  const plans = [
    {
      title: 'Startup Consulting',
      icon: Rocket,
      subtitle: 'Equity-Based Advisory',
      services: [
        'Business Strategy',
        'Fundraising Preparation',
        'Financial Modeling',
        'Investor Deck Creation',
        'Go-To-Market Strategy',
        'Operational Structuring',
        'Growth Roadmaps'
      ],
      compensation: '5%–10% Equity',
      details: [
        'Stage of Business',
        'Strategic Complexity',
        'Time Commitment',
        'Resources Deployed',
        'Expected Value Creation'
      ]
    },
    {
      title: 'Mergers & Acquisitions Advisory',
      icon: Building2,
      subtitle: 'Success-Based Fee Model',
      services: [
        'Buy-Side Advisory',
        'Sell-Side Advisory',
        'Target Identification',
        'Business Valuation',
        'Deal Structuring',
        'Due Diligence Coordination',
        'Investor & Buyer Outreach',
        'Negotiation Support'
      ],
      compensation: 'Success-Based Transaction Fee',
      details: [
        'Charged upon successful completion of a transaction'
      ]
    }
  ]

  return (
    <div className="pt-[80px] min-h-screen w-full">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Corporate Division
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Plans & Fees Architecture
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Strategic Growth & Transaction Advisory for businesses at every stage of their institutional development.
          </p>
        </div>
      </header>

      {/* Plans Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {plans.map((plan, index) => {
            const IconComponent = plan.icon
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-neutral-150 p-8 sm:p-12 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all duration-300 group"
              >
                <div>
                  <div className="mb-4">
                    <IconComponent className="w-12 h-12 text-[#4D5324]" strokeWidth={1.5} />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-[#4D5324] uppercase block mb-2">
                    Corporate Program 0{index + 1}
                  </span>
                  <h3 className="font-serif text-3xl text-[#191919] mb-2">
                    {plan.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4D5324] font-semibold mb-6">
                    {plan.subtitle}
                  </p>
                  
                  <div className="h-[1px] bg-neutral-100 my-6" />

                  <h5 className="font-sans font-bold text-xs text-[#191919] uppercase tracking-wider mb-4">
                    Included Workflows:
                  </h5>
                  <ul className="space-y-3 mb-10 text-xs sm:text-sm text-neutral-600">
                    {plan.services.map((service, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check size={15} className="text-[#4D5324] shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#F6F6F2] p-6 rounded-xl border border-neutral-200">
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block mb-1">
                    Compensation Structure
                  </span>
                  <div className="font-serif text-2xl font-bold text-[#4D5324]">
                    {plan.compensation}
                  </div>
                  {plan.details.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {plan.details.map((detail, idx) => (
                        <li key={idx} className="text-[11px] text-neutral-500 flex items-start gap-2">
                          <span className="text-[#4D5324]">▸</span>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Contact CTA */}
        <div className="mt-16 bg-[#4D5324]/5 rounded-3xl p-8 sm:p-12 border border-[#4D5324]/15 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h4 className="font-sans font-bold text-[#191919] text-lg mb-2">Ready to scale your business?</h4>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Let's discuss how our corporate advisory services can help you achieve your strategic goals.
            </p>
          </div>
          <a
            href="/try-now"
            className="inline-block px-6 py-3 bg-[#4D5324] text-white rounded-full text-xs font-bold tracking-wider uppercase hover:bg-opacity-90 transition-colors flex items-center gap-1.5"
          >
            Schedule Consultation →
          </a>
        </div>
      </section>
    </div>
  )
}

export default CorporatePlans