// import React, { useState } from 'react';
// import { Compass, FileCheck, CheckSquare, RefreshCw } from 'lucide-react';

// const PROCESS_STEPS = [
//   {
//     id: 1,
//     title: "Discovery & Assessment",
//     description: "We begin by mapping your financial baseline, goals, and constraints to create a complete picture of your current position and future aspirations."
//   },
//   {
//     id: 2,
//     title: "Strategy Formulation",
//     description: "Customizing a unique wealth blueprint using asset allocation and risk-return optimization models tailored to your specific profile."
//   },
//   {
//     id: 3,
//     title: "Implementation & Integration",
//     description: "Systematic rollout across equity, fixed income, metals, and alternative asset classes with precision execution."
//   },
//   {
//     id: 4,
//     title: "Continuous Monitoring & Optimization",
//     description: "Dynamic tracking and structured rebalancing to ensure lasting alignment with your capital goals and market conditions."
//   }
// ];

// const Process = () => {
//   const [activeStep, setActiveStep] = useState(1);

//   const getStepIcon = (id) => {
//     switch (id) {
//       case 1: return <Compass size={18} className="text-accent" />;
//       case 2: return <FileCheck size={18} className="text-accent" />;
//       case 3: return <CheckSquare size={18} className="text-accent" />;
//       case 4: return <RefreshCw size={18} className="text-accent" />;
//       default: return null;
//     }
//   };

//   const scrollToStep = (id) => {
//     setActiveStep(id);
//     const element = document.getElementById(`process-card-${id}`);
//     if (element) {
//       element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
//     }
//   };

//   return (
//     <section className="bg-[#F6F6F2] py-24 px-6 border-b border-[#E5E5E5]" id="approach">
//       <div className="max-w-6xl mx-auto">
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
//           {/* Left Column - Navigation */}
//           <div className="lg:col-span-5 lg:sticky lg:top-28">
//             <span className="font-sans font-bold text-accent text-xs uppercase tracking-[0.25em] block mb-3">
//               The Protocol
//             </span>
//             <h2 className="font-serif text-3xl sm:text-5xl text-[#191919] leading-tight mb-8">
//               What to expect
//             </h2>

//             <ul className="space-y-1 hidden lg:block">
//               {PROCESS_STEPS.map((step) => (
//                 <li key={step.id}>
//                   <button
//                     onClick={() => scrollToStep(step.id)}
//                     className={`w-full text-left py-4.5 px-6 border-l-2 text-sm font-sans tracking-wide transition-all uppercase font-semibold flex items-center justify-between group cursor-pointer ${
//                       activeStep === step.id
//                         ? 'border-accent text-[#191919] bg-accent/5'
//                         : 'border-neutral-200 text-neutral-400 hover:text-neutral-600 hover:border-neutral-400'
//                     }`}
//                   >
//                     <span>{step.id}. {step.title}</span>
//                     <span className="opacity-0 group-hover:opacity-100 transition-opacity">
//                       {getStepIcon(step.id)}
//                     </span>
//                   </button>
//                 </li>
//               ))}
//             </ul>

//             <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 scrollbar-none">
//               {PROCESS_STEPS.map((step) => (
//                 <button
//                   key={step.id}
//                   onClick={() => scrollToStep(step.id)}
//                   className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
//                     activeStep === step.id
//                       ? 'bg-accent text-white'
//                       : 'bg-white border border-neutral-200 text-neutral-500'
//                   }`}
//                 >
//                   {step.id}. {step.title}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* Right Column - Cards */}
//           <div className="lg:col-span-7 space-y-8">
//             {PROCESS_STEPS.map((step) => (
//               <div
//                 key={step.id}
//                 id={`process-card-${step.id}`}
//                 className={`bg-white p-8 sm:p-12 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
//                   activeStep === step.id
//                     ? 'border-accent shadow-[0_10px_30px_rgba(77,83,36,0.04)] ring-1 ring-accent/10'
//                     : 'border-neutral-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.01)]'
//                 }`}
//                 onMouseEnter={() => setActiveStep(step.id)}
//               >
//                 <div className="absolute top-4 right-8 font-serif text-8xl font-black text-neutral-100 select-none pointer-events-none">
//                   0{step.id}
//                 </div>

//                 <div className="flex items-center gap-3.5 mb-6">
//                   <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
//                     {getStepIcon(step.id)}
//                   </div>
//                   <span className="text-xs font-sans tracking-[0.2em] text-accent uppercase font-bold">
//                     Phase 0{step.id}
//                   </span>
//                 </div>

//                 <h3 className="font-serif text-2xl sm:text-3xl text-[#191919] mb-4 relative z-10">
//                   {step.title}
//                 </h3>

//                 <p className="font-sans text-xs sm:text-sm lg:text-base text-neutral-600 leading-relaxed max-w-xl relative z-10">
//                   {step.description}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Process;


// import React, { useState } from 'react';
// import {
//   Compass,
//   FileCheck,
//   CheckSquare,
//   RefreshCw,
//   ArrowDownRight,
//   ArrowRight,
//   ShieldCheck,
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';

// const PROCESS_STEPS = [
//   {
//     id: 1,
//     title: 'Discovery & Assessment',
//     eyebrow: 'Understand your position',
//     description:
//       'We begin by mapping your financial baseline, goals, and constraints to create a complete picture of your current position and future aspirations.',
//     outcome: 'A clear understanding of your priorities',
//     icon: Compass,
//   },
//   {
//     id: 2,
//     title: 'Strategy Formulation',
//     eyebrow: 'Define your direction',
//     description:
//       'We develop a considered wealth blueprint using asset allocation and risk-return analysis, tailored to your individual profile and objectives.',
//     outcome: 'A strategy shaped around your goals',
//     icon: FileCheck,
//   },
//   {
//     id: 3,
//     title: 'Implementation & Integration',
//     eyebrow: 'Put the plan into action',
//     description:
//       'We structure implementation across relevant asset classes, including equity, fixed income, metals, and alternatives, in line with your agreed strategy.',
//     outcome: 'A structured path from strategy to action',
//     icon: CheckSquare,
//   },
//   {
//     id: 4,
//     title: 'Continuous Monitoring & Optimization',
//     eyebrow: 'Review and refine',
//     description:
//       'We review progress and consider rebalancing as your circumstances, financial priorities, and market conditions evolve.',
//     outcome: 'An ongoing focus on your long-term objectives',
//     icon: RefreshCw,
//   },
// ];

// const ease = [0.22, 1, 0.36, 1];

// const Process = () => {
//   const [activeStep, setActiveStep] = useState(1);

//   const selectStep = (id) => {
//     setActiveStep(id);

//     const element = document.getElementById(`process-card-${id}`);

//     if (element) {
//       element.scrollIntoView({
//         behavior: 'smooth',
//         block: 'center',
//       });
//     }
//   };

//   return (
//     <section
//       id="approach"
//       className="relative isolate overflow-hidden border-y border-[#E4E5DA] bg-[#F7F7F2] py-20 sm:py-24 lg:py-32"
//     >
//       {/* Background decoration */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
//       >
//         <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#A7B17A]/10 blur-[110px]" />
//         <div className="absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-[#A7B17A]/10 blur-[110px]" />

//         <div
//           className="absolute inset-0 opacity-[0.035]"
//           style={{
//             backgroundImage:
//               'linear-gradient(#4D5324 1px, transparent 1px), linear-gradient(90deg, #4D5324 1px, transparent 1px)',
//             backgroundSize: '64px 64px',
//           }}
//         />
//       </div>

//       <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
//         {/* Section introduction */}
//         <motion.div
//           initial={{ opacity: 0, y: 24 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true, amount: 0.2 }}
//           transition={{ duration: 0.7, ease }}
//           className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end"
//         >
//           <div className="lg:col-span-7">
//             <div className="mb-6 flex items-center gap-3">
//               <span className="h-px w-10 bg-[#68733B]" />
//               <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#59632F] sm:text-xs">
//                 Our Approach
//               </span>
//             </div>

//             <h2 className="max-w-3xl font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#22241D] sm:text-5xl lg:text-6xl">
//               A thoughtful process.
//               <span className="mt-1 block italic text-[#65713B]">
//                 A more considered future.
//               </span>
//             </h2>
//           </div>

//           <div className="lg:col-span-5 lg:pb-2 lg:pl-8">
//             <p className="max-w-xl text-sm leading-7 text-[#73766A] sm:text-base sm:leading-8">
//               Good financial decisions start with understanding, develop
//               through careful planning, and evolve through consistent review.
//               Here is how we approach the journey with you.
//             </p>

//             <div className="mt-6 flex items-center gap-3">
//               <ShieldCheck
//                 size={17}
//                 strokeWidth={1.6}
//                 className="text-[#65713B]"
//               />
//               <span className="text-xs font-medium tracking-wide text-[#515448]">
//                 Clarity at every stage
//               </span>
//             </div>
//           </div>
//         </motion.div>

//         {/* Process layout */}
//         <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
//           {/* Left: interactive navigation */}
//           <aside className="lg:col-span-4">
//             <div className="lg:sticky lg:top-28">
//               <div className="mb-5 flex items-center justify-between">
//                 <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#777A6C]">
//                   Your journey
//                 </span>

//                 <span className="font-mono text-xs text-[#65713B]">
//                   0{activeStep} / 04
//                 </span>
//               </div>

//               {/* Overall progress */}
//               <div
//                 className="mb-7 h-1 overflow-hidden rounded-full bg-[#E4E6DA]"
//                 role="progressbar"
//                 aria-label="Process navigation progress"
//                 aria-valuemin={1}
//                 aria-valuemax={4}
//                 aria-valuenow={activeStep}
//               >
//                 <motion.div
//                   className="h-full rounded-full bg-[#65713B]"
//                   animate={{ width: `${(activeStep / 4) * 100}%` }}
//                   transition={{ duration: 0.45, ease }}
//                 />
//               </div>

//               <nav
//                 aria-label="Process steps"
//                 className="hidden lg:block"
//               >
//                 <div className="relative">
//                   <div className="absolute bottom-7 left-[19px] top-7 w-px bg-[#DFE1D5]" />

//                   <div className="space-y-2">
//                     {PROCESS_STEPS.map((step) => {
//                       const Icon = step.icon;
//                       const isActive = activeStep === step.id;

//                       return (
//                         <button
//                           key={step.id}
//                           type="button"
//                           onClick={() => selectStep(step.id)}
//                           aria-current={isActive ? 'step' : undefined}
//                           className={`group relative flex w-full cursor-pointer items-center gap-4 rounded-xl border px-4 py-4 text-left transition-all duration-300 ${isActive
//                               ? 'border-[#DDE1CC] bg-white shadow-[0_8px_25px_rgba(40,44,25,0.055)]'
//                               : 'border-transparent hover:border-[#E6E7DD] hover:bg-white/60'
//                             }`}
//                         >
//                           <span
//                             className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isActive
//                                 ? 'border-[#65713B] bg-[#65713B] text-white'
//                                 : 'border-[#DDE0D2] bg-[#F7F7F2] text-[#818574] group-hover:border-[#A8B17B] group-hover:text-[#59632F]'
//                               }`}
//                           >
//                             {isActive ? (
//                               <Icon size={17} strokeWidth={1.7} />
//                             ) : (
//                               <span className="font-mono text-xs">
//                                 0{step.id}
//                               </span>
//                             )}
//                           </span>

//                           <span className="min-w-0 flex-1">
//                             <span
//                               className={`block text-sm font-semibold leading-5 transition-colors ${isActive
//                                   ? 'text-[#292B22]'
//                                   : 'text-[#74766B] group-hover:text-[#37392F]'
//                                 }`}
//                             >
//                               {step.title}
//                             </span>

//                             <span className="mt-1 block text-[10px] uppercase tracking-[0.12em] text-[#929487]">
//                               {step.eyebrow}
//                             </span>
//                           </span>

//                           <ArrowRight
//                             size={15}
//                             className={`shrink-0 transition-all duration-300 ${isActive
//                                 ? 'translate-x-0 text-[#65713B] opacity-100'
//                                 : '-translate-x-1 text-[#8C8F80] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
//                               }`}
//                           />
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </nav>

//               {/* Mobile step navigation */}
//               <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
//                 {PROCESS_STEPS.map((step) => (
//                   <button
//                     key={step.id}
//                     type="button"
//                     onClick={() => selectStep(step.id)}
//                     aria-current={
//                       activeStep === step.id ? 'step' : undefined
//                     }
//                     className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold transition-all duration-300 ${activeStep === step.id
//                         ? 'border-[#65713B] bg-[#65713B] text-white'
//                         : 'border-[#E0E2D6] bg-white text-[#696C60]'
//                       }`}
//                   >
//                     <span className="font-mono">0{step.id}</span>
//                     <span>{step.title}</span>
//                   </button>
//                 ))}
//               </div>

//               <div className="mt-7 hidden border-t border-[#E2E4D9] pt-5 lg:block">
//                 <p className="text-xs leading-6 text-[#858779]">
//                   Every stage builds on the last, creating a more structured
//                   approach to your financial priorities.
//                 </p>
//               </div>
//             </div>
//           </aside>

//           {/* Right: process cards */}
//           <div className="space-y-5 lg:col-span-8 lg:space-y-6">
//             {PROCESS_STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isActive = activeStep === step.id;

//               return (
//                 <motion.article
//                   key={step.id}
//                   id={`process-card-${step.id}`}
//                   initial={{ opacity: 0, y: 24 }}
//                   whileInView={{ opacity: 1, y: 0 }}
//                   viewport={{ once: true, amount: 0.12 }}
//                   transition={{
//                     duration: 0.6,
//                     delay: index * 0.08,
//                     ease,
//                   }}
//                   onMouseEnter={() => setActiveStep(step.id)}
//                   onFocusCapture={() => setActiveStep(step.id)}
//                   className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border bg-white p-6 transition-all duration-300 sm:p-8 lg:p-9 ${isActive
//                       ? 'border-[#C9D0B0] shadow-[0_18px_45px_rgba(40,44,25,0.07)]'
//                       : 'border-[#E7E8E0] shadow-[0_4px_20px_rgba(40,44,25,0.025)] hover:border-[#D8DCCB]'
//                     }`}
//                 >
//                   {/* Active accent */}
//                   <motion.div
//                     aria-hidden="true"
//                     className="absolute bottom-0 left-0 top-0 w-1 origin-top bg-[#65713B]"
//                     initial={false}
//                     animate={{
//                       scaleY: isActive ? 1 : 0,
//                       opacity: isActive ? 1 : 0,
//                     }}
//                     transition={{ duration: 0.3, ease }}
//                   />

//                   {/* Large decorative number */}
//                   <span
//                     aria-hidden="true"
//                     className={`pointer-events-none absolute -right-1 -top-7 select-none font-serif text-[110px] font-normal leading-none tracking-tighter transition-colors duration-300 sm:-right-2 sm:-top-9 sm:text-[145px] ${isActive ? 'text-[#F0F1E8]' : 'text-[#F5F5F0]'
//                       }`}
//                   >
//                     0{step.id}
//                   </span>

//                   <div className="relative z-10">
//                     <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
//                       <div className="flex items-center gap-3">
//                         <div
//                           className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${isActive
//                               ? 'bg-[#65713B] text-white'
//                               : 'bg-[#F0F2E8] text-[#65713B] group-hover:bg-[#E7EAD9]'
//                             }`}
//                         >
//                           <Icon size={19} strokeWidth={1.6} />
//                         </div>

//                         <div>
//                           <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#65713B]">
//                             Phase 0{step.id}
//                           </span>
//                           <span className="mt-1 block text-[10px] text-[#929487]">
//                             {step.eyebrow}
//                           </span>
//                         </div>
//                       </div>

//                       <span
//                         className={`rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] transition-colors ${isActive
//                             ? 'border-[#DCE1CC] bg-[#F7F8F2] text-[#65713B]'
//                             : 'border-[#EBECE5] text-[#9A9C91]'
//                           }`}
//                       >
//                         Step {step.id} of 4
//                       </span>
//                     </div>

//                     <h3 className="max-w-xl font-serif text-2xl font-normal leading-snug tracking-tight text-[#26281F] sm:text-3xl">
//                       {step.title}
//                     </h3>

//                     <p className="mt-4 max-w-2xl text-sm leading-7 text-[#77796E] sm:text-[15px] sm:leading-8">
//                       {step.description}
//                     </p>

//                     <AnimatePresence initial={false}>
//                       {isActive && (
//                         <motion.div
//                           initial={{ opacity: 0, height: 0, y: 6 }}
//                           animate={{ opacity: 1, height: 'auto', y: 0 }}
//                           exit={{ opacity: 0, height: 0, y: 6 }}
//                           transition={{ duration: 0.3, ease }}
//                           className="overflow-hidden"
//                         >
//                           <div className="mt-7 flex items-start gap-3 border-t border-[#ECEDE6] pt-5">
//                             <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF0E3] text-[#65713B]">
//                               <CheckSquare size={13} />
//                             </div>

//                             <div>
//                               <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#858878]">
//                                 The focus
//                               </span>
//                               <p className="mt-1 text-sm font-medium leading-6 text-[#44473A]">
//                                 {step.outcome}
//                               </p>
//                             </div>
//                           </div>
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   </div>
//                 </motion.article>
//               );
//             })}

//             {/* Closing note */}
//             <motion.div
//               initial={{ opacity: 0, y: 15 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true, amount: 0.3 }}
//               transition={{ duration: 0.5, ease }}
//               className="flex items-start gap-4 rounded-2xl border border-[#E3E5D9] bg-[#EFF1E7]/70 p-5 sm:p-6"
//             >
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#65713B] shadow-sm">
//                 <RefreshCw size={17} strokeWidth={1.6} />
//               </div>

//               <div>
//                 <h3 className="text-sm font-semibold text-[#34362B]">
//                   A process that evolves with you
//                 </h3>
//                 <p className="mt-2 text-xs leading-6 text-[#77796D] sm:text-sm">
//                   Your priorities may change over time. Regular review helps
//                   keep the strategy relevant to your circumstances and
//                   long-term objectives.
//                 </p>
//               </div>

//               <ArrowDownRight
//                 size={18}
//                 className="ml-auto hidden shrink-0 text-[#899365] sm:block"
//               />
//             </motion.div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Process;





import React, { useState } from 'react';
import {
  Compass,
  FileCheck,
  CheckSquare,
  RefreshCw,
  ShieldCheck,
  ArrowUpRight,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PROCESS_STEPS = [
  {
    id: 1,
    title: 'Discovery & Assessment',
    eyebrow: 'Understand your position',
    description:
      'We begin by mapping your financial baseline, goals, and constraints to create a complete picture of your current position and future aspirations.',
    outcome: 'A clear understanding of your priorities',
    icon: Compass,
  },
  {
    id: 2,
    title: 'Strategy Formulation',
    eyebrow: 'Define your direction',
    description:
      'We develop a considered wealth blueprint using asset allocation and risk-return analysis, tailored to your individual profile and objectives.',
    outcome: 'A strategy shaped around your goals',
    icon: FileCheck,
  },
  {
    id: 3,
    title: 'Implementation & Integration',
    eyebrow: 'Put the plan into action',
    description:
      'We structure implementation across relevant asset classes, including equity, fixed income, metals, and alternatives, in line with your agreed strategy.',
    outcome: 'A structured path from strategy to action',
    icon: CheckSquare,
  },
  {
    id: 4,
    title: 'Continuous Monitoring & Optimization',
    eyebrow: 'Review and refine',
    description:
      'We review progress and consider rebalancing as your circumstances, financial priorities, and market conditions evolve.',
    outcome: 'An ongoing focus on your long-term objectives',
    icon: RefreshCw,
  },
];

const ease = [0.22, 1, 0.36, 1];

const Process = () => {
  const [activeStep, setActiveStep] = useState(1);

  const selectStep = (id) => {
    setActiveStep(Math.max(1, Math.min(4, id)));
  };

  const activeIndex = activeStep - 1;
  const active = PROCESS_STEPS[activeIndex];
  const ActiveIcon = active.icon;

  const previous = PROCESS_STEPS[activeIndex - 1];
  const next = PROCESS_STEPS[activeIndex + 1];

  const goPrevious = () => {
    if (activeStep > 1) selectStep(activeStep - 1);
  };

  const goNext = () => {
    if (activeStep < PROCESS_STEPS.length) selectStep(activeStep + 1);
  };

  return (
    <section
      id="approach"
      className="relative isolate overflow-hidden border-y border-[#E4E5DA] bg-[#F7F7F2] py-20 sm:py-24 lg:py-28"
    >
      {/* Background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#A7B17A]/10 blur-[110px]" />
        <div className="absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-[#A7B17A]/10 blur-[110px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#4D5324 1px, transparent 1px), linear-gradient(90deg, #4D5324 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease }}
          className="mb-12 grid gap-7 lg:mb-16 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-[#68733B]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#59632F] sm:text-xs">
                Our Approach
              </span>
            </div>

            <h2 className="max-w-3xl font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#22241D] sm:text-5xl lg:text-6xl">
              A thoughtful process.
              <span className="mt-1 block italic text-[#65713B]">
                A more considered future.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pl-8">
            <p className="max-w-xl text-sm leading-7 text-[#73766A] sm:text-base sm:leading-8">
              Good financial decisions start with understanding, develop
              through careful planning, and evolve through consistent review.
              Explore each stage of our approach.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <ShieldCheck
                size={17}
                strokeWidth={1.6}
                className="text-[#65713B]"
              />
              <span className="text-xs font-medium text-[#515448]">
                Clarity at every stage
              </span>
            </div>
          </div>
        </motion.div>

        {/* Main interactive experience */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: step selector */}
          <div className="lg:col-span-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#777A6C]">
                Your journey
              </span>
              <span className="font-mono text-xs text-[#65713B]">
                0{activeStep} / 04
              </span>
            </div>

            {/* Progress bar */}
            <div
              className="mb-6 h-1 overflow-hidden rounded-full bg-[#E4E6DA]"
              role="progressbar"
              aria-label="Selected process step"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={activeStep}
            >
              <motion.div
                className="h-full rounded-full bg-[#65713B]"
                animate={{ width: `${(activeStep / 4) * 100}%` }}
                transition={{ duration: 0.4, ease }}
              />
            </div>

            <div className="relative">
              {/* Timeline connector */}
              <div className="absolute bottom-8 left-[21px] top-8 w-px bg-[#DDE0D2]" />

              <div className="space-y-2">
                {PROCESS_STEPS.map((step) => {
                  const Icon = step.icon;
                  const isActive = activeStep === step.id;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => selectStep(step.id)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`group relative flex w-full cursor-pointer items-center gap-4 rounded-xl border px-4 py-4 text-left transition-all duration-300 sm:px-5 ${isActive
                          ? 'border-[#D9DEC8] bg-white shadow-[0_8px_25px_rgba(40,44,25,0.06)]'
                          : 'border-transparent hover:border-[#E6E7DD] hover:bg-white/60'
                        }`}
                    >
                      <span
                        className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isActive
                            ? 'border-[#65713B] bg-[#65713B] text-white'
                            : 'border-[#DDE0D2] bg-[#F7F7F2] text-[#818574] group-hover:border-[#A8B17B]'
                          }`}
                      >
                        {isActive ? (
                          <Icon size={18} strokeWidth={1.7} />
                        ) : (
                          <span className="font-mono text-xs">
                            0{step.id}
                          </span>
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-semibold leading-5 transition-colors ${isActive
                              ? 'text-[#292B22]'
                              : 'text-[#74766B] group-hover:text-[#37392F]'
                            }`}
                        >
                          {step.title}
                        </span>
                        <span className="mt-1 block text-[10px] uppercase tracking-[0.12em] text-[#929487]">
                          {step.eyebrow}
                        </span>
                      </span>

                      <ArrowUpRight
                        size={16}
                        className={`shrink-0 transition-all duration-300 ${isActive
                            ? 'text-[#65713B]'
                            : 'text-[#A0A293] opacity-0 group-hover:opacity-100'
                          }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 hidden max-w-sm text-xs leading-6 text-[#858779] lg:block">
              Select any phase to explore it. The corresponding detail card
              updates instantly alongside your selection.
            </p>
          </div>

          {/* Right: synchronized, layered card carousel */}
          <div className="min-w-0 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#777A6C]">
                Inside each phase
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrevious}
                  disabled={activeStep === 1}
                  aria-label="Previous process step"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DDE0D2] bg-white text-[#59632F] transition hover:border-[#65713B] hover:bg-[#65713B] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronUp size={17} />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={activeStep === 4}
                  aria-label="Next process step"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DDE0D2] bg-white text-[#59632F] transition hover:border-[#65713B] hover:bg-[#65713B] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronDown size={17} />
                </button>
              </div>
            </div>

            {/* The selected card stays centered; neighboring cards peek above and below. */}
            <div className="relative mx-auto w-full max-w-2xl">
              {/* Previous card preview */}
              <div
                className={`relative z-0 mb-[-14px] overflow-hidden rounded-t-2xl border border-b-0 border-[#E0E3D5] bg-[#EBEDE3] transition-all duration-300 ${previous
                    ? 'h-[76px] opacity-100'
                    : 'h-[22px] border-transparent bg-[#EFF0E9] opacity-70'
                  }`}
              >
                {previous && (
                  <button
                    type="button"
                    onClick={() => selectStep(previous.id)}
                    aria-label={`Go to step ${previous.id}: ${previous.title}`}
                    className="flex h-full w-full cursor-pointer items-center gap-3 px-5 text-left sm:px-8"
                  >
                    <span className="font-mono text-xs text-[#89906D]">
                      0{previous.id}
                    </span>
                    <span className="truncate font-serif text-base text-[#767B63] sm:text-lg">
                      {previous.title}
                    </span>
                    <ChevronUp
                      size={15}
                      className="ml-auto shrink-0 text-[#89906D]"
                    />
                  </button>
                )}
              </div>

              {/* Main selected card */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={active.id}
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.99 }}
                  transition={{ duration: 0.32, ease }}
                  className="relative z-10 min-h-[350px] overflow-hidden rounded-2xl border border-[#D7DDC4] bg-white shadow-[0_22px_65px_rgba(39,44,25,0.09)] sm:min-h-[370px] sm:p-1"
                >
                  {/* Decorative number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-8 select-none font-serif text-[130px] font-normal leading-none tracking-tighter text-[#F0F1E8] sm:-right-2 sm:-top-10 sm:text-[165px]"
                  >
                    0{active.id}
                  </span>

                  <div className="relative z-10 flex min-h-[350px] flex-col p-6 sm:min-h-[370px] sm:p-9 lg:p-10">
                    <div className="mb-8 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#65713B] text-white shadow-[0_6px_16px_rgba(101,113,59,0.2)]">
                          <ActiveIcon size={21} strokeWidth={1.6} />
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#65713B]">
                            Phase 0{active.id}
                          </span>
                          <span className="mt-1 block text-[10px] text-[#929487]">
                            {active.eyebrow}
                          </span>
                        </div>
                      </div>

                      <span className="rounded-full border border-[#E2E6D6] bg-[#F7F8F2] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#65713B]">
                        Step {active.id} of 4
                      </span>
                    </div>

                    <h3 className="max-w-lg font-serif text-2xl font-normal leading-snug tracking-tight text-[#26281F] sm:text-3xl lg:text-4xl">
                      {active.title}
                    </h3>

                    <p className="mt-5 max-w-xl text-sm leading-7 text-[#77796E] sm:text-[15px] sm:leading-8">
                      {active.description}
                    </p>

                    <div className="mt-auto pt-8">
                      <div className="flex items-start gap-3 border-t border-[#ECEDE6] pt-5">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF0E3] text-[#65713B]">
                          <CheckSquare size={14} />
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#858878]">
                            The focus
                          </span>
                          <p className="mt-1 text-sm font-medium leading-6 text-[#44473A]">
                            {active.outcome}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>

              {/* Next card preview */}
              <div
                className={`relative z-0 mt-[-14px] overflow-hidden rounded-b-2xl border border-t-0 border-[#E0E3D5] bg-[#EBEDE3] transition-all duration-300 ${next
                    ? 'h-[76px] opacity-100'
                    : 'h-[22px] border-transparent bg-[#EFF0E9] opacity-70'
                  }`}
              >
                {next && (
                  <button
                    type="button"
                    onClick={() => selectStep(next.id)}
                    aria-label={`Go to step ${next.id}: ${next.title}`}
                    className="flex h-full w-full cursor-pointer items-center gap-3 px-5 text-left sm:px-8"
                  >
                    <span className="font-mono text-xs text-[#89906D]">
                      0{next.id}
                    </span>
                    <span className="truncate font-serif text-base text-[#767B63] sm:text-lg">
                      {next.title}
                    </span>
                    <ChevronDown
                      size={15}
                      className="ml-auto shrink-0 text-[#89906D]"
                    />
                  </button>
                )}
              </div>

              {/* Carousel footer */}
              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="text-[10px] uppercase tracking-[0.15em] text-[#858779]">
                  {activeStep === 1
                    ? 'Beginning the journey'
                    : activeStep === 4
                      ? 'Ongoing partnership'
                      : `Stage ${activeStep} of 4`}
                </span>

                <div className="flex items-center gap-1.5">
                  {PROCESS_STEPS.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => selectStep(step.id)}
                      aria-label={`Show step ${step.id}`}
                      aria-current={
                        activeStep === step.id ? 'step' : undefined
                      }
                      className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${activeStep === step.id
                          ? 'w-7 bg-[#65713B]'
                          : 'w-1.5 bg-[#D5D8CA] hover:bg-[#9CA77A]'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Process;
