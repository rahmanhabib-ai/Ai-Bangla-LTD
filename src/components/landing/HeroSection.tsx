import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SplineScene } from '@/components/ui/splite';
import { HomepageContent } from '@/types';

interface HeroSectionProps {
  content: HomepageContent;
  onExploreProjects: () => void;
  onOpenBooking: () => void;
  onViewSubdomains: () => void;
}

export function HeroSection({ content, onExploreProjects, onOpenBooking, onViewSubdomains }: HeroSectionProps) {
  return (
    <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-12 overflow-hidden bg-[#050505]">
      {/* Glowing background lights */}
      <div className="absolute top-1/4 left-1/6 w-[500px] h-[500px] bg-gradient-to-br from-cyan-600/20 via-blue-600/10 to-transparent blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/6 w-[400px] h-[400px] bg-gradient-to-tl from-purple-600/15 via-blue-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center relative z-10">
        {/* Hero Left Content */}
        <div className="flex flex-col items-start gap-6 py-6 lg:py-0">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-white leading-[1.1]"
          >
            {content.heroTitle ? (
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 drop-shadow-[0_0_25px_rgba(6,182,212,0.4)]">
                {content.heroTitle}
              </span>
            ) : (
              <>
                Pioneering Artificial Intelligence for{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 drop-shadow-[0_0_25px_rgba(6,182,212,0.4)]">
                  Bangladesh & Beyond
                </span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed font-normal"
          >
            {content.heroSubtitle ||
              'Custom AI Development, Proprietary Bangla LLM Models, Voice AI Automation & Enterprise Solutions.'}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto pt-2"
          >
            <button
              onClick={onExploreProjects}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-400 text-white font-semibold text-sm hover:opacity-95 transition-all duration-300 hover:scale-[1.02] shadow-[0_0_25px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{content.heroPrimaryBtnText || 'Explore AI Projects'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-cyan-500/40 text-white font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <span>{content.heroSecondaryBtnText || 'Book a Live Demo'}</span>
            </button>
          </motion.div>
        </div>

        {/* Hero Right 3D Spline Canvas Container (Preserved 3D Robot Asset) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative h-[450px] sm:h-[550px] lg:h-[700px] w-full [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_80%)] flex items-center justify-center"
        >
          {/* Spline 3D Robot Scene */}
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />

          {/* Floating High-Tech Overlay Badges */}
          <div className="absolute top-6 right-4 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#080b12]/80 border border-cyan-500/30 text-cyan-400 text-xs font-mono backdrop-blur-md shadow-lg pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>3D Interactive Neural Core</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
