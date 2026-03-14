
import { motion } from 'motion/react';
import { ArrowRight, Zap, Sparkles, Cpu } from 'lucide-react';

const MODELS = [
  {
    id: 'opus',
    name: 'Opus',
    label: 'Most powerful',
    tagline: 'Deep reasoning and complex analysis.',
    icon: <Sparkles className="text-brand" size={24} />,
    chips: ['Docs, slides, spreadsheets', 'Complex analysis', 'Deep research'],
    featured: false
  },
  {
    id: 'sonnet',
    name: 'Sonnet',
    label: 'Powerful & versatile',
    tagline: 'The perfect balance of speed and intelligence.',
    icon: <Cpu className="text-brand" size={24} />,
    chips: ['Writing tasks', 'Fast analysis', 'Task automation'],
    featured: true
  },
  {
    id: 'haiku',
    name: 'Haiku',
    label: 'Fastest',
    tagline: 'Lightweight and near-instant responses.',
    icon: <Zap className="text-brand" size={24} />,
    chips: ['Quick answers', 'Everyday tasks', 'Web search'],
    featured: false
  }
];

export const Models = () => {
  return (
    <section className="bg-white section-padding">
      <div className="container-custom">
        <div className="mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary">
            Trinetra models
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {MODELS.map((model, index) => (
            <motion.div
              key={model.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative p-8 rounded-2xl border transition-all duration-300 group hover:shadow-xl hover:-translate-y-1 ${
                model.featured
                  ? 'border-brand bg-brand-light shadow-md'
                  : 'border-border bg-white'
              }`}
            >
              <div className="mb-6">{model.icon}</div>
              <span className="text-[0.7rem] font-bold text-brand uppercase tracking-wider mb-2 block">
                {model.label}
              </span>
              <h3 className="text-3xl font-bold text-text-primary mb-3">
                {model.name}
              </h3>
              <p className="text-text-secondary text-[0.95rem] mb-8 leading-relaxed">
                {model.tagline}
              </p>

              <div className="flex flex-wrap gap-2 mb-12">
                {model.chips.map(chip => (
                  <span key={chip} className="px-3 py-1.5 bg-white border border-border rounded-full text-[0.75rem] font-medium text-text-secondary">
                    {chip}
                  </span>
                ))}
              </div>

              <a href="#" className="inline-flex items-center gap-2 text-brand font-bold text-sm hover:underline mt-auto">
                Model details <ArrowRight size={16} />
              </a>

              {model.featured && (
                <div className="absolute top-4 right-4 bg-brand text-white text-[0.65rem] font-bold px-2 py-1 rounded uppercase tracking-tighter">
                  Popular
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
