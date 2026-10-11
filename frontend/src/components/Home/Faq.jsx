// import React, { useState } from 'react'
// import { Plus, Minus } from 'lucide-react'
// import AnimatedSection from '../UI/AnimatedSection'

// // FAQ data - keep your existing questions and answers here
// const FAQ_ITEMS = [
//   {
//     id: 1,
//     question: 'What types of clients do you work with?',
//     answer: 'We cater to high-net-worth individuals, business founders, corporate entities, and family offices seeking strategic wealth management and capital deployment solutions.'
//   },
//   {
//     id: 2,
//     question: 'How are your fees structured?',
//     answer: 'Our fees are transparent and aligned with your success. For retail clients, we charge a 2% annual advisory fee on Assets Under Advisory (AUA). For corporate clients, we work on success-based fee models or equity arrangements.'
//   },
//   {
//     id: 3,
//     question: 'What is your investment philosophy?',
//     answer: 'We believe in disciplined, research-driven investment strategies focused on capital preservation and long-term wealth creation through diversified asset allocation across equity, fixed income, metals, and alternatives.'
//   },
//   {
//     id: 4,
//     question: 'Are you SEBI compliant?',
//     answer: 'Yes, we operate under SEBI compliant fee structures and our analysts are NISM certified, ensuring the highest standards of regulatory compliance.'
//   }
// ]

// const Faq = () => {
//   const [openId, setOpenId] = useState(null)

//   const toggleFaq = (id) => {
//     setOpenId(openId === id ? null : id)
//   }

//   return (
//     <section className="bg-[#191919] text-white py-24 px-6 relative overflow-hidden">
//       {/* Decorative background glow */}
//       <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#4D5324]/10 rounded-full blur-[100px] pointer-events-none" />
//       <div className="absolute top-0 left-0 w-80 h-80 bg-[#4D5324]/5 rounded-full blur-[100px] pointer-events-none" />

//       <div className="max-w-3xl mx-auto relative z-10">
//         <div className="text-center mb-16">
//           <span className="font-sans font-bold text-[#4D5324] text-xs uppercase tracking-[0.25em] block mb-3">
//             Inquiries
//           </span>
//           <h2 className="font-serif text-3xl sm:text-5xl text-white mb-4">
//             Frequently Asked Questions
//           </h2>
//           <p className="font-sans text-neutral-400 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
//             Transparent, straight answers regarding our certifications, investment approach, fee structures, and scope.
//           </p>
//         </div>

//         {/* Accordions Stack */}
//         <div className="space-y-4">
//           {FAQ_ITEMS.map((item) => {
//             const isOpen = openId === item.id
//             return (
//               <div
//                 key={item.id}
//                 className={`border-b border-neutral-800 transition-colors duration-300 ${
//                   isOpen ? 'bg-[#222222]/40 rounded-xl px-4 sm:px-6' : 'px-2'
//                 }`}
//               >
//                 <button
//                   onClick={() => toggleFaq(item.id)}
//                   className="w-full text-left py-6.5 flex justify-between items-center gap-4 cursor-pointer focus:outline-none group"
//                   aria-expanded={isOpen}
//                 >
//                   <span className="font-serif text-base sm:text-lg text-white group-hover:text-[#4D5324] transition-colors duration-200">
//                     {item.question}
//                   </span>
//                   <div
//                     className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all border shrink-0 ${
//                       isOpen
//                         ? 'bg-[#4D5324] border-[#4D5324] text-white'
//                         : 'border-neutral-800 text-[#4D5324] group-hover:border-[#4D5324] group-hover:bg-[#4D5324]/5'
//                     }`}
//                   >
//                     {isOpen ? <Minus size={14} /> : <Plus size={14} />}
//                   </div>
//                 </button>

//                 <div
//                   className={`overflow-hidden transition-all duration-300 ${
//                     isOpen ? 'max-h-[300px] opacity-100 pb-6' : 'max-h-0 opacity-0'
//                   }`}
//                 >
//                   <p className="font-sans text-xs sm:text-sm leading-relaxed text-neutral-400 max-w-2xl">
//                     {item.answer}
//                   </p>
//                 </div>
//               </div>
//             )
//           })}
//         </div>
//       </div>
//     </section>
//   )
// }

// export default Faq




import React, { useState } from 'react'
import { Plus, Minus, MessageCircle, ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const FAQ_ITEMS = [
  {
    id: 1,
    question: 'What types of clients do you work with?',
    answer:
      'We cater to high-net-worth individuals, business founders, corporate entities, and family offices seeking strategic wealth management and capital deployment solutions.',
  },
  {
    id: 2,
    question: 'How are your fees structured?',
    answer:
      'Our fees are transparent and aligned with your success. For retail clients, we charge a 2% annual advisory fee on Assets Under Advisory (AUA). For corporate clients, we work on success-based fee models or equity arrangements.',
  },
  {
    id: 3,
    question: 'What is your investment philosophy?',
    answer:
      'We believe in disciplined, research-driven investment strategies focused on capital preservation and long-term wealth creation through diversified asset allocation across equity, fixed income, metals, and alternatives.',
  },
  {
    id: 4,
    question: 'Are you SEBI compliant?',
    answer:
      'Yes, we operate under SEBI compliant fee structures and our analysts are NISM certified, ensuring the highest standards of regulatory compliance.',
  },
]

const Faq = () => {
  const [openId, setOpenId] = useState(1)
  const shouldReduceMotion = useReducedMotion()

  const toggleFaq = (id) => {
    setOpenId((currentId) => (currentId === id ? null : id))
  }

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#191B16] px-5 py-12 text-white sm:px-8 sm:py-14 lg:py-16"
    >
      {/* Subtle background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[#687444]/10 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-[#687444]/10 blur-[90px]"
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-8 grid grid-cols-1 items-end gap-5 sm:mb-10 lg:grid-cols-[1fr_0.7fr] lg:gap-12"
        >
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-px w-7 bg-[#929D69]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A7B18A] sm:text-xs">
                Frequently Asked Questions
              </span>
            </div>

            <h2 className="max-w-xl font-serif text-3xl leading-tight tracking-tight text-[#F5F3EB] sm:text-4xl lg:text-[42px]">
              Clarity before
              <span className="text-[#A7B18A]"> every decision.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-neutral-400 sm:text-[15px]">
              Learn more about our approach to wealth management, advisory
              fees, and the way we work with our clients.
            </p>
          </div>

          {/* Supporting message */}
          <div className="flex items-center gap-3 border-t border-white/10 pt-4 lg:ml-auto lg:max-w-[290px] lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#899465]/25 bg-[#899465]/10 text-[#B0BA91]">
              <MessageCircle size={19} strokeWidth={1.6} />
            </div>

            <div>
              <p className="text-sm font-medium text-[#F1F0E9]">
                Still have questions?
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-400">
                We're here to help you make informed decisions.
              </p>
            </div>
          </div>
        </motion.div>

        {/* FAQ accordion */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.025]"
        >
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openId === item.id
            const answerId = `faq-answer-${item.id}`

            return (
              <div
                key={item.id}
                className={`transition-colors duration-300 ${index !== FAQ_ITEMS.length - 1
                    ? 'border-b border-white/[0.08]'
                    : ''
                  } ${isOpen ? 'bg-white/[0.025]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  className="group flex w-full items-center gap-4 px-4 py-4 text-left sm:px-6 sm:py-[18px]"
                >
                  <span
                    className={`hidden w-7 shrink-0 font-mono text-xs sm:block ${isOpen ? 'text-[#A7B18A]' : 'text-neutral-600'
                      }`}
                  >
                    {String(item.id).padStart(2, '0')}
                  </span>

                  <span
                    className={`flex-1 font-serif text-[15px] leading-6 transition-colors duration-200 sm:text-base ${isOpen
                        ? 'text-[#C7D0AD]'
                        : 'text-neutral-200 group-hover:text-white'
                      }`}
                  >
                    {item.question}
                  </span>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${isOpen
                        ? 'rotate-180 border-[#899465]/40 bg-[#899465]/15 text-[#C7D0AD]'
                        : 'border-white/10 text-neutral-400 group-hover:border-[#899465]/40 group-hover:text-[#C7D0AD]'
                      }`}
                  >
                    {isOpen ? (
                      <Minus size={15} strokeWidth={1.7} />
                    ) : (
                      <Plus size={15} strokeWidth={1.7} />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={answerId}
                      key="answer"
                      initial={
                        shouldReduceMotion
                          ? false
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.25,
                        ease: 'easeInOut',
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 pl-4 pr-14 sm:pb-5 sm:pl-[76px] sm:pr-16">
                        <p className="max-w-3xl text-[13px] leading-[1.8] text-neutral-400 sm:text-sm">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </motion.div>

        {/* Bottom note */}
        <div className="mt-5 flex flex-col gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Thoughtful guidance. Clear communication. Long-term perspective.</p>

          <a
            href="mailto:info@planposeidon.com"
            className="group inline-flex w-fit items-center gap-1.5 font-medium text-[#A7B18A] transition-colors hover:text-[#D1D8BB]"
          >
            Contact our team
            <ArrowUpRight
              size={14}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Faq
