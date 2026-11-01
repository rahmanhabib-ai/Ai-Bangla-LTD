import { useState, FormEvent, useEffect } from 'react';
import { Star, CheckCircle2, MessageSquarePlus, Building2, Quote, Send, X, ThumbsUp } from 'lucide-react';
import { ClientReview, HomepageContent } from '@/types';
import { fetchReviews, createReview } from '@/lib/api';

interface ClientReviewsSectionProps {
  content?: HomepageContent | null;
}

export function ClientReviewsSection({ content }: ClientReviewsSectionProps) {
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    clientName: '',
    companyName: '',
    topic: 'Custom AI Software & Web Development',
    rating: 5,
    comment: '',
  });

  const loadReviews = async () => {
    try {
      const data = await fetchReviews();
      setReviews(data.filter(r => r.approved !== false));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();

    // Check if client arrived via email review link
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isReviewFlow = params.get('review') === 'true';
      if (isReviewFlow) {
        const clientName = params.get('name') || '';
        const companyName = params.get('company') || '';
        const topic = params.get('topic') || 'Custom AI Software & Web Development';

        setForm(prev => ({
          ...prev,
          clientName: clientName || prev.clientName,
          companyName: companyName || prev.companyName,
          topic: topic || prev.topic,
        }));
        setIsModalOpen(true);

        setTimeout(() => {
          document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
        }, 400);
      }
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.clientName || !form.comment) return;

    try {
      const created = await createReview({
        clientName: form.clientName,
        companyName: form.companyName,
        topic: form.topic,
        rating: form.rating,
        comment: form.comment,
        approved: true,
        verifiedMeeting: true,
        date: new Date().toISOString().split('T')[0],
      });

      setReviews(prev => [created, ...prev]);
      setIsModalOpen(false);
      setForm({
        clientName: '',
        companyName: '',
        topic: 'Custom AI Software & Web Development',
        rating: 5,
        comment: '',
      });
      setSubmittedMessage('আপনার রিভিউ সফলভাবে প্রকাশ করা হয়েছে! ধন্যবাদ।');
      setTimeout(() => setSubmittedMessage(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="reviews" className="py-14 sm:py-20 bg-[#080d1a] border-t border-slate-800/80 relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-0 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wide uppercase mb-3 sm:mb-4">
            <Star className="w-3.5 h-3.5 fill-cyan-400" />
            Verified Client Reviews & Testimonials
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            What Our B2B Clients & Enterprise Partners Say
          </h2>
          <p className="mt-3 text-slate-400 text-xs sm:text-sm md:text-base leading-relaxed">
            Real feedback from business leaders, CTOs, and retail operators who scheduled AI strategy consultation sessions with Ai Bangla.
          </p>

          {submittedMessage && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {submittedMessage}
            </div>
          )}
        </div>

        {/* Reviews Infinite Auto-Scrolling Marquee (Scrolling to the RIGHT) */}
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading client reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            No reviews published yet. Be the first to leave a feedback!
          </div>
        ) : (
          <div className="relative w-full overflow-hidden py-4">
            {/* Side Fade Gradients */}
            <div className="absolute top-0 bottom-0 left-0 w-12 sm:w-20 z-10 bg-gradient-to-r from-[#080d1a] to-transparent pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-0 w-12 sm:w-20 z-10 bg-gradient-to-l from-[#080d1a] to-transparent pointer-events-none" />

            {/* Marquee Track (Scrolling RIGHT) */}
            <div className="animate-marquee-right gap-4 sm:gap-6">
              {[...reviews, ...reviews, ...reviews].map((rev, index) => (
                <div
                  key={`${rev.id}-${index}`}
                  className="w-[280px] sm:w-[340px] md:w-[380px] shrink-0 bg-slate-900/80 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-slate-800/90 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/10 transition-all flex flex-col justify-between group cursor-default"
                >
                  <div>
                    {/* Top Bar: Rating & Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`}
                          />
                        ))}
                      </div>
                      {rev.verifiedMeeting && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Verified Meeting
                        </span>
                      )}
                    </div>

                    {/* Comment */}
                    <div className="relative mb-6 min-h-[70px]">
                      <Quote className="w-8 h-8 text-cyan-500/10 absolute -top-2 -left-2 pointer-events-none" />
                      <p className="text-slate-300 text-sm leading-relaxed relative z-10 pl-2 italic">
                        "{rev.comment}"
                      </p>
                    </div>
                  </div>

                  {/* Footer Info */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between mt-auto">
                    <div>
                      <h4 className="text-white font-bold text-sm group-hover:text-cyan-400 transition-colors">
                        {rev.clientName}
                      </h4>
                      {rev.companyName && (
                        <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5 font-medium">
                          <Building2 className="w-3 h-3 text-cyan-500/70" />
                          {rev.companyName}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {rev.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Review Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0b1329] border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <ThumbsUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Submit Client Review</h3>
                <p className="text-xs text-slate-400">Share your consultation experience with Ai Bangla</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tanvir Hossain"
                  value={form.clientName}
                  onChange={e => setForm({ ...form, clientName: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company / Organization</label>
                <input
                  type="text"
                  placeholder="e.g. FinTech Bangladesh Ltd."
                  value={form.companyName}
                  onChange={e => setForm({ ...form, companyName: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      className="p-1 cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${star <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-slate-400 font-medium ml-2">{form.rating} out of 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Review Comment / অভিজ্ঞতা *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Write your feedback regarding our AI consultation or software services..."
                  value={form.comment}
                  onChange={e => setForm({ ...form, comment: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs px-5 py-2 rounded-xl shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
