import React, { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import AnimatedSection from '../UI/AnimatedSection'

// FAQ data - keep your existing questions and answers here
const FAQ_ITEMS = [
  {
    id: 1,
    question: 'What types of clients do you work with?',
    answer: 'We cater to high-net-worth individuals, business founders, corporate entities, and family offices seeking strategic wealth management and capital deployment solutions.'
  },
  {
    id: 2,
    question: 'How are your fees structured?',
    answer: 'Our fees are transparent and aligned with your success. For retail clients, we charge a 2% annual advisory fee on Assets Under Advisory (AUA). For corporate clients, we work on success-based fee models or equity arrangements.'
  },
  {
    id: 3,
    question: 'What is your investment philosophy?',
    answer: 'We believe in disciplined, research-driven investment strategies focused on capital preservation and long-term wealth creation through diversified asset allocation across equity, fixed income, metals, and alternatives.'
  },
  {
    id: 4,
    question: 'Are you SEBI compliant?',
    answer: 'Yes, we operate under SEBI compliant fee structures and our analysts are NISM certified, ensuring the highest standards of regulatory compliance.'
  }
]

const Faq = () => {
  const [openId, setOpenId] = useState(null)

  const toggleFaq = (id) => {
    setOpenId(openId === id ? null : id)
  }

  return (
    <section className="bg-[#191919] text-white py-24 px-6 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#4D5324]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-0 left-0 w-80 h-80 bg-[#4D5324]/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="font-sans font-bold text-[#4D5324] text-xs uppercase tracking-[0.25em] block mb-3">
            Inquiries
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="font-sans text-neutral-400 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
            Transparent, straight answers regarding our certifications, investment approach, fee structures, and scope.
          </p>
        </div>

        {/* Accordions Stack */}
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id
            return (
              <div
                key={item.id}
                className={`border-b border-neutral-800 transition-colors duration-300 ${
                  isOpen ? 'bg-[#222222]/40 rounded-xl px-4 sm:px-6' : 'px-2'
                }`}
              >
                <button
                  onClick={() => toggleFaq(item.id)}
                  className="w-full text-left py-6.5 flex justify-between items-center gap-4 cursor-pointer focus:outline-none group"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-base sm:text-lg text-white group-hover:text-[#4D5324] transition-colors duration-200">
                    {item.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all border shrink-0 ${
                      isOpen
                        ? 'bg-[#4D5324] border-[#4D5324] text-white'
                        : 'border-neutral-800 text-[#4D5324] group-hover:border-[#4D5324] group-hover:bg-[#4D5324]/5'
                    }`}
                  >
                    {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                  </div>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? 'max-h-[300px] opacity-100 pb-6' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="font-sans text-xs sm:text-sm leading-relaxed text-neutral-400 max-w-2xl">
                    {item.answer}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Faq