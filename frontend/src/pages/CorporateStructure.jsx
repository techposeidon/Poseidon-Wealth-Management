import React from 'react'
import { Compass, FileCheck, CheckSquare, RefreshCw, Briefcase, Target, Search, Scale, Shield, Handshake, Rocket, Building2 } from 'lucide-react'

const CorporateStructure = () => {
  const structures = [
    {
      title: 'Startup Consulting Engagement',
      icon: Rocket,
      steps: [
        { 
          num: '1', 
          title: 'Discovery & Assessment', 
          desc: 'Logging operational metrics, operational runway metrics, and defining the target structural scaling parameters.'
        },
        { 
          num: '2', 
          title: 'Strategy Development', 
          desc: 'Constructing monetization models, target funding projections, equity pools, and valuation metrics schemas.'
        },
        { 
          num: '3', 
          title: 'Implementation Planning', 
          desc: 'Structuring execution milestones, pitch deck materials, and direct venture investor pipelines.'
        },
        { 
          num: '4', 
          title: 'Execution Support', 
          desc: 'Hands-on negotiation advisory, term sheet evaluations, and capitalization events management.'
        },
        { 
          num: '5', 
          title: 'Growth Monitoring', 
          desc: 'Deploying milestone audits, optimization protocols, and continuous financial health metrics validation.'
        }
      ],
      details: 'Compensation operates on strategic advisory equity allocations to optimize early-stage capital.'
    },
    {
      title: 'M&A Advisory Process',
      icon: Building2,
      steps: [
        { 
          num: '1', 
          title: 'Consultation & Needs Assessment', 
          desc: 'Defining target structural exit objectives, dynamic corporate valuations, and liquidity parameters.'
        },
        { 
          num: '2', 
          title: 'Target Identification & Evaluation', 
          desc: 'Comprehensive market research mapping, target company evaluations, and risk mitigation profiles.'
        },
        { 
          num: '3', 
          title: 'Valuation & Deal Structuring', 
          desc: 'Formulating cash-flow projection matrix models, capital structuring parameters, and draft Letter of Intent (LOI) documents.'
        },
        { 
          num: '4', 
          title: 'Due Diligence & Negotiation', 
          desc: 'Rigorous accounting, regulatory, and corporate diligence, paired with hands-on transaction terms negotiations.'
        },
        { 
          num: '5', 
          title: 'Transaction Closing & Support', 
          desc: 'Coordinating legal executions, final capital payouts, and post-merger integration planning.'
        }
      ],
      details: 'Compensations are structured on a transaction success basis, aligning advisor incentives.'
    }
  ]

  const getStepIcon = (stepNum) => {
    const icons = {
      '1': <Compass size={18} className="text-white" />,
      '2': <FileCheck size={18} className="text-white" />,
      '3': <CheckSquare size={18} className="text-white" />,
      '4': <RefreshCw size={18} className="text-white" />,
      '5': <Target size={18} className="text-white" />
    }
    return icons[stepNum] || <Compass size={18} className="text-white" />
  }

  return (
    <div className="pt-[80px] min-h-screen w-full">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Corporate Framework
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Advisory Architecture
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Our structured timeline mapping approach applied systematically across corporate growth frameworks and capitalization events.
          </p>
        </div>
      </header>

      {/* Structure Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {structures.map((structure, index) => {
            const IconComponent = structure.icon
            return (
              <div key={index}>
                <div className="flex items-center gap-3 mb-8 border-b-2 border-[#4D5324] pb-3">
                  <IconComponent className="w-8 h-8 text-[#4D5324]" strokeWidth={1.5} />
                  <h2 className="font-serif text-2xl text-[#191919] font-medium">
                    {structure.title}
                  </h2>
                </div>
                
                <div className="relative border-l border-neutral-200 pl-8 space-y-10">
                  {structure.steps.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Node circle */}
                      <span className="absolute -left-[45px] top-0 w-8 h-8 rounded-full bg-[#4D5324] text-white flex items-center justify-center font-sans font-bold text-xs shadow-md">
                        {step.num}
                      </span>
                      <div className="bg-white p-6 rounded-xl border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:border-[#4D5324]/30 transition-all duration-300">
                        <h4 className="font-sans font-bold text-sm text-[#191919] mb-1.5">{step.title}</h4>
                        <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-neutral-400 italic mt-8 text-center">
                  * {structure.details}
                </p>
              </div>
            )
          })}
        </div>

        {/* Contact CTA */}
        <div className="mt-20 bg-[#4D5324]/5 rounded-3xl p-8 sm:p-12 border border-[#4D5324]/15 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h4 className="font-sans font-bold text-[#191919] text-lg mb-2">Ready to explore corporate advisory?</h4>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Let's discuss how our structured advisory approach can support your business growth and strategic goals.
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

export default CorporateStructure