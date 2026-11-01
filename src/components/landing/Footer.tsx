import { MapPin, Mail, Phone } from 'lucide-react';
import { HomepageContent } from '@/types';
import { AiVoiceBrandLogo } from '@/components/AiVoiceBrandLogo';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  content?: HomepageContent | null;
}

export function Footer({ setActiveTab, content }: FooterProps) {
  const address = content?.footerAddress && !content.footerAddress.includes('Gulshan')
    ? content.footerAddress
    : 'Chandpur - 3600, Bangladesh';

  const phone = content?.footerPhone && !content.footerPhone.includes('1700-242264')
    ? content.footerPhone
    : '+880 1815-034647';

  const email = content?.footerEmail || 'contact@aibangla.com.bd';

  const description = content?.footerDescription ||
    'Bangladesh’s premier artificial intelligence solution provider & software hive company. Central ecosystem platform powering voice automation, smart POS, and Bangla LLM models.';

  const copyright = content?.footerCopyright ||
    '© 2026 Ai Bangla (aibangla.com.bd). All Rights Reserved. Bangladesh.';

  return (
    <footer className="bg-[#03050a] border-t border-white/10 text-neutral-400 py-12 sm:py-16 text-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        
        {/* =========================================================
            DESKTOP LAYOUT (lg & above - 10% users):
            - Logo on one side (Left)
            - Description in the middle position (Center)
            - Contact Info on the other side (Right)
            ========================================================= */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 mb-12">
          {/* Left: Brand Logo */}
          <div className="lg:col-span-3 flex flex-col items-start justify-center">
            <div
              onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="cursor-pointer inline-block group"
              title="Ai Bangla - Return to top"
            >
              <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
            </div>
            <div className="text-[11px] font-mono text-cyan-400/80 mt-2 tracking-wider uppercase">
              Sovereign AI Infrastructure
            </div>
          </div>

          {/* Middle: Description in Center Position */}
          <div className="lg:col-span-5 px-6 border-x border-white/10">
            <p className="text-neutral-300 text-sm leading-relaxed text-center font-sans">
              {description}
            </p>
          </div>

          {/* Right: Contact Details */}
          <div className="lg:col-span-4 flex flex-col space-y-2.5 pl-4">
            {/* Phone */}
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/[0.05] transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Phone className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Contact Number</span>
                <span className="text-xs font-mono font-medium text-cyan-300 group-hover:text-cyan-200 transition-colors truncate">
                  {phone}
                </span>
              </div>
            </a>

            {/* Email */}
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/[0.05] transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Mail className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Official Inquiries</span>
                <span className="text-xs font-mono text-neutral-300 group-hover:text-white transition-colors truncate">
                  {email}
                </span>
              </div>
            </a>

            {/* Address */}
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Office Location</span>
                <span className="text-xs font-mono text-neutral-300 truncate">
                  {address}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            TABLET LAYOUT (md to lg - 20% users):
            - 2-Column Balanced Grid
            ========================================================= */}
        <div className="hidden md:grid md:grid-cols-2 lg:hidden gap-8 items-start mb-12">
          {/* Tablet Left: Logo & Description */}
          <div className="space-y-4">
            <div
              onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="cursor-pointer inline-block"
            >
              <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed pr-4">
              {description}
            </p>
          </div>

          {/* Tablet Right: Contact Badges */}
          <div className="space-y-3">
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/[0.05] transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-mono text-neutral-500">Phone Support</div>
                <div className="text-xs font-mono font-medium text-cyan-300">{phone}</div>
              </div>
            </a>

            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/[0.05] transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-mono text-neutral-500">Email Address</div>
                <div className="text-xs font-mono text-neutral-300">{email}</div>
              </div>
            </a>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-mono text-neutral-500">Location</div>
                <div className="text-xs font-mono text-neutral-300">{address}</div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            MOBILE LAYOUT (< md - 70% users):
            - Mobile-First, Centered, Touch-friendly (min 44px targets)
            ========================================================= */}
        <div className="block md:hidden mb-10 text-center">
          {/* Mobile Logo: Center */}
          <div className="flex justify-center mb-4">
            <div
              onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="cursor-pointer inline-block"
            >
              <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
            </div>
          </div>

          {/* Mobile Description: Center & Readable */}
          <p className="text-neutral-400 text-xs leading-relaxed max-w-sm mx-auto mb-6 px-2">
            {description}
          </p>

          {/* Mobile Contact Action Cards: Touch-Optimized */}
          <div className="space-y-2.5 max-w-sm mx-auto text-left">
            {/* Phone (Click-to-Call) */}
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-cyan-500/30 hover:border-cyan-400 active:scale-[0.99] transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase font-mono text-neutral-400">Direct Phone</div>
                <div className="text-xs font-mono font-semibold text-cyan-300 truncate">{phone}</div>
              </div>
            </a>

            {/* Email (Click-to-Email) */}
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 active:scale-[0.99] transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase font-mono text-neutral-400">Email Address</div>
                <div className="text-xs font-mono text-neutral-200 truncate">{email}</div>
              </div>
            </a>

            {/* Address */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase font-mono text-neutral-400">Office Address</div>
                <div className="text-xs font-mono text-neutral-300 truncate">{address}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright (Clean, centered across all viewports) */}
        <div className="pt-8 border-t border-white/10 flex items-center justify-center text-center text-xs text-neutral-500 font-mono">
          <div className="text-center">{copyright}</div>
        </div>

      </div>
    </footer>
  );
}
