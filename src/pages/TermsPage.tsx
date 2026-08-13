import { FileText } from 'lucide-react';
import { HomepageContent } from '@/types';

interface TermsPageProps {
  content?: HomepageContent | null;
}

export function TermsPage({ content }: TermsPageProps) {
  const title = content?.termsTitle || 'Service Agreement & Return/Refund Policy';
  const effectiveDate = content?.termsEffectiveDate || 'Effective Date: August 2026 • Ai Bangla (aibangla.com.bd)';
  const rawContent = content?.termsContent || '';

  // Parse sections formatted with ### or double newlines
  const sections = rawContent ? rawContent.split(/(?=### )/g).map(sec => {
    const trimmed = sec.trim();
    if (trimmed.startsWith('### ')) {
      const firstLineEnd = trimmed.indexOf('\n');
      if (firstLineEnd !== -1) {
        const heading = trimmed.slice(4, firstLineEnd).trim();
        const body = trimmed.slice(firstLineEnd + 1).trim();
        return { heading, body };
      }
      return { heading: trimmed.slice(4), body: '' };
    }
    return { heading: '', body: trimmed };
  }) : [];

  return (
    <div className="pt-28 pb-20 bg-[#050505] min-h-screen text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-3 border-b border-white/10 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono text-cyan-400">
            <FileText className="w-3.5 h-3.5" />
            <span>TERMS & POLICIES</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{title}</h1>
          <p className="text-neutral-400 text-sm font-mono">{effectiveDate}</p>
        </div>

        <div className="space-y-6 text-neutral-300 text-sm leading-relaxed font-sans">
          {sections.length > 0 ? (
            sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                {sec.heading && <h3 className="text-lg font-bold text-white">{sec.heading}</h3>}
                {sec.body && (
                  <p className="whitespace-pre-line text-neutral-300">
                    {sec.body}
                  </p>
                )}
              </section>
            ))
          ) : (
            <p className="whitespace-pre-line text-neutral-300">{rawContent}</p>
          )}
        </div>
      </div>
    </div>
  );
}
