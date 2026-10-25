// import React from 'react';
// import { Star } from 'lucide-react';

// // Add your actual testimonials here
// const TESTIMONIALS = [
//   {
//     id: 1,
//     author: 'Achyut Godbole',
//     quote: 'As a retired individual it becomes very difficult to understand the new financial schemes, fortunately Poseidon was a very good choice, because it was a one stop solution to all financial management and the returns are very well aligned with the client. I wanted my funds to be safe and still grow so I got nearly 5 % return for the first quarter itself.',
//     rating: 5
//   },
//   {
//     id: 2,
//     author: 'Radhika Chitale',
//     quote: 'Mr Atharva Chitale has been professional, trustworthy & skilled as my portfolio manager. His analytical approach, timely actions during uncertain markets, and clear communication have consistently improved my ROI. Always available to solve doubts',
//     rating: 5
//   }
// ];

// const Testimonials = () => {
//   // Triple the testimonials for seamless scrolling
//   const duplicatedTestimonials = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

//   return (
//     <section className="w-full bg-[#F6F6F2] py-24">
//       {/* Header - Dark background */}
//       <header className="bg-[#323617] text-[#F6F6F2] text-center py-20 px-6 relative border-b border-[#E5E5E5]">
//         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(77,83,36,0.08),transparent_60%)]" />
//         <div className="max-w-4xl mx-auto relative z-10">
//           <span className="inline-block px-3 py-1 bg-accent text-[#F6F6F2] text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
//             Our Validation
//           </span>
//           <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6 text-[#F6F6F2]">
//             Client Chronicles & Trust
//           </h1>
//           <p className="font-sans text-[#F6F6F2] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
//             Verify the strategic analytical precision of PlanPoseidon through direct experiences logged by founders and portfolio builders.
//           </p>
//         </div>
//       </header>

//       {/* Testimonials Scrolling Section */}
//       <div className="w-full overflow-hidden py-4 relative">
//         {/* Fade edges */}
//         <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-[#F6F6F2] to-transparent z-10 pointer-events-none" />
//         <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-[#F6F6F2] to-transparent z-10 pointer-events-none" />

//         <div className="ticker-viewport w-full overflow-hidden">
//           <div className="ticker-track flex gap-8 w-max">
//             {duplicatedTestimonials.map((item, idx) => (
//               <div
//                 key={idx}
//                 className="ticker-slide w-[320px] sm:w-[420px] h-[400px] sm:h-[340px] shrink-0 bg-white p-8 rounded-2xl border border-neutral-200 shadow-[0_4px_30px_rgba(0,0,0,0.015)] hover:border-accent hover:shadow-[0_10px_35px_rgba(0,0,0,0.03)] transition-all duration-300 flex flex-col justify-between"
//               >
//                 <div>
//                   {/* Star Ratings */}
//                   <div className="flex gap-1 text-accent mb-6">
//                     {Array.from({ length: item.rating }).map((_, s) => (
//                       <Star key={s} size={15} fill="currentColor" className="text-accent" />
//                     ))}
//                   </div>

//                   {/* Testimonial Quote */}
//                   <p className={`font-serif italic text-[#191919] leading-relaxed mb-6 text-neutral-700 ${
//                     item.quote.length > 200 ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'
//                   }`}>
//                     "{item.quote}"
//                   </p>
//                 </div>

//                 {/* Author Info */}
//                 <div className="flex items-center gap-3.5 border-t border-neutral-100 pt-6 mt-auto">
//                   <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center font-serif text-accent font-bold text-sm">
//                     {item.author[0]}
//                   </div>
//                   <div>
//                     <h4 className="font-sans font-bold text-xs sm:text-sm text-[#191919]">
//                       {item.author}
//                     </h4>
//                     <p className="font-sans text-[10px] sm:text-xs text-neutral-400">
//                       {item.role}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Testimonials;







// import React from 'react';
// import {
//   Star,
//   Quote,
//   ArrowUpRight,
//   ShieldCheck,
//   MessageCircle,
// } from 'lucide-react';
// import { motion } from 'framer-motion';

// const TESTIMONIALS = [
//   {
//     id: 1,
//     author: 'Achyut Godbole',
//     role: 'Client',
//     quote:
//       'As a retired individual it becomes very difficult to understand the new financial schemes, fortunately Poseidon was a very good choice, because it was a one stop solution to all financial management and the returns are very well aligned with the client. I wanted my funds to be safe and still grow so I got nearly 5 % return for the first quarter itself.',
//     rating: 5,
//   },
//   {
//     id: 2,
//     author: 'Radhika Chitale',
//     role: 'Client',
//     quote:
//       'Mr Atharva Chitale has been professional, trustworthy & skilled as my portfolio manager. His analytical approach, timely actions during uncertain markets, and clear communication have consistently improved my ROI. Always available to solve doubts.',
//     rating: 5,
//   },
// ];

// const ease = [0.22, 1, 0.36, 1];

// const StarRating = ({ rating }) => (
//   <div
//     className="flex items-center gap-1"
//     aria-label={`${rating} out of 5 stars`}
//   >
//     {Array.from({ length: 5 }, (_, index) => (
//       <Star
//         key={index}
//         size={14}
//         strokeWidth={1.5}
//         className={
//           index < rating
//             ? 'fill-[#B9C484] text-[#B9C484]'
//             : 'text-white/20'
//         }
//       />
//     ))}
//   </div>
// );

// const TestimonialCard = ({ item }) => (
//   <article className="group relative flex h-full min-h-[350px] w-[320px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E5E6DC] bg-white p-6 shadow-[0_8px_30px_rgba(31,34,22,0.035)] transition-all duration-500 hover:-translate-y-1 hover:border-[#BFC89A] hover:shadow-[0_20px_45px_rgba(31,34,22,0.09)] sm:min-h-[370px] sm:w-[420px] sm:p-8">
//     {/* Decorative quotation mark */}
//     <div
//       aria-hidden="true"
//       className="pointer-events-none absolute -right-2 -top-4 font-serif text-[140px] leading-none text-[#F1F2E9] transition-colors duration-500 group-hover:text-[#E9EDDB]"
//     >
//       ”
//     </div>

//     <div className="relative z-10 flex items-center justify-between gap-4">
//       <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E9D9] bg-[#F5F6EF] text-[#697540] transition-all duration-300 group-hover:border-[#CBD3AF] group-hover:bg-[#E9EDDC]">
//         <Quote size={19} strokeWidth={1.5} />
//       </div>

//       <StarRating rating={item.rating} />
//     </div>

//     <div className="relative z-10 mt-7 flex-1">
//       <p className="font-serif text-base leading-7 text-[#414238] sm:text-[17px] sm:leading-[1.85]">
//         “{item.quote}”
//       </p>
//     </div>

//     <div className="relative z-10 mt-7 border-t border-[#ECEDE5] pt-5">
//       <div className="flex items-center gap-3.5">
//         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DDE2CC] bg-[#EEF0E5] font-serif text-base text-[#59632F]">
//           {item.author
//             .split(' ')
//             .map((part) => part[0])
//             .join('')
//             .slice(0, 2)}
//         </div>

//         <div className="min-w-0 flex-1">
//           <h3 className="truncate text-sm font-semibold text-[#292B23]">
//             {item.author}
//           </h3>
//           <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#858779]">
//             {item.role}
//           </p>
//         </div>

//         <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E9E1] text-[#798451] transition-all duration-300 group-hover:border-[#CBD3AF] group-hover:bg-[#F4F6EC]">
//           <ArrowUpRight size={15} />
//         </div>
//       </div>
//     </div>
//   </article>
// );

// const Testimonials = () => {
//   // Repeat the items to create a continuous horizontal marquee.
//   const marqueeItems = [...TESTIMONIALS, ...TESTIMONIALS];

//   return (
//     <section
//       id="testimonials"
//       className="relative isolate overflow-hidden bg-[#F7F7F2]"
//     >
//       {/* Dark editorial header */}
//       <div className="relative overflow-hidden bg-[#1B1D16] px-5 py-20 text-white sm:px-8 sm:py-24 lg:py-28">
//         {/* Ambient lighting */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute inset-0 overflow-hidden"
//         >
//           <div className="absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-[#8A9650]/15 blur-[120px]" />
//           <div className="absolute -bottom-48 -right-24 h-[380px] w-[380px] rounded-full bg-[#737D3D]/10 blur-[110px]" />

//           <div
//             className="absolute inset-0 opacity-[0.04]"
//             style={{
//               backgroundImage:
//                 'linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)',
//               backgroundSize: '72px 72px',
//             }}
//           />
//         </div>

//         <motion.div
//           initial={{ opacity: 0, y: 24 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true, amount: 0.25 }}
//           transition={{ duration: 0.75, ease }}
//           className="relative z-10 mx-auto max-w-7xl"
//         >
//           <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
//             <div className="lg:col-span-8">
//               <div className="mb-6 inline-flex items-center gap-3">
//                 <span className="h-px w-10 bg-[#BBC487]" />
//                 <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C5CD9B] sm:text-xs">
//                   Client Perspectives
//                 </span>
//               </div>

//               <h2 className="max-w-4xl font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#F6F6EF] sm:text-5xl lg:text-7xl">
//                 Trust is built
//                 <span className="block italic text-[#BBC487]">
//                   through experience.
//                 </span>
//               </h2>

//               <p className="mt-6 max-w-2xl text-sm leading-7 text-[#B4B6A9] sm:text-base sm:leading-8">
//                 Every financial journey is personal. Discover what our
//                 clients have shared about their experiences with Poseidon.
//               </p>
//             </div>

//             <div className="lg:col-span-4 lg:justify-self-end">
//               <div className="flex items-center gap-4 border-t border-white/15 pt-5 lg:max-w-xs">
//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#BBC487]/25 bg-[#BBC487]/10 text-[#C5CD9B]">
//                   <MessageCircle size={19} strokeWidth={1.5} />
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium text-[#F0F0E8]">
//                     Real client perspectives
//                   </p>
//                   <p className="mt-1 text-xs leading-5 text-[#A7AA9B]">
//                     Personal experiences, shared in their own words.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.div>
//       </div>

//       {/* Testimonial marquee */}
//       <div className="relative py-12 sm:py-16 lg:py-20">
//         <div className="mx-auto mb-7 flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
//           <div>
//             <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#697540]">
//               Shared Experiences
//             </p>
//             <p className="mt-2 text-xs text-[#858779] sm:text-sm">
//               Insights from our clients
//             </p>
//           </div>

//           <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.13em] text-[#858779]">
//             <span className="h-1.5 w-1.5 rounded-full bg-[#879452]" />
//             <span>Move over a card to pause</span>
//           </div>
//         </div>

//         {/* Edge fades */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#F7F7F2] to-transparent sm:w-20 lg:w-32"
//         />
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#F7F7F2] to-transparent sm:w-20 lg:w-32"
//         />

//         <div className="overflow-hidden">
//           <div className="testimonial-marquee-track flex w-max gap-5 pl-5 sm:gap-7 sm:pl-7">
//             {marqueeItems.map((item, index) => (
//               <div
//                 key={`${item.id}-${index}`}
//                 className="testimonial-marquee-item"
//               >
//                 <TestimonialCard item={item} />
//               </div>
//             ))}
//           </div>
//         </div>

//         <div className="mx-auto mt-9 flex max-w-7xl items-center gap-3 px-5 sm:px-8 lg:px-10">
//           <ShieldCheck
//             size={15}
//             strokeWidth={1.6}
//             className="shrink-0 text-[#697540]"
//           />
//           <p className="text-[10px] leading-5 text-[#858779] sm:text-xs">
//             Testimonials reflect individual experiences and are not a
//             guarantee of future investment performance.
//           </p>
//         </div>
//       </div>

//       {/* Local marquee animation and accessibility support */}
//       <style>{`
//         .testimonial-marquee-track {
//           animation: testimonial-scroll 42s linear infinite;
//           will-change: transform;
//         }

//         .testimonial-marquee-track:hover,
//         .testimonial-marquee-track:focus-within {
//           animation-play-state: paused;
//         }

//         @keyframes testimonial-scroll {
//           from {
//             transform: translateX(0);
//           }
//           to {
//             transform: translateX(-50%);
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .testimonial-marquee-track {
//             animation: none;
//             transform: none;
//           }
//         }
//       `}</style>
//     </section>
//   );
// };

// export default Testimonials;



import React from 'react'
import {
  Star,
  Quote,
  ArrowUpRight,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

const TESTIMONIALS = [
  {
    id: 1,
    author: 'Achyut Godbole',
    role: 'Client',
    quote:
      'As a retired individual it becomes very difficult to understand the new financial schemes, fortunately Poseidon was a very good choice, because it was a one stop solution to all financial management and the returns are very well aligned with the client. I wanted my funds to be safe and still grow so I got nearly 5 % return for the first quarter itself.',
    rating: 5,
  },
  {
    id: 2,
    author: 'Radhika Chitale',
    role: 'Client',
    quote:
      'Mr Atharva Chitale has been professional, trustworthy & skilled as my portfolio manager. His analytical approach, timely actions during uncertain markets, and clear communication have consistently improved my ROI. Always available to solve doubts.',
    rating: 5,
  },
]

const ease = [0.22, 1, 0.36, 1]

const StarRating = ({ rating }) => (
  <div
    className="flex items-center gap-1"
    aria-label={`${rating} out of 5 stars`}
  >
    {Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={13}
        strokeWidth={1.5}
        className={
          index < rating
            ? 'fill-[#A1AD73] text-[#A1AD73]'
            : 'text-[#D7D9CE]'
        }
      />
    ))}
  </div>
)

const TestimonialCard = ({ item }) => (
  <article className="group relative flex h-[330px] w-[290px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E5E7DC] bg-white p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#BBC68F] sm:h-[350px] sm:w-[340px] sm:p-6">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-1 -top-3 font-serif text-[110px] leading-none text-[#F0F2E8] transition-colors group-hover:text-[#E8ECD9]"
    >
      ”
    </div>

    <div className="relative z-10 flex items-center justify-between gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E8D7] bg-[#F4F6ED] text-[#697540]">
        <Quote size={17} strokeWidth={1.6} />
      </div>

      <StarRating rating={item.rating} />
    </div>

    <p className="relative z-10 mt-5 flex-1 overflow-y-auto pr-1 font-serif text-[14px] leading-[1.8] text-[#494B40] [scrollbar-width:thin] sm:text-[15px]">
      “{item.quote}”
    </p>

    <div className="relative z-10 mt-4 border-t border-[#E9EAE2] pt-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DDE2CC] bg-[#EEF1E5] font-serif text-sm text-[#59632F]">
          {item.author
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-[#292B23]">
            {item.author}
          </h3>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#858779]">
            {item.role}
          </p>
        </div>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8E9E1] text-[#798451] transition-colors group-hover:bg-[#F1F4E7]">
          <ArrowUpRight size={15} />
        </div>
      </div>
    </div>
  </article>
)

const Testimonials = () => {
  const shouldReduceMotion = useReducedMotion()

  // Duplicate the cards for a continuous carousel loop.
  const marqueeItems = [...TESTIMONIALS, ...TESTIMONIALS]

  return (
    <section
      id="testimonials"
      className="relative isolate overflow-hidden bg-[#1B1D16] text-white"
    >
      {/* Subtle background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-24 h-72 w-72 rounded-full bg-[#8A9650]/10 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-[#737D3D]/10 blur-[100px]"
      />

      {/* Heading and carousel in one compact section */}
      <div className="relative mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-8 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10 lg:px-12 lg:py-16 xl:gap-14 xl:px-16">
        {/* Left: heading and introduction */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease }}
          className="relative z-10"
        >
          <div className="mb-4 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-[#BBC487]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C5CD9B] sm:text-xs">
              Client Perspectives
            </span>
          </div>

          <h2 className="max-w-xl font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#F6F6EF] sm:text-5xl xl:text-[58px]">
            Trust is built
            <span className="mt-1 block italic text-[#BBC487]">
              through experience.
            </span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-7 text-[#B4B6A9] sm:text-[15px]">
            Every financial journey is personal. Discover what our
            clients have shared about their experiences with Poseidon.
          </p>

          <div className="mt-7 flex items-start gap-3 border-t border-white/10 pt-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BBC487]/25 bg-[#BBC487]/10 text-[#C5CD9B]">
              <MessageCircle size={18} strokeWidth={1.5} />
            </div>

            <div>
              <p className="text-sm font-medium text-[#F0F0E8]">
                Real client perspectives
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-[#A7AA9B]">
                Personal experiences, shared in their own words.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-[10px] text-[#929687]">
            <ShieldCheck size={14} className="shrink-0 text-[#A7B18A]" />
            <span>Individual experiences; outcomes may vary.</span>
          </div>
        </motion.div>

        {/* Right: white testimonial cards */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: 22 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, delay: 0.08, ease }}
          className="relative min-w-0"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className='ml-10 sm:ml-5'>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#BBC487]">
                Shared Experiences
              </p>
              <p className="mt-1 text-xs text-[#A7AA9B]">
                Stories from our clients
              </p>
            </div>


          </div>

          {/* Edge fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-[#1B1D16] to-transparent sm:w-8"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-[#1B1D16] to-transparent sm:w-8"
          />

          <div className="overflow-hidden rounded-2xl py-2">
            <div
              className={`testimonial-marquee-track flex w-max gap-4 sm:gap-5 ${shouldReduceMotion ? 'testimonial-marquee-static' : ''
                }`}
            >
              {marqueeItems.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="testimonial-marquee-item"
                >
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>

          <p className="flex justify-center mt-3 text-right text-[10px] text-[#858A7A]">
            Hover over the cards to pause the movement
          </p>
        </motion.div>
      </div>

      {/* Local animation styles */}
      <style>{`
        .testimonial-marquee-track {
          animation: testimonial-scroll 36s linear infinite;
          will-change: transform;
        }

        .testimonial-marquee-track:hover,
        .testimonial-marquee-track:focus-within {
          animation-play-state: paused;
        }

        @keyframes testimonial-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .testimonial-marquee-track {
            animation: none;
            transform: none;
          }
        }
      `}</style>
    </section>
  )
}

export default Testimonials
