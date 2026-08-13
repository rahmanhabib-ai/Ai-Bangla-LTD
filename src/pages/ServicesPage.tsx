import { Mic, ShoppingCart, Smartphone, BrainCircuit, ExternalLink, CheckCircle2 } from 'lucide-react';
import { SubdomainItem, HomepageContent } from '@/types';

interface ServicesPageProps {
  subdomains: SubdomainItem[];
  onOpenBooking: () => void;
  content?: HomepageContent | null;
}

export function ServicesPage({ subdomains, onOpenBooking, content }: ServicesPageProps) {
  return (
    <div className="pt-28 pb-20 bg-[#050505] min-h-screen text-white">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* Page Title */}
        <div className="max-w-3xl mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono text-cyan-400">
            <span>{content?.servicesBadge || 'CORE SERVICES & SUB-DOMAIN ECOSYSTEM'}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            {content?.servicesTitle || 'Specialized AI Solutions for Bangladesh Enterprises'}
          </h1>
          <p className="text-neutral-400 text-lg">
            {content?.servicesSubtitle || 'Ai Bangla powers specialized autonomous services accessible via dedicated sub-domains or integrable directly into your enterprise software.'}
          </p>
        </div>

        {/* Detailed Service Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-3xl bg-[#090d16] border border-cyan-500/20 hover:border-cyan-500/40 transition-all space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                <Mic className="w-7 h-7" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                voice.aibangla.com.bd
              </span>
            </div>

            <h3 className="text-2xl font-bold">Voice AI & Automated Calling Portal</h3>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Our Voice AI platform enables automated Bengali customer care calls, telephony PBX integration, appointment reminders, and automated feedback collection.
            </p>

            <ul className="space-y-2 text-sm text-neutral-400 font-mono">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> Natural Bengali Neural Speech Synthesis (TTS)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> High-accuracy Bengali ASR Speech-to-text</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> SIP / Asterisk / Twilio Telephony Integration</li>
            </ul>

            <a
              href="https://voice.aibangla.com.bd"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 text-black font-bold text-sm hover:bg-cyan-400 transition-colors"
            >
              <span>Visit Voice AI Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="p-8 rounded-3xl bg-[#090d16] border border-blue-500/20 hover:border-blue-500/40 transition-all space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                <ShoppingCart className="w-7 h-7" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                pos.aibangla.com.bd
              </span>
            </div>

            <h3 className="text-2xl font-bold">Smart POS AI Retail & ERP Automation</h3>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Transform traditional retail registers into voice-operated, predictive inventory hubs for superstores, pharmacies, and wholesale distributors.
            </p>

            <ul className="space-y-2 text-sm text-neutral-400 font-mono">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Voice-commanded product search and checkout</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Automated demand forecasting & expiry alerts</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Real-time sales analytics & multi-outlet sync</li>
            </ul>

            <a
              href="https://pos.aibangla.com.bd"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-500 transition-colors"
            >
              <span>Visit Smart POS Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="p-8 rounded-3xl bg-[#090d16] border border-indigo-500/20 hover:border-indigo-500/40 transition-all space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Smartphone className="w-7 h-7" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                apps.aibangla.com.bd
              </span>
            </div>

            <h3 className="text-2xl font-bold">Custom AI Applications & Enterprise Software</h3>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Custom-built web, mobile, and desktop software integrating AI agents, fraud detection, document OCR, and automated workflow pipelines.
            </p>

            <ul className="space-y-2 text-sm text-neutral-400 font-mono">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> Cross-platform Mobile Apps (React Native/Flutter)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> Automated Document & NID Extraction (OCR)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> On-premise or Private Cloud Deployment</li>
            </ul>

            <a
              href="https://apps.aibangla.com.bd"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-500 transition-colors"
            >
              <span>Visit Custom Apps Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="p-8 rounded-3xl bg-[#090d16] border border-purple-500/20 hover:border-purple-500/40 transition-all space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                <BrainCircuit className="w-7 h-7" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                llm.aibangla.com.bd
              </span>
            </div>

            <h3 className="text-2xl font-bold">In-House Bangla Core LLM Fine-Tuning</h3>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Proprietary Bengali foundational and fine-tuned language models engineered specifically for native language nuances, legal research, and customer care.
            </p>

            <ul className="space-y-2 text-sm text-neutral-400 font-mono">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> 7B - 70B parameter Bangla model training</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Enterprise RAG & Vector Search Integration</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Secure Data Privacy & Zero External Data Leakage</li>
            </ul>

            <a
              href="https://llm.aibangla.com.bd"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 text-white font-bold text-sm hover:bg-purple-500 transition-colors"
            >
              <span>Visit Core LLM Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Call to action banner */}
        <div className="p-10 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-blue-950/60 to-purple-950/60 border border-cyan-500/30 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-bold">Need a Custom AI Integration?</h3>
          <p className="text-neutral-300 max-w-xl mx-auto text-sm">
            Book a meeting with our engineering team to assess your infrastructure and plan your AI deployment roadmap.
          </p>
          <button
            onClick={onOpenBooking}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-lg hover:scale-105 transition-transform cursor-pointer"
          >
            Schedule Consultation Meeting
          </button>
        </div>
      </div>
    </div>
  );
}
