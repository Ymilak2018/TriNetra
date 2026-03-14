import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, BadgeCheck, Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 1,
    name: "Rachel Nair",
    role: "CISO",
    company: "Meridian Health Systems",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    content: "Before TriNetra, we had no real data on how our staff responded to phishing attempts. Now we run monthly simulations, track behavioral trends, and have <highlight>measurably reduced click rates by 64%</highlight> over two quarters.",
    rating: 5,
    verified: true
  },
  {
    id: 2,
    name: "James Okafor",
    role: "IT Security Lead",
    company: "GlobalEdge Finance",
    avatar: "https://i.pravatar.cc/150?u=marcus",
    content: "The phishing template library and scheduling system <highlight>saved us weeks of setup</highlight>. We ran our first enterprise-wide campaign in under two hours, and the department-level analytics were immediately actionable.",
    rating: 5,
    verified: true
  },
  {
    id: 3,
    name: "Priya Menon",
    role: "Head of InfoSec",
    company: "EduTrust University",
    avatar: "https://i.pravatar.cc/150?u=elena",
    content: "We needed something we could use ethically in an educational setting. TriNetra's <highlight>transparent design and strict no-payload architecture</highlight> gave our compliance team full confidence from day one.",
    rating: 5,
    verified: false
  },
  {
    id: 4,
    name: "Carlos Velez",
    role: "Security Awareness Manager",
    company: "Nexora Corp",
    avatar: "https://i.pravatar.cc/150?u=david",
    content: "The incident response drill module is unlike anything else on the market. We ran a simulated ransomware scenario and it <highlight>exposed three escalation gaps</highlight> in our playbook we never knew existed.",
    rating: 5,
    verified: true
  },
  {
    id: 5,
    name: "Yuki Tanaka",
    role: "SOC Analyst",
    company: "ArcLight Technologies",
    avatar: "https://i.pravatar.cc/150?u=aisha",
    content: "The risk scoring dashboards are <highlight>genuinely powerful</highlight>. I can slice vulnerability data by team, role, or tenure — and that granularity has transformed how we prioritize our training budgets.",
    rating: 5,
    verified: true
  }
];

export const TestimonialCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Auto play logic
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  const renderContent = (content: string) => {
    return content.split(/<highlight>(.*?)<\/highlight>/g).map((part, i) => {
      if (i % 2 === 1) {
        return <span key={i} className="text-brand font-semibold">{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <section className="bg-bg py-32 overflow-hidden relative text-black">
      <div className="container-custom relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6">

        {/* Header */}
        <div className="mb-20 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/5 px-4 py-1.5 text-sm font-medium text-black mb-6">
            Trusted by security teams worldwide
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-black mb-6 tracking-tight">
            Built for the people defending the perimeter
          </h2>
          <p className="text-lg text-black leading-relaxed opacity-90">
            See how forward-thinking security teams are using simulations to measure readiness, close gaps, and build a culture of cyber awareness.
          </p>
        </div>


        {/* Carousel Container */}
        <div
          className="relative h-[450px] md:h-[500px] w-full flex justify-center items-center"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {TESTIMONIALS.map((testimonial, idx) => {
              let offset = idx - activeIndex;
              if (offset < -2) offset += TESTIMONIALS.length;
              if (offset > 2) offset -= TESTIMONIALS.length;

              const isVisible = Math.abs(offset) <= 2;
              if (!isVisible) return null;

              const zIndex = 10 - Math.abs(offset);
              const scale = 1 - Math.abs(offset) * 0.15;
              const rotateY = offset * -15;
              const translateX = offset * 180;
              const zTranslate = -Math.abs(offset) * 100;
              const opacity = 1 - Math.abs(offset) * 0.4;
              const blur = Math.abs(offset) > 0 ? `blur(${Math.abs(offset) * 3}px)` : 'blur(0px)';

              return (
                <motion.div
                  key={testimonial.id}
                  className="absolute w-full max-w-[90%] md:max-w-[600px] bg-white border border-black/5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] rounded-3xl p-8 md:p-10 cursor-pointer will-change-transform"
                  style={{ zIndex, originZ: -200 }}
                  initial={{ opacity: 0, scale: 0.8, x: translateX + (offset > 0 ? 100 : -100) }}
                  animate={{
                    rotateY,
                    scale,
                    x: translateX,
                    z: zTranslate,
                    opacity,
                    filter: blur
                  }}
                  transition={{
                    type: 'spring',
                    damping: 25,
                    stiffness: 120,
                    mass: 0.8
                  }}
                  onClick={() => setActiveIndex(idx)}
                >
                  <div className="flex flex-col h-full gap-6">
                    <div className="flex gap-1 text-brand">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-current" />
                      ))}
                    </div>

                    <p className="text-xl md:text-2xl text-black font-medium leading-[1.6]">
                      "{renderContent(testimonial.content)}"
                    </p>

                    <div className="mt-auto pt-6 flex items-center gap-4">
                      <img
                        src={testimonial.avatar}
                        alt={testimonial.name}
                        className="w-14 h-14 rounded-full border-2 border-white shadow-sm"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-black text-lg">{testimonial.name}</span>
                          {testimonial.verified && <BadgeCheck className="w-4 h-4 text-brand" />}
                        </div>
                        <span className="text-black/70">{testimonial.role}, {testimonial.company}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-center gap-4 mt-8 md:mt-12">
          <button
            onClick={handlePrev}
            className="p-3 rounded-full bg-white border border-black/5 shadow-sm text-black hover:bg-black/5 transition-colors active:scale-95 z-20"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="p-3 rounded-full bg-white border border-black/5 shadow-sm text-black hover:bg-black/5 transition-colors active:scale-95 z-20"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

      </div>

      {/* Decorative background elements */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-brand/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-brand/5 blur-[120px] rounded-full pointer-events-none" />
    </section>
  );
};
