// import React from 'react';
// import { Link } from 'react-router-dom';
// import { Phone, Mail, MapPin } from 'lucide-react';
// import logoImg from '/Logo.png';

// const Footer = () => {
//   return (
//     <footer className="w-full bg-[#191919] text-white">
//       {/* Contact retain box */}
//       <section className="bg-[#F6F6F2] text-[#191919] py-16 px-6 border-t border-[#E5E5E5]">
//         <div className="max-w-6xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
//           <div className="max-w-xl">
//             <h2 className="font-serif text-3xl sm:text-4xl leading-tight text-[#191919] mb-4">
//               Ready to discuss your financial goals? Let's connect.
//             </h2>
//             <p className="font-sans text-xs sm:text-sm text-neutral-500 leading-relaxed">
//               The best way to determine if we are the right fit is through a brief, discrete, no-obligation consultation.
//             </p>
//             <Link
//               to="/try-now"
//               className="mt-8 inline-block px-6 py-3.5 bg-[#4D5324] text-white rounded-full text-xs font-bold tracking-wider uppercase hover:bg-opacity-90 transition-colors flex items-center gap-1.5"
//             >
//               Schedule Consultation →
//             </Link>
//           </div>

//           <div className="bg-[#4D5324] text-white p-8 sm:p-10 rounded-2xl w-full lg:w-auto lg:min-w-[380px] shadow-lg shrink-0">
//             <h4 className="font-sans font-bold text-xs uppercase tracking-[0.2em] text-[#F6F6F2] mb-6 border-b border-white/10 pb-3">
//               Discrete Routing Info
//             </h4>

//             <div className="space-y-6">
//               <div className="flex items-start gap-4">
//                 <Phone size={18} className="text-[#F6F6F2] shrink-0 mt-1" />
//                 <div>
//                   <span className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Direct Advisor Line</span>
//                   <p className="font-sans font-semibold text-sm sm:text-base">+91 88550 47265</p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-4">
//                 <Mail size={18} className="text-[#F6F6F2] shrink-0 mt-1" />
//                 <div>
//                   <span className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Encrypted Email Channel</span>
//                   <p className="font-sans font-semibold text-sm sm:text-base">planpotentia@gmail.com</p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-4">
//                 <MapPin size={18} className="text-[#F6F6F2] shrink-0 mt-1" />
//                 <div>
//                   <span className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Headquarters</span>
//                   <p className="font-sans font-semibold text-sm">India | Servicing Global Clients</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Main footer */}
//       <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
//         <div className="md:col-span-5 space-y-4">
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 bg-[#4D5324] rounded-lg flex items-center justify-center font-serif text-white font-bold text-base">
//               P
//             </div>
//             <span className="font-serif font-bold text-lg tracking-tight">PlanPoseidon</span>
//           </div>
//           <p className="font-sans text-xs text-neutral-400 leading-relaxed max-w-sm">
//             Combining a rigorous research analyst's mindset with deep private wealth allocation expertise to custom-architect lasting wealth portfolios.
//           </p>
//         </div>

//         <div className="md:col-span-4 space-y-4">
//           <h4 className="font-sans font-bold text-[10px] uppercase tracking-[0.25em] text-neutral-500">
//             Certifications
//           </h4>
//           <div className="space-y-3 text-xs text-neutral-300">
//             <div className="flex items-start gap-2">
//               <span className="text-[#4D5324] font-bold text-sm shrink-0 leading-none">✓</span>
//               <span>NISM Certified Research Analyst</span>
//             </div>
//             <div className="flex items-start gap-2">
//               <span className="text-[#4D5324] font-bold text-sm shrink-0 leading-none">✓</span>
//               <span>SEBI Compliant Fee Structures</span>
//             </div>
//           </div>
//         </div>

//         <div className="md:col-span-3 space-y-4">
//           <h4 className="font-sans font-bold text-[10px] uppercase tracking-[0.25em] text-neutral-500">
//             Gateway Routes
//           </h4>
//           <div className="grid grid-cols-2 gap-2 text-xs">
//             <div className="space-y-2 flex flex-col">
//               <Link to="/" className="text-left text-neutral-400 hover:text-white transition-colors">Home</Link>
//               <Link to="/about" className="text-left text-neutral-400 hover:text-white transition-colors">About Us</Link>
//               <Link to="/testimonials" className="text-left text-neutral-400 hover:text-white transition-colors">Reviews</Link>
//             </div>
//             <div className="space-y-2 flex flex-col">
//               <Link to="/contact" className="text-left text-neutral-400 hover:text-white transition-colors">Intake</Link>
//               <Link to="/login" className="text-left text-neutral-400 hover:text-white transition-colors">Vault Portal</Link>
//               <span className="text-left text-neutral-500 hover:text-white transition-colors cursor-pointer">Disclosures</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Disclaimers */}
//       <div className="border-t border-neutral-800 bg-[#141414] py-8 px-6 text-neutral-500 text-[10px] sm:text-xs">
//         <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
//           <p>© 2026 PlanPoseidon Wealth Planners. All rights reserved.</p>
//           <p className="tracking-wide">
//             Registered Under Udyam And Shop Act | GST No. 27CNTPC5892G1ZF
//           </p>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;






import React from 'react'
import { Link } from 'react-router-dom'
import {
  Phone,
  Mail,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import logoImg from '/Logo.png'

const Footer = () => {
  const shouldReduceMotion = useReducedMotion()

  const reveal = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.55 },
    },
  }

  const quickLinks = [
    { label: 'Home', to: '/' },
    { label: 'About Poseidon', to: '/about' },
    { label: 'Client Reviews', to: '/testimonials' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'Client Portal', to: '/login' },
  ]

  const services = [
    { label: 'Investment Advisory', to: '/retail/features' },
    { label: 'Alternative Investments', to: '/retail/features' },
    { label: 'Business Consulting', to: '/corporate/structure' },
    { label: 'Transaction Advisory', to: '/corporate/structure' },
  ]

  const contactDetails = [
    {
      icon: Phone,
      label: 'Call our team',
      numbers: [
        {
          value: '+91 88550 47265',
          href: 'tel:+918855047265',
        },
        {
          value: '+971 54 769 187',
          href: 'tel:+971547691874',
        },
      ],
    },
    {
      icon: Mail,
      label: 'Email us',
      value: 'planpotentia@gmail.com',
      href: 'mailto:planpotentia@gmail.com',
    },
  ]

  return (
    <footer className="relative overflow-hidden bg-[#171912] text-white">
      {/* Top consultation section */}
      <section className="relative border-b border-[#34372A] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#77834A]/10 blur-[100px]"
        />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="relative mx-auto flex max-w-7xl flex-col gap-7 rounded-2xl border border-[#52583B]/50 bg-[#22251B] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:p-10"
        >
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-7 bg-[#B9C484]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B9C484]">
                Start a Conversation
              </span>
            </div>

            <h2 className="max-w-xl font-serif text-3xl leading-tight text-[#F4F3EC] sm:text-4xl lg:text-[42px]">
              Your next chapter starts with
              <span className="italic text-[#B9C484]"> a conversation.</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#B4B6A8]">
              Let's understand your goals and explore a thoughtful approach
              to your financial future.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              to="/try-now"
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#B9C484] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#202318] transition-colors duration-300 hover:bg-[#D0D8AB]"
            >
              Schedule a Consultation
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <a
              href="tel:+918855047265"
              aria-label="Call Poseidon"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-xs font-medium text-[#E5E5DC] transition-colors duration-300 hover:border-[#B9C484]/60 hover:text-[#B9C484]"
            >
              <Phone size={14} />
              Talk to Us
            </a>
          </div>
        </motion.div>
      </section>

      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-5 py-11 sm:px-8 sm:py-12 lg:py-14">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.1,
              },
            },
          }}
          className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10"
        >
          {/* Brand */}
          <motion.div variants={reveal} className="lg:col-span-4">
            <Link
              to="/"
              aria-label="PlanPoseidon home"
              className="group inline-flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-[#B9C484]/20 bg-white p-1">
                <img
                  src={logoImg}
                  alt="PlanPoseidon logo"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <span className="block font-serif text-xl font-semibold tracking-tight text-[#F4F3EC] transition-colors group-hover:text-[#B9C484]">
                  PlanPoseidon
                </span>
                <span className="mt-0.5 block text-[9px] uppercase tracking-[0.24em] text-[#939782]">
                  Wealth Planners
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-[13px] leading-7 text-[#A8AA9D]">
              Combining a research-driven mindset with thoughtful wealth
              allocation to help clients make informed financial decisions.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#B9C484]/15 bg-[#B9C484]/5 px-3 py-2">
              <ShieldCheck size={14} className="text-[#B9C484]" />
              <span className="text-[10px] text-[#C8CABB]">
                Clarity · Discipline · Perspective
              </span>
            </div>
          </motion.div>

          {/* Explore links */}
          <motion.div variants={reveal} className="lg:col-span-2">
            <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B9C484]">
              Explore
            </h3>

            <ul className="space-y-3.5">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-[13px] text-[#B4B6AA] transition-colors duration-200 hover:text-white"
                  >
                    {item.label}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div variants={reveal} className="lg:col-span-3">
            <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B9C484]">
              Our Expertise
            </h3>

            <ul className="space-y-3.5">
              {services.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-[13px] text-[#B4B6AA] transition-colors duration-200 hover:text-white"
                  >
                    {item.label}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact details */}
          {/* <motion.div variants={reveal} className="lg:col-span-3">
            <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B9C484]">
              Get in Touch
            </h3>

            <div className="space-y-4">
              {contactDetails.map((item) => {
                const Icon = item.icon

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className="group flex items-start gap-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-[#B9C484] transition-colors duration-200 group-hover:border-[#B9C484]/40 group-hover:bg-[#B9C484]/10">
                      <Icon size={15} strokeWidth={1.6} />
                    </span>

                    <span className="min-w-0 pt-0.5">
                      <span className="block text-[10px] text-[#858A7A]">
                        {item.label}
                      </span>
                      <span className="mt-1 block break-words text-[12px] text-[#E0E0D7] transition-colors group-hover:text-[#B9C484] sm:text-[13px]">
                        {item.value}
                      </span>
                    </span>
                  </a>
                )
              })}

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-[#B9C484]">
                  <MapPin size={15} strokeWidth={1.6} />
                </span>

                <span className="pt-0.5">
                  <span className="block text-[10px] text-[#858A7A]">
                    Location
                  </span>
                  <span className="mt-1 block text-[13px] text-[#E0E0D7]">
                    India · Serving global clients
                  </span>
                </span>
              </div>
            </div>
          </motion.div> */}


          {/* Contact details */}
          <motion.div variants={reveal} className="lg:col-span-3">
            <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B9C484]">
              Get in Touch
            </h3>

            <div className="space-y-4">
              {contactDetails.map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.label} className="group flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-[#B9C484] transition-colors duration-200 group-hover:border-[#B9C484]/40 group-hover:bg-[#B9C484]/10">
                      <Icon size={15} strokeWidth={1.6} />
                    </span>

                    <span className="min-w-0 pt-0.5">
                      <span className="block text-[10px] text-[#858A7A]">
                        {item.label}
                      </span>

                      {item.numbers ? (
                        <span className="mt-1 flex flex-col items-start gap-1">
                          {item.numbers.map((number) => (
                            <a
                              key={number.href}
                              href={number.href}
                              className="break-words text-[12px] text-[#E0E0D7] transition-colors hover:text-[#B9C484] sm:text-[13px]"
                            >
                              {number.value}
                            </a>
                          ))}
                        </span>
                      ) : (
                        <a
                          href={item.href}
                          className="mt-1 block break-words text-[12px] text-[#E0E0D7] transition-colors hover:text-[#B9C484] sm:text-[13px]"
                        >
                          {item.value}
                        </a>
                      )}
                    </span>
                  </div>
                )
              })}

              {/* Location */}
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-[#B9C484]">
                  <MapPin size={15} strokeWidth={1.6} />
                </span>

                <span className="pt-0.5">
                  <span className="block text-[10px] text-[#858A7A]">
                    Location
                  </span>
                  <span className="mt-1 block text-[13px] text-[#E0E0D7]">
                    India · Serving global clients
                  </span>
                </span>
              </div>
            </div>
          </motion.div>



        </motion.div>
      </div>

      {/* Regulatory and legal strip */}
      <div className="border-t border-white/[0.08] bg-[#12140F]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p className="text-[11px] text-[#929587]">
            © {new Date().getFullYear()} PlanPoseidon Wealth Planners. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-[#929587]">
            <span>GST: 27CNTPC5892G1ZF</span>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <span>India</span>
          </div>
        </div>


      </div>
    </footer>
  )
}

export default Footer
