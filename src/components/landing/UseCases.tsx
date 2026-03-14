import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Paperclip, Send, FileText, Code2, Search, BarChart3, PenTool, CheckCircle2 } from 'lucide-react';

const USE_CASES = [
  {
    id: 'tasks',
    label: 'Tasks',
    icon: <CheckCircle2 size={18} />,
    prompt: 'Organize my messy downloads folder into logical categories and move files accordingly.',
    output: (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-green-600 font-medium text-sm">
          <CheckCircle2 size={16} /> Analysis complete. Organizing 124 files...
        </div>
        <div className="bg-surface rounded-lg p-4 font-mono text-xs space-y-3">
          <div>
            <span className="text-brand">/Documents/Work/</span>
            <div className="pl-4 text-text-secondary">
              <div>Q3_Report_Final.pdf</div>
              <div>Meeting_Notes_Mar12.docx</div>
            </div>
          </div>
          <div>
            <span className="text-brand">/Images/Screenshots/</span>
            <div className="pl-4 text-text-secondary">
              <div>Screen_Shot_2026-03-10.png</div>
              <div>UI_Reference_01.jpg</div>
            </div>
          </div>
          <div>
            <span className="text-brand">/Archives/2025/</span>
            <div className="pl-4 text-text-secondary">
              <div>Old_Project_Backup.zip</div>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'learn',
    label: 'Learn',
    icon: <FileText size={18} />,
    prompt: 'Create a study guide for the upcoming exam on cellular biology, focusing on mitochondria.',
    output: (
      <div className="space-y-4">
        <h4 className="font-bold text-lg">Mitochondria: The Powerhouse Study Guide</h4>
        <div className="space-y-3 text-sm text-text-secondary leading-relaxed">
          <p><strong className="text-text-primary">1. Structure:</strong> Double-membrane organelle. The inner membrane is folded into cristae to increase surface area for ATP production.</p>
          <p><strong className="text-text-primary">2. Function:</strong> Site of aerobic respiration. Converts glucose and oxygen into ATP, CO2, and water.</p>
          <p><strong className="text-text-primary">3. Key Process:</strong> The Krebs Cycle and Electron Transport Chain occur within the matrix and inner membrane.</p>
        </div>
      </div>
    )
  },
  {
    id: 'code',
    label: 'Code',
    icon: <Code2 size={18} />,
    prompt: 'Refactor this legacy JavaScript function to use modern ES6+ features and async/await.',
    output: (
      <div className="space-y-4">
        <div className="bg-[#1e1e1e] rounded-lg p-4 font-mono text-[0.75rem] text-gray-300">
          <div className="text-gray-500 mb-2">// Refactored Version</div>
          <div><span className="text-blue-400">export const</span> <span className="text-yellow-400">fetchUserData</span> = <span className="text-blue-400">async</span> (id) ={'>'} {'{'}</div>
          <div className="pl-4">
            <span className="text-blue-400">const</span> response = <span className="text-blue-400">await</span> fetch(<span className="text-green-400">{`\`/api/users/\${id}\``}</span>);
          </div>
          <div className="pl-4">
            <span className="text-blue-400">if</span> (!response.ok) <span className="text-blue-400">throw new</span> <span className="text-yellow-400">Error</span>(<span className="text-green-400">'Network error'</span>);
          </div>
          <div className="pl-4">
            <span className="text-blue-400">return await</span> response.json();
          </div>
          <div>{'}'};</div>
        </div>
      </div>
    )
  },
  {
    id: 'research',
    label: 'Research',
    icon: <Search size={18} />,
    prompt: 'Research the impact of remote work on urban real estate prices in major tech hubs.',
    output: (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold">Urban Real Estate Impact Report</h4>
          <span className="text-[0.7rem] bg-brand/10 text-brand px-2 py-1 rounded-full font-bold">24 SOURCES</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface p-3 rounded-lg border border-border">
            <div className="text-[0.65rem] text-text-secondary uppercase font-bold mb-1">San Francisco</div>
            <div className="text-lg font-bold text-red-500">-12.4%</div>
          </div>
          <div className="bg-surface p-3 rounded-lg border border-border">
            <div className="text-[0.65rem] text-text-secondary uppercase font-bold mb-1">Austin</div>
            <div className="text-lg font-bold text-green-500">+8.2%</div>
          </div>
        </div>
        <p className="text-xs text-text-secondary italic">Note: Interact with the data points to see specific neighborhood breakdowns.</p>
      </div>
    )
  },
  {
    id: 'analyze',
    label: 'Analyze',
    icon: <BarChart3 size={18} />,
    prompt: 'Visualize the correlation between marketing spend and new user acquisition over the last 12 months.',
    output: (
      <div className="space-y-4">
        <div className="h-40 w-full bg-surface rounded-lg border border-border flex items-end justify-around p-4">
          {[40, 60, 45, 70, 85, 65, 90, 100, 80, 95, 110, 120].map((h, i) => (
            <div key={i} className="w-4 bg-brand rounded-t-sm" style={{ height: `${h/1.5}%` }} />
          ))}
        </div>
        <div className="flex justify-between text-[0.65rem] text-text-secondary font-bold uppercase">
          <span>Jan 2025</span>
          <span>Dec 2025</span>
        </div>
        <p className="text-sm text-text-secondary">Strong positive correlation (r=0.89) detected between Q3 spend and Q4 growth.</p>
      </div>
    )
  },
  {
    id: 'create',
    label: 'Create',
    icon: <PenTool size={18} />,
    prompt: 'Write a compelling product description for a new eco-friendly reusable coffee cup.',
    output: (
      <div className="space-y-4">
        <h4 className="font-bold text-lg">The TerraCup: Sip Sustainably</h4>
        <div className="prose prose-sm text-text-secondary italic">
          "Crafted from 100% recycled ocean plastics and insulated with natural cork, the TerraCup isn't just a vessel for your morning brew—it's a statement for the planet. With a sleek, minimalist design that fits perfectly in your hand and your cup holder, it keeps your coffee hot for 6 hours while keeping the oceans clean."
        </div>
      </div>
    )
  }
];

export const UseCases = () => {
  const [activeTab, setActiveTab] = useState(USE_CASES[0]);

  return (
    <section className="bg-surface section-padding">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
            How you can use Trinetra
          </h2>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-white p-1.5 rounded-full border border-border overflow-x-auto no-scrollbar max-w-full">
            {USE_CASES.map((useCase) => (
              <button
                key={useCase.id}
                onClick={() => setActiveTab(useCase)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[0.9rem] font-semibold transition-all whitespace-nowrap ${
                  activeTab.id === useCase.id
                    ? 'bg-brand text-white shadow-md'
                    : 'text-text-secondary hover:bg-surface'
                }`}
              >
                {useCase.icon}
                {useCase.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Panel */}
        <div className="grid lg:grid-cols-2 gap-8 items-stretch min-h-[460px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id + '-input'}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl border border-border p-8 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-secondary">
                    <PenTool size={16} />
                  </div>
                  <span className="text-[0.7rem] font-bold text-text-secondary uppercase tracking-wider">User Prompt</span>
                </div>
                <div className="font-mono text-lg text-text-primary leading-relaxed">
                  "{activeTab.prompt}"
                </div>
              </div>
              <div className="mt-8 pt-8 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-4 text-text-secondary">
                  <Paperclip size={20} className="hover:text-brand cursor-pointer" />
                  <span className="text-sm">Attachment added</span>
                </div>
                <div className="bg-brand/10 text-brand p-2 rounded-lg">
                  <Send size={20} />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id + '-output'}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white rounded-2xl border border-border p-8 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand">
                  <CheckCircle2 size={16} />
                </div>
                <span className="text-[0.7rem] font-bold text-text-secondary uppercase tracking-wider">AI Response</span>
              </div>
              {activeTab.output}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
