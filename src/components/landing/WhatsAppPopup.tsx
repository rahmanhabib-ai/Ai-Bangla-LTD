import { useState, useEffect } from 'react';
import { X, Send, MessageSquare, Check, Sparkles } from 'lucide-react';

interface WhatsAppPopupProps {
  phoneNumber?: string; // Formatted number e.g. '+880 1815-034647'
  cleanNumber?: string; // Digits only e.g. '8801815034647'
}

export function WhatsAppPopup({
  phoneNumber = '+880 1815-034647',
  cleanNumber = '8801815034647',
}: WhatsAppPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [userMessage, setUserMessage] = useState('');
  const [showNotificationBadge, setShowNotificationBadge] = useState(true);

  // Auto-open popup once after 2.5 seconds on the home page
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasAutoOpened) {
        setIsOpen(true);
        setHasAutoOpened(true);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [hasAutoOpened]);

  const handleOpenWhatsApp = (customText?: string) => {
    const messageToSend = customText || userMessage || 'আসসালামু আলাইকুম! আমি Ai Bangla-এর সেবা ও সফটওয়্যার সল্যুশন সম্পর্কে জানতে আগ্রহী।';
    const encoded = encodeURIComponent(messageToSend);
    const url = `https://wa.me/${cleanNumber}?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const quickPrompts = [
    'কাস্টম এআই ও ওয়েব সফটওয়্যার সম্পর্কে জানতে চাই',
    'ভয়েস এআই এবং অটোমেশন নিয়ে কথা বলতে চাই',
    'আমাদের ব্যবসার জন্য কনসালটেশন শিডিউল করতে চাই',
  ];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end max-w-[calc(100vw-32px)]">
      {/* WhatsApp Chat Popup Box */}
      {isOpen && (
        <div className="w-[calc(100vw-32px)] max-w-[360px] sm:w-[370px] bg-[#0c121e] border border-emerald-500/30 rounded-2xl sm:rounded-3xl shadow-2xl shadow-emerald-950/50 overflow-hidden mb-3 sm:mb-4 transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center p-1.5 shadow-md">
                  {/* WhatsApp SVG Icon */}
                  <svg viewBox="0 0 24 24" className="w-full h-full fill-[#25D366]">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.33 7.34 9 7.41 8.73 7.71C8.46 8.01 7.69 8.73 7.69 10.2C7.69 11.67 8.76 13.08 8.91 13.28C9.06 13.49 10.97 16.44 13.91 17.71C14.61 18.01 15.15 18.19 15.58 18.33C16.28 18.55 16.92 18.52 17.42 18.45C17.98 18.36 19.14 17.74 19.38 17.06C19.63 16.39 19.63 15.81 19.55 15.69C19.48 15.57 19.28 15.5 18.98 15.35C18.68 15.2 17.21 14.47 16.93 14.37C16.66 14.27 16.46 14.22 16.26 14.52C16.06 14.82 15.49 15.5 15.31 15.69C15.14 15.89 14.97 15.91 14.67 15.76C14.37 15.61 13.41 15.3 12.27 14.28C11.39 13.49 10.79 12.52 10.62 12.22C10.45 11.92 10.6 11.76 10.75 11.61C10.89 11.47 11.06 11.25 11.21 11.07C11.36 10.9 11.41 10.77 11.51 10.57C11.61 10.37 11.56 10.2 11.48 10.05C11.41 9.9 10.81 8.42 10.56 7.82C10.31 7.22 10.06 7.31 9.88 7.31C9.71 7.31 9.53 7.34 9.53 7.34Z" />
                  </svg>
                </div>
                {/* Online pulse */}
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-300 border-2 border-emerald-700 rounded-full"></span>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-sm tracking-wide">Ai Bangla Support</h4>
                  <span className="px-1.5 py-0.5 text-[9px] bg-emerald-500/30 text-emerald-100 rounded-md font-mono">
                    Official
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-100/90">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  <span>সক্রিয় আছেন (অনলাইন)</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-black/20 text-white/80 hover:text-white transition-colors"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="p-4 space-y-3.5 bg-[#080d17]/95">
            {/* Incoming Message Card */}
            <div className="bg-[#121c2d] border border-white/5 rounded-2xl p-3.5 shadow-inner">
              <div className="flex items-center justify-between text-[11px] text-emerald-400 font-mono mb-1">
                <span>AI BANGLA HELPDESK</span>
                <span className="text-neutral-500">এখনই</span>
              </div>
              <p className="text-neutral-200 text-xs sm:text-sm leading-relaxed">
                আসসালামু আলাইকুম! 👋 Ai Bangla-তে স্বাগতম। আমাদের সার্ভিস, সফটওয়্যার বা কাস্টম প্রজেক্ট নিয়ে যেকোনো পরামর্শের জন্য সরাসরি WhatsApp-এ বার্তা দিন।
              </p>
              
              <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-neutral-400">হোয়াটসঅ্যাপ নাম্বার:</span>
                <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  {phoneNumber}
                </span>
              </div>
            </div>

            {/* Quick Suggestions */}
            <div>
              <p className="text-[11px] font-mono text-neutral-400 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>কুইক মেসেজ সিলেক্ট করুন:</span>
              </p>
              <div className="flex flex-col gap-1.5">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleOpenWhatsApp(prompt)}
                    className="text-left text-xs text-neutral-300 hover:text-emerald-300 bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 px-3 py-1.5 rounded-xl transition-all flex items-center justify-between group"
                  >
                    <span className="truncate">{prompt}</span>
                    <Send className="w-3 h-3 text-neutral-500 group-hover:text-emerald-400 shrink-0 ml-1 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div className="space-y-2 pt-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="আপনার মেসেজ লিখুন..."
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleOpenWhatsApp();
                    }
                  }}
                  className="w-full bg-[#111927] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => handleOpenWhatsApp()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                  title="মেসেজ পাঠান"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Direct WhatsApp Call-to-action Button */}
              <button
                type="button"
                onClick={() => handleOpenWhatsApp()}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all active:scale-[0.98]"
              >
                {/* Small WhatsApp Icon */}
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.33 7.34 9 7.41 8.73 7.71C8.46 8.01 7.69 8.73 7.69 10.2C7.69 11.67 8.76 13.08 8.91 13.28C9.06 13.49 10.97 16.44 13.91 17.71C14.61 18.01 15.15 18.19 15.58 18.33C16.28 18.55 16.92 18.52 17.42 18.45C17.98 18.36 19.14 17.74 19.38 17.06C19.63 16.39 19.63 15.81 19.55 15.69C19.48 15.57 19.28 15.5 18.98 15.35C18.68 15.2 17.21 14.47 16.93 14.37C16.66 14.27 16.46 14.22 16.26 14.52C16.06 14.82 15.49 15.5 15.31 15.69C15.14 15.89 14.97 15.91 14.67 15.76C14.37 15.61 13.41 15.3 12.27 14.28C11.39 13.49 10.79 12.52 10.62 12.22C10.45 11.92 10.6 11.76 10.75 11.61C10.89 11.47 11.06 11.25 11.21 11.07C11.36 10.9 11.41 10.77 11.51 10.57C11.61 10.37 11.56 10.2 11.48 10.05C11.41 9.9 10.81 8.42 10.56 7.82C10.31 7.22 10.06 7.31 9.88 7.31C9.71 7.31 9.53 7.34 9.53 7.34Z" />
                </svg>
                <span>সরাসরি WhatsApp-এ চ্যাট করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Trigger Button */}
      <div className="relative group">
        {/* Subtle tooltip when closed */}
        {!isOpen && (
          <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-neutral-900 border border-emerald-500/30 text-white text-xs px-3 py-1.5 rounded-xl whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>WhatsApp-এ সরাসরি কথা বলুন ({phoneNumber})</span>
          </div>
        )}

        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setShowNotificationBadge(false);
          }}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-xl shadow-emerald-950/60 flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-white/20 focus:outline-none"
          aria-label="WhatsApp Support"
        >
          {/* Subtle radiating ping ring when closed */}
          {!isOpen && (
            <span className="absolute -inset-1 rounded-full bg-emerald-500/30 animate-ping pointer-events-none"></span>
          )}

          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <>
              {/* WhatsApp Icon */}
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.33 7.34 9 7.41 8.73 7.71C8.46 8.01 7.69 8.73 7.69 10.2C7.69 11.67 8.76 13.08 8.91 13.28C9.06 13.49 10.97 16.44 13.91 17.71C14.61 18.01 15.15 18.19 15.58 18.33C16.28 18.55 16.92 18.52 17.42 18.45C17.98 18.36 19.14 17.74 19.38 17.06C19.63 16.39 19.63 15.81 19.55 15.69C19.48 15.57 19.28 15.5 18.98 15.35C18.68 15.2 17.21 14.47 16.93 14.37C16.66 14.27 16.46 14.22 16.26 14.52C16.06 14.82 15.49 15.5 15.31 15.69C15.14 15.89 14.97 15.91 14.67 15.76C14.37 15.61 13.41 15.3 12.27 14.28C11.39 13.49 10.79 12.52 10.62 12.22C10.45 11.92 10.6 11.76 10.75 11.61C10.89 11.47 11.06 11.25 11.21 11.07C11.36 10.9 11.41 10.77 11.51 10.57C11.61 10.37 11.56 10.2 11.48 10.05C11.41 9.9 10.81 8.42 10.56 7.82C10.31 7.22 10.06 7.31 9.88 7.31C9.71 7.31 9.53 7.34 9.53 7.34Z" />
              </svg>
              {/* Notification dot badge */}
              {showNotificationBadge && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 border-2 border-[#050505] rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
                  1
                </span>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
