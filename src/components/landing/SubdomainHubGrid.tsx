import { motion } from 'framer-motion';
import { Mic, ShoppingCart, Smartphone, BrainCircuit, ExternalLink, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { SubdomainItem, HomepageContent } from '@/types';

interface SubdomainHubGridProps {
  subdomains: SubdomainItem[];
  content?: HomepageContent | null;
}

export function SubdomainHubGrid({ subdomains, content }: SubdomainHubGridProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Mic':
        return <Mic className="w-6 h-6 text-cyan-400" />;
      case 'ShoppingCart':
        return <ShoppingCart className="w-6 h-6 text-blue-400" />;
      case 'Smartphone':
        return <Smartphone className="w-6 h-6 text-indigo-400" />;
      case 'BrainCircuit':
      default:
        return <BrainCircuit className="w-6 h-6 text-purple-400" />;
    }
  };

  return (
    <section id="subdomains" className="py-14 sm:py-20 lg:py-24 relative bg-[#070a10]/80 border-y border-cyan-500/10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-400 font-mono mb-3 sm:mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{content?.subdomainSectionBadge || 'CENTRAL ECOSYSTEM HUB'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 sm:mb-4 leading-tight">
            {content?.subdomainSectionTitle || 'Sub-domain Platforms & Specialized AI Portals'}
          </h2>

          <p className="text-neutral-400 text-sm sm:text-base md:text-lg max-w-2xl">
            {content?.subdomainSectionSubtitle || 'Access our enterprise-grade AI applications directly through dedicated sub-domains powered by Ai Bangla Central Core.'}
          </p>
        </div>

        {/* Responsive Grid View: 1-col on mobile (70%), 2-col on tablet (20%), 4-col on desktop (10%) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {subdomains.map((sub, idx) => (
            <motion.div
              key={sub.id || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.04] active:bg-white/[0.06] transition-all duration-300 group flex flex-col justify-between relative overflow-hidden shadow-xl"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all" />

              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {getIcon(sub.iconName)}
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                    {sub.badge}
                  </span>
                </div>

                {/* Subdomain Name & Category */}
                <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider block mb-1">
                  {sub.category}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {sub.name}
                </h3>

                {/* URL Tag */}
                <div className="inline-block font-mono text-xs text-cyan-400/90 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/40 mb-3 sm:mb-4">
                  {sub.subdomainUrl.replace('https://', '')}
                </div>

                <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed mb-5 sm:mb-6">
                  {sub.description}
                </p>
              </div>

              {/* Direct Redirect Action Button with comfortable touch target */}
              <a
                href={sub.subdomainUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 sm:py-2.5 px-4 rounded-xl bg-white/5 group-hover:bg-gradient-to-r group-hover:from-cyan-500 group-hover:to-blue-600 group-hover:text-white border border-white/10 group-hover:border-transparent text-neutral-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-300 shadow-md min-h-[44px]"
              >
                <span>Access Portal</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
