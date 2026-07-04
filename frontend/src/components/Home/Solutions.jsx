import React from 'react';
import { TrendingUp, Laptop, FileText, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SOLUTIONS = [
  {
    id: 'investment',
    num: '01',
    title: 'Investment Advisory',
    icon: 'trending-up',
    description: 'Active asset allocation strategies tailored to your specific risk appetite and liquidity needs.'
  },
  {
    id: 'alternative',
    num: '02',
    title: 'Alternative Investments',
    icon: 'box',
    description: 'Strategic exposure to private markets, structured products, and real asset classes.'
  },
  {
    id: 'business',
    num: '03',
    title: 'Business Consulting',
    icon: 'laptop',
    description: 'Corporate operational restructuring, monetization frameworks, and growth capital strategies.'
  },
  {
    id: 'advisory',
    num: '04',
    title: 'Transaction Advisory',
    icon: 'file-text',
    description: 'End-to-end M&A support, valuations, due diligence, and strategic transaction advisory.'
  }
];

const getIcon = (iconName) => {
  switch (iconName) {
    case 'dollar': return <span className="text-white text-xl">$</span>;
    case 'laptop': return <Laptop size={22} className="text-white" />;
    case 'file-text': return <FileText size={22} className="text-white" />;
    case 'box': return <Box size={22} className="text-white" />;
    default: return <TrendingUp size={22} className="text-white" />;
  }
};

const Solutions = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-[#191919] text-white py-24 px-6 relative z-10 border-b border-neutral-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <h4 className="font-sans font-bold text-accent text-xs uppercase tracking-[0.25em] mb-3">Our Solutions</h4>
            <h2 className="font-serif text-3xl sm:text-5xl text-white leading-tight tracking-tight">
              Build your wealth, your way
            </h2>
          </div>
          <p className="font-sans text-neutral-400 text-sm sm:text-base max-w-sm leading-relaxed">
            Our private wealth and corporate advisory services provide highly optimized structures to preserve and deploy capital.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {SOLUTIONS.map((sol) => (
            <div
              key={sol.id}
              className="bg-[#222222] p-8 sm:p-12 rounded-2xl border border-neutral-800/80 hover:border-accent transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl group-hover:bg-accent/15 transition-all duration-300" />
              
              <div className="flex justify-between items-start mb-6">
                <span className="text-xs sm:text-sm font-sans font-semibold text-neutral-600 tracking-wider">
                  {sol.num}
                </span>
                <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-300">
                  {getIcon(sol.icon)}
                </div>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl text-white mb-4 font-normal group-hover:text-accent transition-colors duration-300">
                {sol.title}
              </h3>
              
              <p className="font-sans text-xs sm:text-sm lg:text-base text-neutral-400 leading-relaxed mb-8">
                {sol.description}
              </p>

              <button
                onClick={() => {
                  if (sol.id === 'investment' || sol.id === 'alternative') {
                    navigate('/retail/features');
                  } else {
                    navigate('/corporate/structure');
                  }
                }}
                className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-accent hover:text-white transition-colors cursor-pointer"
              >
                Explore Offerings →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Solutions;