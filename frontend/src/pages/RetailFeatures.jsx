import React from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  ClipboardCheck, 
  RefreshCw, 
  Flag, 
  Headphones 
} from 'lucide-react'

const RetailFeatures = () => {
  const features = [
    {
      icon: BarChart3,
      title: 'Comprehensive Financial Planning',
      desc: 'Holistic approach to your financial goals, covering all aspects of your wealth journey.'
    },
    {
      icon: TrendingUp,
      title: 'Portfolio Construction',
      desc: 'Building diversified portfolios tailored to your risk profile and investment objectives.'
    },
    {
      icon: Target,
      title: 'Asset Allocation',
      desc: 'Strategic distribution of investments across various asset classes for optimal returns.'
    },
    {
      icon: ClipboardCheck,
      title: 'Investment Monitoring',
      desc: 'Continuous tracking and analysis of your investments to ensure they perform as expected.'
    },
    {
      icon: RefreshCw,
      title: 'Quarterly Portfolio Reviews',
      desc: 'Regular comprehensive reviews to keep your portfolio aligned with changing market conditions.'
    },
    {
      icon: Flag,
      title: 'Goal-Based Wealth Planning',
      desc: 'Customized strategies designed to achieve your specific life goals and aspirations.'
    },
    {
      icon: Headphones,
      title: 'Ongoing Advisory Support',
      desc: 'Continuous guidance and support to help you navigate complex financial decisions.'
    }
  ]

  return (
    <div className="pt-[80px] min-h-screen w-full">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Private Division
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Comprehensive Financial Planning
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Custom execution tracks mapping out private capital optimization avenues for family portfolios and high earners.
          </p>
        </div>
      </header>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const IconComponent = feat.icon
            return (
              <div
                key={idx}
                className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-[0_4px_30px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.04)] hover:border-[#4D5324]/45 transition-all duration-300"
              >
                <div className="mb-6">
                  <IconComponent className="w-10 h-10 text-[#4D5324]" strokeWidth={1.5} />
                </div>
                <h3 className="font-sans font-bold text-lg text-[#191919] mb-3">{feat.title}</h3>
                <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed">{feat.desc}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-16 bg-[#4D5324]/5 rounded-3xl p-8 sm:p-12 border border-[#4D5324]/15 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h4 className="font-sans font-bold text-[#191919] text-lg mb-2">Ready to secure your personal capital?</h4>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              We look forward to analyzing your personal holdings, metal lock configurations, and wealth safety parameters.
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

export default RetailFeatures