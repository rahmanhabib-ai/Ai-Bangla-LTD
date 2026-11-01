import { motion } from 'framer-motion';
import { BrainCircuit, Mic, ShoppingCart, ShieldCheck, Cpu, Database, Network } from 'lucide-react';
import { HomepageContent } from '@/types';

interface VisionSectionProps {
  content: HomepageContent;
}

export function VisionSection({ content }: VisionSectionProps) {
  const pillars = [
    {
      icon: BrainCircuit,
      title: content.visionPillar1Title || 'Proprietary Bangla LLM Training',
      desc: content.visionPillar1Desc || 'In-house dataset curation and continuous pre-training focused on Bengali dialect variations, legal texts, government gazettes, and retail vernacular.',
    },
    {
      icon: Mic,
      title: content.visionPillar2Title || 'Voice AI & Auto Call Environment',
      desc: content.visionPillar2Desc || 'Real-time bidirectional Bengali speech recognition (ASR) and expressive neural text-to-speech (TTS) integrated with PBX/SIP phone gateways.',
    },
    {
      icon: ShoppingCart,
      title: content.visionPillar3Title || 'Smart AI POS & Retail Systems',
      desc: content.visionPillar3Desc || 'Automated inventory forecasting, voice-directed billing, and fraud prevention for retail superstores, pharmacies, and enterprise distributors.',
    },
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24 relative bg-[#050505] overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0e1526_1px,transparent_1px),linear-gradient(to_bottom,#0e1526_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs text-blue-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{content.visionBadgeText || 'Sovereign AI Infrastructure'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {content.visionTitle || 'Empowering Bangladesh with Sovereignty in AI Technology'}
            </h2>

            <p className="text-neutral-400 text-sm sm:text-base md:text-lg leading-relaxed">
              {content.visionDescription ||
                'Ai Bangla is building custom neural speech synthesizers, conversational voice bots, intelligent retail POS systems, and specialized Bangla LLM architectures to accelerate enterprise digital transformation across Bangladesh.'}
            </p>

            <div className="pt-3 sm:pt-4 border-t border-white/10 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3.5 sm:p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-xl sm:text-2xl font-extrabold text-cyan-400">
                  {content.visionStat1Number || '100% Native'}
                </div>
                <div className="text-[11px] sm:text-xs text-neutral-400 mt-1">
                  {content.visionStat1Label || 'Bangla Dataset Training'}
                </div>
              </div>

              <div className="p-3.5 sm:p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-xl sm:text-2xl font-extrabold text-blue-400">
                  {content.visionStat2Number || '<200ms'}
                </div>
                <div className="text-[11px] sm:text-xs text-neutral-400 mt-1">
                  {content.visionStat2Label || 'Voice Latency Target'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Pillar Cards */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
            {pillars.map((pillar, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-4 sm:p-6 rounded-2xl bg-[#0a0e17] border border-cyan-500/15 hover:border-cyan-500/40 transition-all duration-300 flex items-start gap-3.5 sm:gap-5 shadow-xl group"
              >
                <div className="p-2.5 sm:p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
                  <pillar.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1.5 sm:mb-2 group-hover:text-cyan-300 transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
