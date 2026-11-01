import { useEffect, useState } from 'react';
import { Handshake, ExternalLink, Building2 } from 'lucide-react';
import { PartnerItem } from '@/types';
import { fetchPartners } from '@/lib/api';

export function PartnersSection() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchPartners();
        setPartners(data.filter(p => p.active !== false));
      } catch (err) {
        console.error('Failed to load partners:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return null;
  if (partners.length === 0) return null;

  return (
    <section id="partners" className="py-12 sm:py-16 bg-[#050914] border-t border-slate-800/80 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-32 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-6 sm:mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-400 text-xs font-semibold tracking-wide uppercase mb-2 sm:mb-3">
          <Handshake className="w-3.5 h-3.5 text-purple-400" />
          Our Enterprise Partners & Ecosystem Collaborators
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
          Trusted By Leading Enterprises & Startups in Bangladesh
        </h2>
        <p className="mt-2 text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto">
          Powering intelligent digital workflows, voice automation, and retail infrastructure with enterprise partners.
        </p>
      </div>

      {/* Auto-Scrolling Infinite Marquee (Scrolling to the LEFT) */}
      <div className="relative w-full overflow-hidden py-4">
        {/* Side Fade Gradients */}
        <div className="absolute top-0 bottom-0 left-0 w-12 sm:w-24 z-10 bg-gradient-to-r from-[#050914] to-transparent pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-12 sm:w-24 z-10 bg-gradient-to-l from-[#050914] to-transparent pointer-events-none" />

        {/* Marquee Track (Scrolling LEFT - Counter Direction to Reviews) */}
        <div className="animate-marquee-left gap-4 sm:gap-6">
          {[...partners, ...partners, ...partners].map((partner, index) => (
            <a
              key={`${partner.id}-${index}`}
              href={partner.websiteUrl || '#'}
              target={partner.websiteUrl ? '_blank' : '_self'}
              rel="noopener noreferrer"
              className="w-[210px] sm:w-[250px] md:w-[270px] shrink-0 bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-purple-500/50 rounded-2xl p-3.5 sm:p-4 transition-all duration-300 flex items-center gap-3 sm:gap-4 group shadow-md hover:shadow-purple-500/10 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-800/90 border border-slate-700/60 overflow-hidden flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {partner.logoUrl ? (
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <Building2 className="w-6 h-6 text-purple-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-white font-bold text-xs truncate group-hover:text-purple-300 transition-colors">
                    {partner.name}
                  </h4>
                  {partner.websiteUrl && (
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-purple-400 shrink-0" />
                  )}
                </div>
                {partner.industry && (
                  <p className="text-[11px] text-slate-400 truncate mt-0.5 font-medium">
                    {partner.industry}
                  </p>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
