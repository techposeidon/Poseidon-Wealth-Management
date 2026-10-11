// // import React from 'react';
// // import { TrendingUp, Laptop, FileText, Box } from 'lucide-react';
// // import { useNavigate } from 'react-router-dom';

// // const SOLUTIONS = [
// //   {
// //     id: 'investment',
// //     num: '01',
// //     title: 'Investment Advisory',
// //     icon: 'trending-up',
// //     description: 'Active asset allocation strategies tailored to your specific risk appetite and liquidity needs.'
// //   },
// //   {
// //     id: 'alternative',
// //     num: '02',
// //     title: 'Alternative Investments',
// //     icon: 'box',
// //     description: 'Strategic exposure to private markets, structured products, and real asset classes.'
// //   },
// //   {
// //     id: 'business',
// //     num: '03',
// //     title: 'Business Consulting',
// //     icon: 'laptop',
// //     description: 'Corporate operational restructuring, monetization frameworks, and growth capital strategies.'
// //   },
// //   {
// //     id: 'advisory',
// //     num: '04',
// //     title: 'Transaction Advisory',
// //     icon: 'file-text',
// //     description: 'End-to-end M&A support, valuations, due diligence, and strategic transaction advisory.'
// //   }
// // ];

// // const getIcon = (iconName) => {
// //   switch (iconName) {
// //     case 'dollar': return <span className="text-white text-xl">$</span>;
// //     case 'laptop': return <Laptop size={22} className="text-white" />;
// //     case 'file-text': return <FileText size={22} className="text-white" />;
// //     case 'box': return <Box size={22} className="text-white" />;
// //     default: return <TrendingUp size={22} className="text-white" />;
// //   }
// // };

// // const Solutions = () => {
// //   const navigate = useNavigate();

// //   return (
// //     <section className="bg-[#191919] text-white py-24 px-6 relative z-10 border-b border-neutral-800">
// //       <div className="max-w-6xl mx-auto">
// //         <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
// //           <div>
// //             <h4 className="font-sans font-bold text-accent text-xs uppercase tracking-[0.25em] mb-3">Our Solutions</h4>
// //             <h2 className="font-serif text-3xl sm:text-5xl text-white leading-tight tracking-tight">
// //               Build your wealth, your way
// //             </h2>
// //           </div>
// //           <p className="font-sans text-neutral-400 text-sm sm:text-base max-w-sm leading-relaxed">
// //             Our private wealth and corporate advisory services provide highly optimized structures to preserve and deploy capital.
// //           </p>
// //         </div>

// //         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
// //           {SOLUTIONS.map((sol) => (
// //             <div
// //               key={sol.id}
// //               className="bg-[#222222] p-8 sm:p-12 rounded-2xl border border-neutral-800/80 hover:border-accent transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
// //             >
// //               <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl group-hover:bg-accent/15 transition-all duration-300" />

// //               <div className="flex justify-between items-start mb-6">
// //                 <span className="text-xs sm:text-sm font-sans font-semibold text-neutral-600 tracking-wider">
// //                   {sol.num}
// //                 </span>
// //                 <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-300">
// //                   {getIcon(sol.icon)}
// //                 </div>
// //               </div>

// //               <h3 className="font-serif text-2xl sm:text-3xl text-white mb-4 font-normal group-hover:text-accent transition-colors duration-300">
// //                 {sol.title}
// //               </h3>

// //               <p className="font-sans text-xs sm:text-sm lg:text-base text-neutral-400 leading-relaxed mb-8">
// //                 {sol.description}
// //               </p>

// //               <button
// //                 onClick={() => {
// //                   if (sol.id === 'investment' || sol.id === 'alternative') {
// //                     navigate('/retail/features');
// //                   } else {
// //                     navigate('/corporate/structure');
// //                   }
// //                 }}
// //                 className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-accent hover:text-white transition-colors cursor-pointer"
// //               >
// //                 Explore Offerings →
// //               </button>
// //             </div>
// //           ))}
// //         </div>
// //       </div>
// //     </section>
// //   );
// // };

// // export default Solutions;




// import React from 'react';
// import {
//   TrendingUp,
//   Laptop,
//   FileText,
//   Box,
//   ArrowUpRight,
//   ShieldCheck,
// } from 'lucide-react';
// import { motion } from 'framer-motion';
// import { useNavigate } from 'react-router-dom';

// const SOLUTIONS = [
//   {
//     id: 'investment',
//     num: '01',
//     title: 'Investment Advisory',
//     subtitle: 'Private Wealth',
//     icon: TrendingUp,
//     description:
//       'Build a more considered investment strategy through active asset allocation aligned with your risk profile, liquidity needs, and long-term objectives.',
//     tags: ['Asset Allocation', 'Portfolio Strategy'],
//   },
//   {
//     id: 'alternative',
//     num: '02',
//     title: 'Alternative Investments',
//     subtitle: 'Beyond Traditional Markets',
//     icon: Box,
//     description:
//       'Explore opportunities across private markets, structured products, and real assets with a disciplined approach to evaluating risk and potential.',
//     tags: ['Private Markets', 'Real Assets'],
//   },
//   {
//     id: 'business',
//     num: '03',
//     title: 'Business Consulting',
//     subtitle: 'Corporate Strategy',
//     icon: Laptop,
//     description:
//       'Navigate complex business decisions with structured operational planning, growth strategies, and frameworks designed to support sustainable progress.',
//     tags: ['Growth Strategy', 'Capital Planning'],
//   },
//   {
//     id: 'advisory',
//     num: '04',
//     title: 'Transaction Advisory',
//     subtitle: 'Strategic Transactions',
//     icon: FileText,
//     description:
//       'Approach significant transactions with greater clarity through valuation support, due diligence, M&A planning, and strategic financial analysis.',
//     tags: ['Valuation', 'M&A Advisory'],
//   },
// ];

// const cardVariants = {
//   hidden: {
//     opacity: 0,
//     y: 28,
//   },
//   visible: (index) => ({
//     opacity: 1,
//     y: 0,
//     transition: {
//       duration: 0.65,
//       delay: index * 0.12,
//       ease: [0.22, 1, 0.36, 1],
//     },
//   }),
// };

// const Solutions = () => {
//   const navigate = useNavigate();

//   const handleExplore = (id) => {
//     if (id === 'investment' || id === 'alternative') {
//       navigate('/retail/features');
//     } else {
//       navigate('/corporate/structure');
//     }
//   };

//   return (
//     <section
//       id="solutions"
//       className="relative isolate overflow-hidden border-y border-white/[0.08] bg-[#171813] py-20 text-white sm:py-24 lg:py-32"
//     >
//       {/* Background atmosphere */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
//       >
//         <div className="absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#737D3D]/10 blur-[120px]" />
//         <div className="absolute -bottom-48 -left-40 h-[420px] w-[420px] rounded-full bg-[#737D3D]/[0.07] blur-[120px]" />

//         <div
//           className="absolute inset-0 opacity-[0.035]"
//           style={{
//             backgroundImage:
//               'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
//             backgroundSize: '72px 72px',
//           }}
//         />
//       </div>

//       <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
//         {/* Section heading */}
//         <motion.div
//           initial={{ opacity: 0, y: 22 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true, amount: 0.2 }}
//           transition={{ duration: 0.7, ease: 'easeOut' }}
//           className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end"
//         >
//           <div className="lg:col-span-7">
//             <div className="mb-6 inline-flex items-center gap-3">
//               <span className="h-px w-9 bg-[#B8C17D]" />
//               <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C1CA8D] sm:text-xs">
//                 Our Solutions
//               </span>
//             </div>

//             <h2 className="max-w-3xl font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#F7F7F0] sm:text-5xl lg:text-6xl">
//               A clearer path to
//               <span className="mt-1 block italic text-[#BBC487]">
//                 lasting value.
//               </span>
//             </h2>
//           </div>

//           <div className="lg:col-span-5 lg:pb-2 lg:pl-8">
//             <p className="max-w-xl text-sm leading-7 text-[#A4A69A] sm:text-base sm:leading-8">
//               From personal wealth to business strategy, we bring financial
//               insight and structured thinking to the decisions that shape
//               your future.
//             </p>

//             <div className="mt-6 flex items-center gap-3 text-xs font-medium text-[#D2D4C8]">
//               <ShieldCheck size={17} strokeWidth={1.5} className="text-[#BBC487]" />
//               <span>Thoughtful advice. Purposeful decisions.</span>
//             </div>
//           </div>
//         </motion.div>

//         {/* Service cards */}
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
//           {SOLUTIONS.map((sol, index) => {
//             const Icon = sol.icon;

//             return (
//               <motion.article
//                 key={sol.id}
//                 custom={index}
//                 variants={cardVariants}
//                 initial="hidden"
//                 whileInView="visible"
//                 viewport={{ once: true, amount: 0.12 }}
//                 whileHover={{ y: -5 }}
//                 transition={{ duration: 0.3 }}
//                 className="group relative flex min-h-[370px] flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.035] p-6 transition-colors duration-300 hover:border-[#AAB477]/50 hover:bg-white/[0.055] sm:p-8 lg:p-9"
//               >
//                 {/* Subtle hover glow */}
//                 <div
//                   aria-hidden="true"
//                   className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#899452]/0 blur-[85px] transition-colors duration-500 group-hover:bg-[#899452]/15"
//                 />

//                 {/* Card top */}
//                 <div className="relative flex items-start justify-between">
//                   <div className="flex flex-col gap-2">
//                     <span className="font-mono text-xs tracking-[0.18em] text-[#A8B273]">
//                       {sol.num}
//                     </span>

//                     <span className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#777A6D] sm:text-[10px]">
//                       {sol.subtitle}
//                     </span>
//                   </div>

//                   <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#AAB477]/20 bg-[#AAB477]/[0.09] text-[#C2CB91] transition-all duration-300 group-hover:border-[#BBC487]/60 group-hover:bg-[#BBC487] group-hover:text-[#171813]">
//                     <Icon size={21} strokeWidth={1.6} />
//                   </div>
//                 </div>

//                 {/* Card content */}
//                 <div className="relative mt-9 flex-1">
//                   <h3 className="max-w-sm font-serif text-2xl font-normal leading-snug text-[#F2F2EA] transition-colors duration-300 group-hover:text-[#C6CE9B] sm:text-3xl">
//                     {sol.title}
//                   </h3>

//                   <p className="mt-4 max-w-lg text-sm leading-7 text-[#A2A499]">
//                     {sol.description}
//                   </p>

//                   {/* Service tags */}
//                   <div className="mt-6 flex flex-wrap gap-2">
//                     {sol.tags.map((tag) => (
//                       <span
//                         key={tag}
//                         className="rounded-full border border-white/[0.09] px-3 py-1.5 text-[10px] font-medium tracking-wide text-[#B9BAAF] transition-colors duration-300 group-hover:border-[#AAB477]/25 group-hover:text-[#D5D9C0]"
//                       >
//                         {tag}
//                       </span>
//                     ))}
//                   </div>
//                 </div>

//                 {/* Card action */}
//                 <div className="relative mt-8 border-t border-white/[0.09] pt-5">
//                   <button
//                     type="button"
//                     onClick={() => handleExplore(sol.id)}
//                     aria-label={`Explore ${sol.title}`}
//                     className="inline-flex w-full cursor-pointer items-center justify-between gap-4 text-left"
//                   >
//                     <span className="text-[10px] font-semibold uppercase tracking-[0.19em] text-[#C2CB91] transition-colors duration-300 group-hover:text-white sm:text-[11px]">
//                       Explore offerings
//                     </span>

//                     <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-[#BFC78D] transition-all duration-300 group-hover:border-[#BBC487] group-hover:bg-[#BBC487] group-hover:text-[#171813]">
//                       <ArrowUpRight
//                         size={17}
//                         strokeWidth={1.7}
//                         className="transition-transform duration-300 group-hover:rotate-45"
//                       />
//                     </span>
//                   </button>
//                 </div>
//               </motion.article>
//             );
//           })}
//         </div>

//         {/* Closing statement */}
//         <motion.div
//           initial={{ opacity: 0, y: 16 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true, amount: 0.3 }}
//           transition={{ duration: 0.6, delay: 0.1 }}
//           className="mt-12 flex flex-col gap-4 border-t border-white/[0.09] pt-7 sm:mt-16 sm:flex-row sm:items-center sm:justify-between"
//         >
//           <p className="max-w-2xl text-sm leading-7 text-[#929589]">
//             Every financial journey is different. Start with a conversation
//             about your priorities and where you want to go.
//           </p>

//           <button
//             type="button"
//             onClick={() => navigate('/try-now')}
//             className="group inline-flex shrink-0 cursor-pointer items-center gap-3 self-start text-xs font-semibold uppercase tracking-[0.15em] text-[#C4CD94] transition-colors hover:text-white sm:self-auto"
//           >
//             Start a conversation
//             <ArrowUpRight
//               size={17}
//               className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
//             />
//           </button>
//         </motion.div>
//       </div>
//     </section>
//   );
// };

// export default Solutions;



import React from 'react'
import {
  TrendingUp,
  Laptop,
  FileText,
  Box,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const SOLUTIONS = [
  {
    id: 'investment',
    num: '01',
    title: 'Investment Advisory',
    subtitle: 'Private Wealth',
    icon: TrendingUp,
    description:
      'Build an investment strategy aligned with your risk profile, liquidity needs, and long-term objectives.',
    tags: ['Asset Allocation', 'Portfolio Strategy'],
  },
  {
    id: 'alternative',
    num: '02',
    title: 'Alternative Investments',
    subtitle: 'Beyond Traditional Markets',
    icon: Box,
    description:
      'Explore private markets, structured products, and real assets through a disciplined approach to risk.',
    tags: ['Private Markets', 'Real Assets'],
  },
  {
    id: 'business',
    num: '03',
    title: 'Business Consulting',
    subtitle: 'Corporate Strategy',
    icon: Laptop,
    description:
      'Navigate business decisions with structured planning, growth strategies, and capital allocation insights.',
    tags: ['Growth Strategy', 'Capital Planning'],
  },
  {
    id: 'advisory',
    num: '04',
    title: 'Transaction Advisory',
    subtitle: 'Strategic Transactions',
    icon: FileText,
    description:
      'Approach transactions with valuation support, due diligence, M&A planning, and financial analysis.',
    tags: ['Valuation', 'M&A Advisory'],
  },
]

const Solutions = () => {
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()

  const handleExplore = (id) => {
    if (id === 'investment' || id === 'alternative') {
      navigate('/retail/features')
    } else {
      navigate('/corporate/structure')
    }
  }

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 18,
    },
    visible: (index) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.45,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  }

  return (
    <section
      id="solutions"
      className="relative isolate overflow-hidden border-y border-white/[0.08] bg-[#171813] py-12 text-white sm:py-14 lg:py-16"
    >
      {/* Background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-80 w-80 rounded-full bg-[#737D3D]/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-80 w-80 rounded-full bg-[#737D3D]/[0.07] blur-[100px]"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Compact heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-8 flex flex-col gap-4 sm:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-8"
        >
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-px w-7 bg-[#B8C17D]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C1CA8D] sm:text-xs">
                Our Solutions
              </span>
            </div>

            <h2 className="font-serif text-3xl leading-tight tracking-tight text-[#F7F7F0] sm:text-4xl lg:text-[46px]">
              A clearer path to{' '}
              <span className="italic text-[#BBC487]">lasting value.</span>
            </h2>
          </div>

          <div className="max-w-md lg:pb-1">
            <p className="text-sm leading-6 text-[#A4A69A] sm:text-[15px]">
              From personal wealth to business strategy, explore solutions
              designed around your financial priorities.
            </p>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-[#D2D4C8]">
              <ShieldCheck
                size={15}
                strokeWidth={1.5}
                className="shrink-0 text-[#BBC487]"
              />
              Thoughtful advice. Purposeful decisions.
            </div>
          </div>
        </motion.div>

        {/* Desktop grid / mobile horizontal carousel */}
        <div
          className="solutions-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:gap-5"
          aria-label="Explore our services"
        >
          {SOLUTIONS.map((sol, index) => {
            const Icon = sol.icon

            return (
              <motion.article
                key={sol.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.12 }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="group relative flex min-h-[275px] w-[min(86vw,350px)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#202119] p-5 transition-colors duration-300 hover:border-[#AAB477]/50 hover:bg-[#24271D] sm:min-h-[260px] sm:w-auto sm:p-6 lg:min-h-[270px] lg:p-7"
              >
                {/* Hover glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#899452]/0 blur-[65px] transition-colors duration-500 group-hover:bg-[#899452]/15"
                />

                {/* Card heading row */}
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.18em] text-[#A8B273]">
                      {sol.num}
                    </span>
                    <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#858878]">
                      {sol.subtitle}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#AAB477]/20 bg-[#AAB477]/[0.09] text-[#C2CB91] transition-all duration-300 group-hover:border-[#BBC487]/60 group-hover:bg-[#BBC487] group-hover:text-[#171813] sm:h-11 sm:w-11">
                    <Icon size={19} strokeWidth={1.6} />
                  </div>
                </div>

                {/* Card description */}
                <div className="relative mt-5 flex-1">
                  <h3 className="font-serif text-xl leading-snug text-[#F2F2EA] transition-colors duration-300 group-hover:text-[#C6CE9B] sm:text-[22px]">
                    {sol.title}
                  </h3>

                  <p className="mt-2.5 max-w-lg text-[12px] leading-[1.7] text-[#A2A499] sm:text-[13px]">
                    {sol.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {sol.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.09] bg-white/[0.02] px-2.5 py-1 text-[9px] text-[#B9BAAF] transition-colors group-hover:border-[#AAB477]/25 sm:text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action */}
                <div className="relative mt-5 border-t border-white/[0.09] pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleExplore(sol.id)}
                    aria-label={`Explore ${sol.title}`}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C2CB91] transition-colors group-hover:text-white">
                      Explore offerings
                    </span>

                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-[#BFC78D] transition-all duration-300 group-hover:border-[#BBC487] group-hover:bg-[#BBC487] group-hover:text-[#171813]">
                      <ArrowUpRight
                        size={15}
                        className="transition-transform duration-300 group-hover:rotate-45"
                      />
                    </span>
                  </button>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Mobile scroll hint */}
        <div className="mt-2 flex items-center justify-between sm:hidden">
          <p className="text-[10px] text-[#8E9183]">
            Swipe to explore all services
          </p>
          <ChevronRight size={15} className="text-[#BBC487]" />
        </div>

        {/* Compact bottom CTA */}
        <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.09] pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-xs leading-6 text-[#929589] sm:text-[13px]">
            Every financial journey is different. Let's start with your
            priorities and where you want to go.
          </p>

          <button
            type="button"
            onClick={() => navigate('/try-now')}
            className="group inline-flex shrink-0 items-center gap-2 self-start text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C4CD94] transition-colors hover:text-white sm:self-auto"
          >
            Start a conversation
            <ArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </div>

      {/* Hide scrollbar while retaining touch scrolling */}
      <style>{`
        .solutions-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .solutions-scroll::-webkit-scrollbar {
          display: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .solutions-scroll {
            scroll-behavior: auto;
          }
        }
      `}</style>
    </section>
  )
}

export default Solutions
