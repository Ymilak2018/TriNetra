import { useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const RELEASES = [
  { id: 1, category: 'Announcement', title: 'TriNetra 2.0: Introducing Multi-Campaign Scheduling', color: 'bg-orange-100 text-orange-700' },
  { id: 2, category: 'Product', title: 'New: Incident Response Drill Builder with Playbook Editor', color: 'bg-blue-100 text-blue-700' },
  { id: 3, category: 'Research', title: '2026 Phishing Vulnerability Report: Key Findings', color: 'bg-green-100 text-green-700' },
  { id: 4, category: 'Product', title: 'Native Integrations for Microsoft Teams, Slack, and Jira', color: 'bg-blue-100 text-blue-700' },
  { id: 5, category: 'Announcement', title: 'Credential Strength Testing Module Now GA', color: 'bg-orange-100 text-orange-700' },
  { id: 6, category: 'Research', title: 'Benchmarking Employee Cyber Awareness Across Industries', color: 'bg-green-100 text-green-700' },
];

export const Releases = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white pb-24 md:pb-32">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-black">
            Explore the latest from TriNetra
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => scroll('left')}
              className="p-2 rounded-full border border-border hover:bg-surface transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 rounded-full border border-border hover:bg-surface transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4"
        >
          {RELEASES.map((release) => (
            <motion.div
              key={release.id}
              whileHover={{ y: -4 }}
              className="min-w-[280px] md:min-w-[340px] flex-shrink-0 snap-start bg-white border border-border rounded-2xl p-6 hover:shadow-lg transition-all cursor-pointer group"
            >
              <span className={`inline-block px-2 py-1 rounded text-[0.7rem] font-bold uppercase tracking-wider mb-4 ${release.color}`}>
                {release.category}
              </span>
              <h3 className="text-lg font-bold text-black mb-8 group-hover:text-brand transition-colors">
                {release.title}
              </h3>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-sm font-semibold text-black/70">Read more</span>
                <ArrowRight size={18} className="text-black/70 group-hover:text-brand group-hover:translate-x-1 transition-all" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
