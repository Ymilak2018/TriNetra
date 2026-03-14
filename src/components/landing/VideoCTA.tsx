import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause } from 'lucide-react';
import { Button } from './Button';

export const VideoCTA = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
      setShowOverlay(false);

      if (isPlaying) {
        setTimeout(() => setShowOverlay(true), 500);
      }
    }
  };

  return (
    <section className="bg-[#111111] py-24 md:py-32 text-white overflow-hidden">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-2xl overflow-hidden shadow-2xl mb-16 bg-white/5 aspect-video group cursor-pointer"
            onClick={togglePlay}
          >
            <video
              ref={videoRef}
              className="w-full h-full object-cover opacity-60"
              loop
              muted
              playsInline
              poster="https://picsum.photos/seed/ai-video/1920/1080?blur=2"
            >
              <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-a-network-of-data-points-23345-large.mp4" type="video/mp4" />
            </video>

            {/* Play/Pause Overlay */}
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${showOverlay || !isPlaying ? 'opacity-100' : 'opacity-0'}`}>
              <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:scale-110 transition-transform">
                {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Your organization's first line of defense
            </h2>
            <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              There's never been a worse time to be unprepared, or a better time to build a resilient team. CyberShield helps you find the gaps before attackers do.
            </p>

            {/* Prompt Input Bar */}
            <div className="max-w-2xl mx-auto bg-white rounded-full p-2 flex items-center shadow-lg">
              <input
                type="text"
                placeholder="What's your biggest security awareness challenge?"
                className="flex-1 bg-transparent px-6 py-2 text-text-primary outline-none placeholder:text-text-secondary"
              />
              <Button variant="primary" className="rounded-full">
                Run Your First Simulation
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
