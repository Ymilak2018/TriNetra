import { useState, useEffect } from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { CTASection } from '@/components/landing/ui/hero-dithering-card';
import { ProblemSolvers } from '@/components/landing/ProblemSolvers';
import { TestimonialCarousel } from '@/components/landing/TestimonialCarousel';
import { VideoCTA } from '@/components/landing/VideoCTA';
import { CardReveal } from '@/components/landing/CardReveal';
import { Releases } from '@/components/landing/Releases';
import { Footer } from '@/components/landing/Footer';
import { motion } from 'motion/react';

import { Link } from 'react-router-dom';
import { Logo } from '@/components/landing/Logo';

export default function LandingPage() {
  const [showCookieBanner, setShowCookieBanner] = useState(true);

  useEffect(() => {
    // Remove dark class for landing page to match original light theme
    document.documentElement.classList.remove('dark');
    return () => {
      // Restore dark class for dashboard if needed
      document.documentElement.classList.add('dark');
    };
  }, []);

  return (
    <div className="landing-page-root min-h-screen bg-bg selection:bg-brand/20 selection:text-brand relative text-text-primary font-sans">
      {/* Navbar with Auth logic passed through or handled here */}
      <Navbar />

      {/* Top Left Logo (Moved outside Navbar) */}
      <div className="fixed top-6 left-[36px] md:top-8 md:left-[52px] z-[60]">
        <Link to="/" className="flex items-center group justify-center">
          <Logo className="w-[170px] h-[90px] md:w-[200px] md:h-[100px]" />
        </Link>
      </div>
      <main className="relative">
        <div className="sticky top-0 z-0">
          <CTASection />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
          className="relative z-10 bg-white"
        >
          <ProblemSolvers />
          <TestimonialCarousel />
          <VideoCTA />
          <CardReveal />
          <Releases />
        </motion.div>
      </main>

      <Footer />

      {/* Cookie Banner */}
      {showCookieBanner && (
        <motion.div
          initial={{ y: 100, x: '-50%', opacity: 0 }}
          animate={{ y: 0, x: '-50%', opacity: 1 }}
          transition={{ delay: 2, duration: 0.5 }}
          className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-3rem)] max-w-2xl bg-white border border-[#E8E8E8] shadow-2xl rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <p className="text-sm text-black/70 text-center md:text-left">
            We use cookies to improve your experience and analyze our traffic. By clicking "Accept all", you consent to our use of cookies.
          </p>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setShowCookieBanner(false)}
              className="text-sm font-semibold text-black/70 hover:underline"
            >
              Customize
            </button>
            <button
              onClick={() => setShowCookieBanner(false)}
              className="bg-[#1A1A1A] text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-black transition-colors"
            >
              Accept all
            </button>
          </div>
        </motion.div>
      )}


    </div>
  );
}
