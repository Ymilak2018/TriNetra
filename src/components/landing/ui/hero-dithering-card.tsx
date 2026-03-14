import { ArrowRight } from "lucide-react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"

import { Dithering } from "@paper-design/shaders-react"
import { Link } from "react-router-dom"

const ROLLING_WORDS = ["safely.", "proactively.", "realistically.", "thoroughly.", "confidently."]

export function CTASection() {
  const [isHovered, setIsHovered] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROLLING_WORDS.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="bg-white pt-28 pb-24 lg:pb-32 w-full flex justify-center items-center px-4 md:px-6">
      <div 
        className="w-full max-w-7xl relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative overflow-hidden rounded-[48px] border border-white/10 bg-[#0A0A0A] shadow-2xl min-h-[800px] md:min-h-[800px] flex flex-col items-center justify-center duration-500">
            <div className="absolute inset-0 z-0 pointer-events-none opacity-60 mix-blend-screen">
              <Dithering
                colorBack="#00000000" // Transparent
                colorFront="#EC4E02"  // Accent Orange
                shape="warp"
                type="4x4"
                speed={isHovered ? 0.8 : 0.3}
                className="size-full"
                minPixelRatio={1}
              />
            </div>

          <div className="relative z-10 px-6 pt-28 pb-12 max-w-4xl mx-auto text-center flex flex-col items-center">
            
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/80 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/40 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white/80"></span>
              </span>
              Ethical Attack Simulation
            </div>

            {/* Headline */}
            <h2 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight text-white mb-8 leading-[1.05]">
              Your defenses, <br />
              <span className="text-white">tested </span>
              <div className="inline-grid h-[1.1em] overflow-hidden align-bottom">
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={wordIndex}
                    initial={{ y: "100%", opacity: 0, filter: "blur(8px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: "-100%", opacity: 0, filter: "blur(8px)" }}
                    transition={{ 
                      duration: 0.6, 
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    className="col-start-1 row-start-1 text-white"
                  >
                    {ROLLING_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </h2>
            
            {/* Button */}
            <Link to="/dashboard">
              <button className="mt-16 group relative inline-flex h-14 items-center justify-center gap-3 overflow-hidden rounded-full bg-[#E5E5E5] px-12 text-base font-medium text-black transition-all duration-300 hover:bg-white hover:scale-105 active:scale-95">
                <span className="relative z-10">Start Simulating</span>
                <ArrowRight className="h-5 w-5 relative z-10 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </Link>
          </div>
        </div>


      </div>
    </section>
  )
}
