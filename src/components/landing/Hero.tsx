import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Paperclip, Send } from 'lucide-react';

const TABS = [
  { id: 'write', label: 'Write', prompt: 'Draft a professional email to a potential investor about our new AI platform.', response: 'Subject: Introducing Trinetra - Revolutionizing Enterprise AI\n\nDear Investor,\n\nI hope this email finds you well. I am writing to introduce Trinetra, a next-generation platform designed to help problem solvers build, iterate, and deploy AI applications with unprecedented speed...' },
  { id: 'learn', label: 'Learn', prompt: 'Explain quantum entanglement in simple terms for a high school student.', response: 'Quantum entanglement is a phenomenon where two particles become so deeply linked that they share the same existence. Imagine two magic dice: if you roll one in London and get a 6, the other one in New York will also show a 6 instantly, no matter how far apart they are.' },
  { id: 'code', label: 'Code', prompt: 'Write a React hook for handling local storage with synchronization across tabs.', response: 'import { useState, useEffect } from "react";\n\nexport function useLocalStorage(key, initialValue) {\n  const [storedValue, setStoredValue] = useState(() => {\n    try {\n      const item = window.localStorage.getItem(key);\n      return item ? JSON.parse(item) : initialValue;\n    } catch (error) {\n      return initialValue;\n    }\n  });\n\n  // ... hook implementation' },
  { id: 'research', label: 'Research', prompt: 'Summarize the latest breakthroughs in fusion energy from 2025.', response: 'In 2025, several key breakthroughs were achieved:\n1. Sustained high-pressure plasma for over 10 minutes at the ITER facility.\n2. New superconducting magnet designs reduced cooling requirements by 40%.\n3. AI-driven plasma control systems successfully predicted and prevented instabilities.' },
  { id: 'analyze', label: 'Analyze', prompt: 'Analyze the quarterly growth trends from the attached CSV data.', response: 'Based on the provided data, Q3 showed a significant 15% uptick in user retention compared to Q2. The primary driver appears to be the introduction of the "Pro" tier, which accounted for 40% of new revenue.' },
  { id: 'create', label: 'Create', prompt: 'Generate a creative story about a robot who discovers a love for gardening.', response: 'Unit 742 was designed for structural maintenance, not organic cultivation. But when a stray seed lodged itself in his cooling vent and began to sprout, something shifted in his circuitry. He began to monitor the pH levels of the soil with the same precision he once used for steel stress tests...' },
];

export const Hero = () => {
  const [activeTab, setActiveTab] = useState(TABS[5]);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [showResponse, setShowResponse] = useState(false);

  useEffect(() => {
    setDisplayText('');
    setIsTyping(true);
    setShowResponse(false);
    
    let i = 0;
    const text = activeTab.prompt;
    const interval = setInterval(() => {
      setDisplayText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setIsTyping(false);
        setTimeout(() => setShowResponse(true), 600);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [activeTab]);

  return (
    <section className="bg-white section-padding pt-32 md:pt-40 overflow-hidden">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text-primary leading-[1.1] tracking-tight mb-6 max-w-[560px]">
              Meet your thinking partner
            </h1>
          </motion.div>

          {/* Right Demo Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Tabs */}
            <div className="flex items-center gap-1 mb-4 overflow-x-auto no-scrollbar pb-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-[0.9rem] font-medium rounded-full transition-all ${
                    activeTab.id === tab.id
                      ? 'bg-brand text-white shadow-md ring-2 ring-brand'
                      : 'text-text-secondary hover:bg-black/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Mock UI Card */}
            <div className="bg-white rounded-2xl border border-border shadow-xl overflow-hidden min-h-[400px] flex flex-col">
              {/* Input Area */}
              <div className="p-6 border-b border-border bg-white">
                <div className="bg-surface rounded-xl p-4 border border-border">
                  <div className="font-mono text-[0.95rem] text-text-primary min-h-[60px]">
                    {displayText}
                    {isTyping && <span className="animate-pulse">|</span>}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <Paperclip size={18} className="text-text-secondary cursor-pointer hover:text-brand" />
                    <div className="bg-brand text-white p-1.5 rounded-lg">
                      <Send size={16} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Output Area */}
              <div className="p-6 flex-1 bg-white">
                <AnimatePresence mode="wait">
                  {showResponse ? (
                    <motion.div
                      key={activeTab.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-brand rounded-md flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                          A
                        </div>
                        <div className="text-[0.95rem] text-text-primary leading-relaxed whitespace-pre-wrap">
                          {activeTab.response}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-text-secondary/30">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -z-10 -top-10 -right-10 w-64 h-64 bg-brand/5 rounded-full blur-3xl" />
            <div className="absolute -z-10 -bottom-10 -left-10 w-64 h-64 bg-brand/5 rounded-full blur-3xl" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
