import { Fragment } from 'react';
import { motion } from 'motion/react';
import { Users, Zap, Compass } from 'lucide-react';

const ConnectionLine = ({ x1, y1, x2, y2, delay = 0 }: { x1: number, y1: number, x2: number, y2: number, delay?: number }) => (
  <motion.line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke="rgba(255,255,255,0.1)"
    strokeWidth="1"
    initial={{ pathLength: 0, opacity: 0 }}
    whileInView={{ pathLength: 1, opacity: 1 }}
    transition={{ delay, duration: 1, ease: "easeInOut" }}
  />
);

export const ProblemSolvers = () => {
  const center = { x: 400, y: 300 };

  const nodes = [
    { id: 'design', x: 320, y: 220, label: 'Phishing Simulation', size: 'lg' as const, sub: ['Templates', 'Campaigns', 'Targeting', 'Scheduling', 'Tracking'] },
    { id: 'strategy', x: 520, y: 180, label: 'Risk Analytics', size: 'lg' as const, sub: ['Dashboards', 'Heatmaps', 'Trending', 'Scoring', 'Export'] },
    { id: 'dev', x: 620, y: 380, label: 'Incident Response', size: 'lg' as const, sub: ['Drills', 'Playbooks', 'Timelines', 'Escalation', 'Post-Mortem'] },
    { id: 'content', x: 280, y: 480, label: 'Credential Testing', size: 'lg' as const, sub: ['Password Strength', 'Harvesting Pages', 'Policy Checks', 'Reports', 'Alerts'] },
  ];

  return (
    <section className="bg-black text-white py-24 min-h-[800px] flex items-center overflow-hidden border-y border-white/10">
      <div className="container-custom w-full">
        <div className="mb-20">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            The platform for security-first teams
          </h2>
          <div className="h-1 w-20 bg-brand rounded-full" />
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-16">
            <div className="space-y-6">
              <div className="flex items-start gap-4 group">
                <div className="mt-1 p-2 bg-brand/5 rounded-lg group-hover:bg-brand/10 transition-colors">
                  <Users size={20} className="text-brand/70" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Simulate real threats, safely</h3>
                  <p className="text-white/80 text-[0.95rem] leading-relaxed max-w-md">
                    TriNetra replicates phishing campaigns, credential harvesting, and social engineering scenarios in a fully controlled environment — zero real harm, maximum insight.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="mt-1 p-2 bg-brand/5 rounded-lg group-hover:bg-brand/10 transition-colors">
                  <Zap size={20} className="text-brand/70" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Identify vulnerabilities before attackers do</h3>
                  <p className="text-white/80 text-[0.95rem] leading-relaxed max-w-md">
                    Run structured incident response drills and password strength audits across your entire organization. Know your weakest link before it breaks.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="mt-1 p-2 bg-brand/5 rounded-lg group-hover:bg-brand/10 transition-colors">
                  <Compass size={20} className="text-brand/70" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Turn risk into readiness</h3>
                  <p className="text-white/80 text-[0.95rem] leading-relaxed max-w-md">
                    Like having a red team on demand, TriNetra helps security analysts and IT administrators design, schedule, and measure awareness campaigns at scale.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Visualization */}
          <div className="relative w-full aspect-square lg:aspect-auto lg:h-[550px] flex items-center justify-center -my-8">
            <svg
              viewBox="50 80 700 440"
              className="w-full h-full scale-125 lg:scale-150"
              style={{ filter: 'drop-shadow(0 0 20px rgba(0,0,0,0.05))' }}
            >
              {/* Center Node */}
              <motion.g
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                animate={{
                  y: [0, -5, 0],
                }}
                transition={{
                  scale: { type: 'spring', damping: 12 },
                  y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                <circle cx={center.x} cy={center.y} r="40" fill="rgba(204, 74, 28, 0.05)" />
                <text
                  x={center.x}
                  y={center.y + 6}
                  textAnchor="middle"
                  className="text-lg font-black fill-brand tracking-tighter"
                >
                  TriNetra
                </text>
              </motion.g>

              {/* Connections and Nodes */}
              {nodes.map((node, i) => (
                <Fragment key={node.id}>
                  <ConnectionLine x1={center.x} y1={center.y} x2={node.x} y2={node.y} delay={0.2 + i * 0.1} />
                  <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.1 }}>
                    <text x={node.x} y={node.y} textAnchor="middle" className="text-sm font-bold fill-white">{node.label}</text>
                  </motion.g>

                  {/* Sub-nodes */}
                  {node.sub.map((subLabel, j) => {
                    const angle = (j / node.sub.length) * Math.PI * 2;
                    const dist = 60;
                    const sx = node.x + Math.cos(angle) * dist;
                    const sy = node.y + Math.sin(angle) * dist;

                    return (
                      <Fragment key={subLabel}>
                        <ConnectionLine x1={node.x} y1={node.y} x2={sx} y2={sy} delay={0.8 + i * 0.1 + j * 0.05} />
                        <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 1 + i * 0.1 + j * 0.05 }}>
                          <text x={sx} y={sy} textAnchor="middle" className="text-[0.6rem] fill-white/60">{subLabel}</text>
                        </motion.g>
                      </Fragment>
                    );
                  })}
                </Fragment>
              ))}
            </svg>

            {/* Subtle glow effects */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand/10 blur-[100px] rounded-full pointer-events-none" />
          </div>
        </div>
      </div>

    </section>
  );
};
