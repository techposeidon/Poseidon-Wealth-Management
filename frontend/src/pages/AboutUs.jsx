// import React, { useState, useEffect } from 'react'
// import { motion, AnimatePresence } from 'framer-motion'
// import { ArrowRight, CheckCircle, ShieldCheck, UserCheck } from 'lucide-react'
// import { useNavigate } from 'react-router-dom'
// import AnimatedSection from '../components/UI/AnimatedSection'
// import logoImg from '/public/Logo.png'  
// import ceoImg from '/public/founder.jpeg'

// const CYCLING_TITLES = [
//   'NISM certified analyst',
//   'wealth manager',
//   'financial advisor',
//   'business strategist'
// ]

// const AboutUs = () => {
//   const navigate = useNavigate()
//   const [titleIndex, setTitleIndex] = useState(0)

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setTitleIndex((prev) => (prev + 1) % CYCLING_TITLES.length)
//     }, 2800)
//     return () => clearInterval(interval)
//   }, [])

//   return (
//     <div className="pt-[80px] min-h-screen w-full">
//       {/* Header Banner - Made lighter/white */}
//       <section className="bg-[#F6F6F2] text-[#191919] text-center py-20 px-6 relative border-b border-[#E5E5E5]">
//         <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(77,83,36,0.08),transparent_50%)]" />
//         <div className="max-w-4xl mx-auto relative z-10">
//           <div className="inline-flex px-4 py-1.5 rounded-full bg-accent text-[#191919] text-[0.75rem] font-bold uppercase tracking-[0.2em] mb-4">
//             Our Identity
//           </div>
//           <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6 text-[#191919]">
//             Poseidon Wealth Planners
//           </h1>
//           <p className="font-sans text-neutral-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
//             Creating lasting wealth for individuals, families, founders, and businesses through highly disciplined advice, deep analysis, and fully aligned incentives.
//           </p>
//         </div>
//       </section>

//       {/* Founder Spotlight - Dark background */}
//       <section className="bg-gradient-to-b from-[#12130F] via-[#1E2019] to-[#12130F] text-white py-24 px-6 relative overflow-hidden flex items-center justify-center border-t border-b border-white/5">
//         <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[#4D5324]/20 blur-[160px] pointer-events-none z-0" />
//         <div className="absolute bottom-[-25%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#323617]/15 blur-[140px] pointer-events-none z-0" />
//         <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0" />

//         <div className="max-w-4xl w-full bg-accent text-white px-8 py-16 sm:px-16 sm:py-20 rounded-[40px] sm:rounded-[80px] text-center relative z-10 shadow-2xl">
//           <div className="relative w-36 h-36 mx-auto mb-8">
//             <div className="absolute inset-0 border-2 border-white/20 rounded-full scale-110 animate-pulse" />
//             <img
//               src={ceoImg}
//               alt="Atharva Chitale"
//               onError={(e) => {
//                 e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
//               }}
//               className="w-full h-full rounded-full object-cover border-4 border-white shadow-xl relative z-10"
//             />
//           </div>

//           <h2 className="font-serif text-3xl sm:text-5xl leading-tight mb-2 tracking-tight">
//             Hi, I'm Atharva Chitale.
//           </h2>

//           <h3 className="font-sans font-medium text-[#F6F6F2] text-lg sm:text-xl tracking-wide mb-8 min-h-[30px] flex items-center justify-center">
//             I am a&nbsp;
//             <AnimatePresence mode="wait">
//               <motion.span
//                 key={titleIndex}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -10 }}
//                 transition={{ duration: 0.3 }}
//                 className="text-white font-serif italic font-semibold border-b border-white/30"
//               >
//                 {CYCLING_TITLES[titleIndex]}
//               </motion.span>
//             </AnimatePresence>
//           </h3>

//           <p className="font-sans font-light text-white/90 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
//             I help business owners, builders, and high-income professionals transform hard-earned operational success into structured, lasting wealth through wealth strategies traditional firms rarely disclose.
//           </p>

//           <div className="mt-10 flex flex-wrap justify-center gap-6 text-xs font-semibold tracking-wider uppercase">
//             <span className="flex items-center gap-1.5 px-3 py-1.5 bg-black/20 rounded-full">
//               <ShieldCheck size={14} className="text-[#F6F6F2]" /> NISM Certified
//             </span>
//             <span className="flex items-center gap-1.5 px-3 py-1.5 bg-black/20 rounded-full">
//               <UserCheck size={14} className="text-[#F6F6F2]" /> SEBI Compliant Fee Scale
//             </span>
//           </div>
//         </div>
//       </section>

//       {/* Core Philosophy - Light background */}
//       <section className="bg-[#F6F6F2] py-24 px-6 border-b border-[#E5E5E5]">
//         <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-stretch items-start">
//           {/* Strategic Approach */}
//           <div className="lg:col-span-7 bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-neutral-100">
//             <h4 className="font-sans font-bold text-accent text-xs uppercase tracking-[0.2em] mb-3">Our Strategic Pillars</h4>
//             <h2 className="font-serif text-3xl text-[#191919] mb-8 leading-tight">Why Clients Trust Us</h2>

//             <ul className="space-y-6">
//               {[
//                 { title: 'Wealth Management', desc: 'Tailored strategy design integrating long-term financial security parameters.' },
//                 { title: 'Strategic Consulting', desc: 'Objective planning methodologies for businesses seeking corporate metrics growth.' },
//                 { title: 'Transaction Advisory', desc: 'In-depth guidance for optimization across structured business transitions.' },
//                 { title: 'Founder Advisory', desc: 'Supporting scaling metrics from initial operations through milestone realizations.' },
//                 { title: 'Long-Term Partnership', desc: 'Built upon absolute transparency, data-backed strategy, and complete alignment.' }
//               ].map((item, idx) => (
//                 <li key={idx} className="flex gap-4">
//                   <CheckCircle size={18} className="text-accent shrink-0 mt-1" />
//                   <div>
//                     <h5 className="font-sans font-bold text-sm text-[#191919] mb-1">{item.title}</h5>
//                     <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed">{item.desc}</p>
//                   </div>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Logo & CTA */}
//           <div className="lg:col-span-5 flex flex-col gap-8">
//             <div className="bg-white rounded-2xl p-0 shadow-sm border border-neutral-200 flex flex-col items-center justify-center flex-1 min-h-[350px] relative overflow-hidden">
//               <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 via-transparent to-transparent opacity-60" />
//               <img
//                 src={logoImg}
//                 alt="Poseidon Logo"
//                 className="w-full h-full min-h-[350px] object-cover relative z-10 transition-transform duration-500 hover:scale-102"
//               />
//             </div>

//             <div className="bg-white rounded-2xl p-8 border border-neutral-200 shrink-0">
//               <h4 className="font-sans font-bold text-[#191919] text-sm mb-2">Need a custom roadmap?</h4>
//               <p className="text-xs text-neutral-500 mb-6 leading-relaxed">
//                 Connect directly for a personalized operational overview matching your corporate or personal trajectory.
//               </p>
//               <button
//                 onClick={() => navigate('/try-now')}
//                 className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
//               >
//                 Schedule Introduction <ArrowRight size={14} />
//               </button>
//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   )
// }

// export default AboutUs


import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  TrendingUp,
  Compass,
  Handshake,
  Building2,
  Sparkles,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import logoImg from '/public/Logo.png'
import ceoImg from '/public/founder.jpeg'

const CYCLING_TITLES = [
  'NISM-certified analyst',
  'wealth manager',
  'financial advisor',
  'business strategist',
]

const STRATEGIC_PILLARS = [
  {
    title: 'Wealth Management',
    desc: 'Build a considered financial strategy around your goals, priorities, and long-term plans.',
    icon: TrendingUp,
  },
  {
    title: 'Strategic Consulting',
    desc: 'Bring greater clarity to business decisions through structured planning and thoughtful analysis.',
    icon: Compass,
  },
  {
    title: 'Transaction Advisory',
    desc: 'Navigate important business transitions with a clear view of the decisions and trade-offs involved.',
    icon: Handshake,
  },
  {
    title: 'Founder Advisory',
    desc: 'Support your next stage of growth with planning that evolves alongside your business.',
    icon: Building2,
  },
]

const AboutUs = () => {
  const navigate = useNavigate()
  const [titleIndex, setTitleIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setTitleIndex((prev) => (prev + 1) % CYCLING_TITLES.length)
    }, 2800)
    return () => clearInterval(interval)
  }, [])

  return (
    <main className="w-full overflow-hidden bg-[#FAFAF7] pt-[76px] text-[#20211D] sm:pt-[84px]">
      <section className="relative isolate border-b border-[#E9EAE3] bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(77,83,36,0.09),transparent_48%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-24">
          <div className="lg:col-span-8">


            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="max-w-4xl font-serif text-4xl font-medium leading-[1.1] tracking-tight text-[#20211D] sm:text-5xl md:text-6xl lg:text-[68px]"
            >
              Clarity for your wealth.
              <span className="mt-1 block text-[#4D5324]">Confidence for what comes next.</span>
            </motion.h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-[#686A60] sm:text-lg">
              Poseidon Wealth Planners works with individuals, families, founders, and businesses to bring structure, perspective, and purpose to important financial and business decisions.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate('/try-now')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4D5324] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3D431C] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 focus-visible:ring-offset-2"
              >
                Start a conversation <ArrowRight size={16} />
              </button>
              <a
                href="#our-approach"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#DCDDD3] bg-white px-6 py-3 text-sm font-semibold text-[#34362D] transition-colors hover:border-[#4D5324] hover:bg-[#F7F8F3] hover:text-[#4D5324] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 focus-visible:ring-offset-2"
              >
                Explore our approach
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#6C6E64]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#4D5324]" />
                Thoughtful, transparent guidance
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#4D5324]" />
                Advice shaped around your goals
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="relative lg:col-span-4"
          >
            <div className="absolute -inset-3 rounded-[2rem] border border-[#E5E7DC]" />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#ECEEE4] p-8 sm:p-10">
              <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[#DDE2CE] blur-3xl" />
              <img
                src={logoImg}
                alt="Poseidon Wealth Planners"
                className="relative mx-auto aspect-square w-full max-w-[260px] object-contain"
              />
              <div className="relative mt-5 border-t border-[#D8DCCB] pt-5 text-center">
                <p className="font-serif text-2xl text-[#30351D]">Plan with purpose.</p>
                <p className="mt-2 text-sm leading-6 text-[#666A58]">
                  A clear perspective for your next important decision.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[#171912] py-16 text-white sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#4D5324]/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#4D5324]/20 blur-[100px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[260px_1fr] md:gap-14 lg:px-10">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-full max-w-[240px] md:max-w-none"
          >
            <div className="relative rounded-[1.75rem] border border-white/10 bg-white/5 p-3">
              <img
                src={ceoImg}
                alt="Atharva Chitale, founder of Poseidon Wealth Planners"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=500'
                }}
                className="aspect-[4/5] w-full rounded-[1.25rem] object-cover"
              />
              <div className="absolute -bottom-4 left-1/2 w-[85%] -translate-x-1/2 rounded-xl border border-white/10 bg-[#24271C] px-3 py-3 text-center shadow-xl">
                <p className="text-sm font-semibold">Atharva Chitale</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/60">Founder</p>
              </div>
            </div>
          </motion.div>

          <div className="pt-4 md:pt-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C5CEA3]">A note from our founder</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Meet the person behind the plan.
            </h2>
            <p className="mt-5 text-base leading-8 text-white/70 sm:text-lg">
              I’m Atharva Chitale. I work across the worlds of wealth and business strategy as a{' '}
              <span className="inline-block font-medium text-white">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={titleIndex}
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -7 }}
                    transition={{ duration: 0.25 }}
                    className="inline-block"
                  >
                    {CYCLING_TITLES[titleIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
              . My focus is to help people make informed decisions with greater structure, perspective, and a long-term view.
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              Every financial situation is different. The starting point should always be understanding your goals, your circumstances, and what matters most to you.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80">
                <ShieldCheck size={15} className="text-[#C5CEA3]" />
                NISM certified
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80">
                <UserCheck size={15} className="text-[#C5CEA3]" />
                SEBI-compliant fee scale
              </span>
            </div>
          </div>
        </div>
      </section>

      <section id="our-approach" className="bg-[#FAFAF7] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#4D5324]">Our approach</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-[#20211D] sm:text-4xl lg:text-5xl">
              Thoughtful strategy. Clear priorities. Long-term perspective.
            </h2>
            <p className="mt-5 text-base leading-7 text-[#6B6D63] sm:text-lg">
              We bring structure to complex decisions and keep the conversation focused on the outcomes that matter to you.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {STRATEGIC_PILLARS.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.article
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                  className="group rounded-2xl border border-[#E8E9E2] bg-white p-6 shadow-[0_2px_12px_rgba(30,33,20,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D6DBC8] hover:shadow-[0_16px_35px_rgba(30,33,20,0.07)] sm:p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F2E8] text-[#4D5324] transition-colors group-hover:bg-[#4D5324] group-hover:text-white">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-6 font-serif text-xl text-[#24261E]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#707267]">{item.desc}</p>
                </motion.article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-[#E7E8E0] bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-12 md:items-center lg:px-10">
          <div className="md:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#4D5324]">What guides us</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
              A relationship built on clarity and trust.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3 md:col-span-7">
            {[
              { title: 'Transparency', desc: 'Clear conversations about the process, fees, and decisions.' },
              { title: 'Personalisation', desc: 'A thoughtful approach shaped around your circumstances.' },
              { title: 'Long-term thinking', desc: 'Keeping future priorities in view as circumstances evolve.' },
            ].map((item) => (
              <div key={item.title} className="border-l-2 border-[#DCE1CF] pl-4">
                <h3 className="text-sm font-semibold text-[#282A22]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#74766C]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FAFAF7] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-[#202319] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#4D5324]/35 blur-[80px]" />
          <div className="relative mx-auto max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C5CEA3]">Your next step</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Let’s make your next decision a more confident one.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
              Tell us where you are today and what you’re working towards. We’ll start with a conversation about your needs and priorities.
            </p>
            <button
              type="button"
              onClick={() => navigate('/try-now')}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E7EBD9] px-6 py-3 text-sm font-semibold text-[#30351D] transition-all hover:-translate-y-0.5 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#202319]"
            >
              Schedule an introduction <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default AboutUs
