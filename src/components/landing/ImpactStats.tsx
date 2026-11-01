import { motion } from 'framer-motion';
import { HomepageContent } from '@/types';

interface ImpactStatsProps {
  content: HomepageContent;
}

export function ImpactStats({ content }: ImpactStatsProps) {
  const statsList = [
    { value: content.stats?.uptime || '99.9%', label: content.stats?.uptimeLabel || 'Uptime & Reliability' },
    { value: content.stats?.voiceModels || '5+ Voice Models', label: content.stats?.voiceModelsLabel || 'In-House Speech Synthesizers' },
    { value: content.stats?.projectsCompleted || '100+ Projects', label: content.stats?.projectsCompletedLabel || 'Successful Enterprise Deploys' },
    { value: content.stats?.apiRequests || '10M+ Requests', label: content.stats?.apiRequestsLabel || 'Monthly API Invocations' },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-[#080c16] border-y border-white/5 relative">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 md:gap-8 text-center">
          {statsList.map((st, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="p-4 sm:p-6 rounded-2xl bg-white/[0.01] border border-cyan-500/10 hover:border-cyan-500/30 transition-all flex flex-col justify-center"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 tracking-tight mb-1 sm:mb-2 leading-tight">
                {st.value}
              </div>
              <div className="text-[10px] sm:text-xs md:text-sm text-neutral-400 font-mono tracking-wider uppercase leading-snug">
                {st.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
