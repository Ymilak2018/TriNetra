import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, GitMerge, ArrowRight } from 'lucide-react';

const CARDS = [
  {
    id: 1,
    badge: "Phishing Simulation",
    icon: <Bot className="w-4 h-4" />,
    title: "Launch Campaigns in Minutes, Not Weeks",
    description: "Design targeted phishing scenarios using a library of realistic templates and deploy them to any user group instantly.",
    image: "https://images.pexels.com/photos/35536539/pexels-photo-35536539.jpeg",
    content: (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.3 }}
        className="absolute bottom-32 right-8 flex gap-4 hidden md:flex"
      >
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 w-64 shadow-xl border border-white/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full">CONFIGURE</span>
          </div>
          <div className="bg-white rounded-xl p-3 shadow-sm mb-3 text-xs">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-[10px]">U</div>
              <div>
                <p className="font-semibold text-gray-800 leading-tight">User 12</p>
                <p className="text-gray-500 text-[10px]">Hey there, can we book a call for Monday, please?</p>
              </div>
            </div>
          </div>
          <h4 className="font-bold text-gray-900 text-sm">Step 1:</h4>
          <p className="text-gray-600 text-xs mt-1">Upload your target user group and select a phishing template.</p>
        </div>

        <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 w-48 shadow-xl border border-white/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full">TRACK</span>
          </div>
          <div className="h-20 flex items-end gap-2 mb-4">
            <div className="w-full bg-white/50 rounded-t-md h-[40%]" />
            <div className="w-full bg-white/50 rounded-t-md h-[70%]" />
            <div className="w-full bg-teal-500 rounded-t-md h-[90%]" />
            <div className="w-full bg-white/50 rounded-t-md h-[60%]" />
          </div>
          <h4 className="font-bold text-gray-900 text-sm">Step 2:</h4>
          <p className="text-gray-600 text-xs mt-1">Monitor open rates, click rates, and credential submission in real time.</p>
        </div>
      </motion.div>
    )
  },
  {
    id: 2,
    badge: "Risk Analytics",
    icon: <GitMerge className="w-4 h-4" />,
    title: "Know Exactly Where You're Exposed",
    description: "Visualize vulnerability patterns across departments, roles, and locations with live dashboards and exportable risk reports.",
    image: "https://images.pexels.com/photos/127430/pexels-photo-127430.jpeg",
    content: null
  }
];

export const CardReveal = () => {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <section className="bg-bg py-24 w-full">
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">

        {/* Header */}
        <div className="mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-4 tracking-tight max-w-2xl">
            Proactive security, built into your workflow.
          </h2>
          <p className="text-lg text-black/70 leading-relaxed max-w-3xl">
            From phishing campaigns to incident response drills — CyberShield gives administrators the tools to design, run, and learn from realistic attack simulations.
          </p>
        </div>

        {/* Cards Container */}
        <div className="flex flex-col md:flex-row gap-6 h-[800px] md:h-[550px] w-full">
          {CARDS.map((card) => {
            const isExpanded = expandedId === card.id;
            const isCollapsed = expandedId !== null && expandedId !== card.id;

            return (
              <motion.div
                key={card.id}
                layout
                onClick={() => setExpandedId(isExpanded ? null : card.id)}
                className="relative rounded-[40px] overflow-hidden cursor-pointer group"
                initial={false}
                animate={{
                  flex: isExpanded ? 2.5 : isCollapsed ? 1 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 150,
                  damping: 20,
                  mass: 0.8
                }}
              >
                {/* Background Image */}
                <motion.div className="absolute inset-0 w-full h-full">
                  <motion.img
                    src={card.image}
                    alt={card.title}
                    className={`w-full h-full object-cover rounded-[40px] transition-transform duration-1000 ease-out ${isExpanded ? 'scale-105' : 'scale-100 group-hover:scale-110'}`}
                  />
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/80 rounded-[40px]" />
                </motion.div>

                {/* Top Badge & Arrow */}
                <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-20">
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-full pl-3 pr-4 py-2 text-white border border-white/20">
                    {card.icon}
                    <span className="text-sm font-medium">{card.badge}</span>
                  </div>
                  <motion.div
                    className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white"
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </div>

                {/* Floating Content (Only when expanded) */}
                <AnimatePresence>
                  {isExpanded && card.content && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-10"
                    >
                      {card.content}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom Text Content */}
                <motion.div
                  layout
                  className="absolute bottom-8 left-8 right-8 z-20 flex flex-col justify-end"
                >
                  <motion.h3
                    layout="position"
                    className={`font-semibold text-white tracking-tight ${isExpanded ? 'text-4xl md:text-5xl mb-3' : 'text-3xl md:text-4xl'}`}
                  >
                    {card.title}
                  </motion.h3>

                  <AnimatePresence mode="popLayout">
                    {isExpanded && (
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10, display: 'none' }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        className="text-white/80 text-lg max-w-md"
                      >
                        {card.description}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
