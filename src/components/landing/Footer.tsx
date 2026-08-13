import { Cpu, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';
import { HomepageContent } from '@/types';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  content?: HomepageContent | null;
}

export function Footer({ setActiveTab, content }: FooterProps) {
  return (
    <footer className="bg-[#03050a] border-t border-white/10 text-neutral-400 py-16 text-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="text-white font-bold text-xl tracking-tight">Ai Bangla</span>
            </div>

            <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">
              {content?.footerDescription || 'Bangladesh’s premier artificial intelligence solution provider & software hive company. Central ecosystem platform powering voice automation, smart POS, and Bangla LLM models.'}
            </p>

            <div className="space-y-2 text-xs font-mono text-neutral-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span>{content?.footerAddress || 'Gulshan Avenue, Dhaka-1212, Bangladesh'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>{content?.footerEmail || 'contact@aibangla.com.bd'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400" />
                <span>{content?.footerPhone || '+880 1700-AIBANGLA (+880 1700-242264)'}</span>
              </div>
            </div>
          </div>

          {/* Subdomains Portals */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm font-mono uppercase tracking-wider text-cyan-400">
              Sub-domain Portals
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <a href="https://voice.aibangla.com.bd" target="_blank" rel="noreferrer" className="hover:text-cyan-300 transition-colors">
                  🎙️ voice.aibangla.com.bd
                </a>
              </li>
              <li>
                <a href="https://pos.aibangla.com.bd" target="_blank" rel="noreferrer" className="hover:text-cyan-300 transition-colors">
                  🛒 pos.aibangla.com.bd
                </a>
              </li>
              <li>
                <a href="https://apps.aibangla.com.bd" target="_blank" rel="noreferrer" className="hover:text-cyan-300 transition-colors">
                  📱 apps.aibangla.com.bd
                </a>
              </li>
              <li>
                <a href="https://llm.aibangla.com.bd" target="_blank" rel="noreferrer" className="hover:text-cyan-300 transition-colors">
                  🧠 llm.aibangla.com.bd
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm font-mono uppercase tracking-wider text-cyan-400">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => { setActiveTab('home'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('services'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Services & Ecosystem
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('portfolio'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Projects & Portfolio
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('schedule'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Schedule Meeting
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('contact'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Admin */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm font-mono uppercase tracking-wider text-cyan-400">
              Legal & Admin
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => { setActiveTab('privacy'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('terms'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Terms & Refund Policy
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('admin'); window.scrollTo(0, 0); }} className="text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin Control Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 font-mono gap-4">
          <div>{content?.footerCopyright || '© 2026 Ai Bangla (aibangla.com.bd). All Rights Reserved. Bangladesh.'}</div>
          <div className="flex gap-4">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Facebook</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">LinkedIn</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">YouTube</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
