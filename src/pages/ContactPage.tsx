import { useState, FormEvent } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { createLead } from '@/lib/api';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setLoading(true);
    try {
      await createLead(formData);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 bg-[#050505] min-h-screen text-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono text-cyan-400">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>GET IN TOUCH WITH AI BANGLA</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Contact Our HQ</h1>
          <p className="text-neutral-400 text-base sm:text-lg">
            Have questions about custom AI model training, voice automation, or sub-domain integrations? Send us a direct message.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-[#090d16] border border-cyan-500/20 space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Main Headquarter</h4>
                  <p className="text-neutral-400 text-xs leading-relaxed mt-1">
                    Ai Bangla Tower, Level 8<br />
                    Gulshan Avenue, Gulshan-2, Dhaka-1212, Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Official Email</h4>
                  <p className="text-neutral-400 text-xs mt-1 font-mono">contact@aibangla.com.bd</p>
                  <p className="text-neutral-400 text-xs font-mono">support@aibangla.com.bd</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Direct Phone & Hotline</h4>
                  <p className="text-neutral-400 text-xs mt-1 font-mono">+880 1700-AIBANGLA (+880 1700-242264)</p>
                  <p className="text-neutral-400 text-xs font-mono">+880 2 9876543 (Landline)</p>
                </div>
              </div>
            </div>

            {/* Subdomain Shortcuts */}
            <div className="p-6 rounded-2xl bg-[#0a0e18] border border-white/10 space-y-3">
              <h4 className="font-bold text-cyan-400 text-xs uppercase font-mono tracking-wider">Direct Portal Support</h4>
              <div className="text-xs space-y-2 text-neutral-300 font-mono">
                <div>🎙️ Voice AI: <a href="https://voice.aibangla.com.bd" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">voice.aibangla.com.bd</a></div>
                <div>🛒 Smart POS: <a href="https://pos.aibangla.com.bd" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">pos.aibangla.com.bd</a></div>
                <div>🧠 Core LLM: <a href="https://llm.aibangla.com.bd" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">llm.aibangla.com.bd</a></div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="p-8 rounded-3xl bg-[#090d16] border border-cyan-500/20 shadow-2xl">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-2xl font-bold text-white">Message Delivered!</h3>
                  <p className="text-neutral-300 text-sm max-w-sm mx-auto">
                    Thank you, {formData.name}. Our team has received your message and will respond within 24 business hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-xl font-bold text-white mb-2">Send Direct Message</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Rafiqul Islam"
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Your Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="rafiq@example.com"
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+8801700000000"
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Subject</label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Inquiry regarding..."
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Your Message *</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Type your message or project details..."
                      className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-400 text-white font-bold text-sm hover:opacity-95 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
