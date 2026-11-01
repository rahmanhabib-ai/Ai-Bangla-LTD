import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Mic, Sparkles, Volume2, RefreshCw, User, CheckCircle2 } from 'lucide-react';
import { HomepageContent } from '@/types';

interface LiveAiWidgetProps {
  content?: HomepageContent | null;
}

export function LiveAiWidget({ content }: LiveAiWidgetProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: 'আসসালামু আলাইকুম! আমি Ai Bangla-র সেন্ট্রাল এআই অ্যাসিস্ট্যান্ট। কীভাবে আপনাকে সাহায্য করতে পারি?',
      time: 'Just now',
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sampleQuestions = [
    'আপনার ভয়েস এআই কীভাবে কাজ করে?',
    'Smart POS সফটওয়্যারের বৈশিষ্ট্যগুলো কী?',
    'কাস্টম এআই অ্যাপ ডেভেলপমেন্ট সময়সীমা কেমন?',
    'How do I integrate Ai Bangla Voice API?',
  ];

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { sender: 'user' as const, text: query, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let aiResponse = 'Ai Bangla আমাদের নিজস্ব টেকনোলজিতে বাংলা ও ইংরেজি উভয় ভাষায় রিয়েল-টাইম অটোমেশন প্রদান করে। আমাদের যেকোনো ডেমো বা এপিআই অ্যাকসেসের জন্য "Book AI Consultation" বাটন চাপুন।';

      if (query.includes('ভয়েস') || query.includes('Voice') || query.includes('কল')) {
        aiResponse = 'আমাদের Voice AI Portal (voice.aibangla.com.bd) অটোমেটেড আউটবাউন্ড ও ইনবাউন্ড কাস্টমার কেয়ার কল পরিচালনা করতে সক্ষম। এটি মাত্র ২০০ms ল্যাটেন্সিতে প্রাকৃতিক বাংলা উচ্চারণে উত্তর দেয়।';
      } else if (query.includes('POS') || query.includes('পিওএস') || query.includes('সফ্টওয়্যার')) {
        aiResponse = 'Smart POS AI (pos.aibangla.com.bd) সুপারস্টোর ও রিটেল শপের জন্য ভয়েস কমান্ড বিলিং, অটো ইনভেনট্রি প্রেডিকশন এবং সেলস অ্যানালিটিক্স প্রদান করে।';
      } else if (query.includes('ডেভেলপমেন্ট') || query.includes('অ্যাপ') || query.includes('LLM')) {
        aiResponse = 'আমরা প্রতিটি এন্টারপ্রাইজের চাহিদা অনুযায়ী কাস্টম বাংলা এলএলএম মডেল ফাইন-টিউনিং এবং সিকিউর মোবাইল/ওয়েব এআই সফটওয়্যার বানিয়ে থাকি।';
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: aiResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <section className="py-14 sm:py-20 bg-[#050505] relative border-t border-white/5">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-400 font-mono mb-3">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>{content?.liveAiBadge || 'INTERACTIVE LIVE DEMO'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2 sm:mb-3">
            {content?.liveAiTitle || 'Experience Ai Bangla Core Live'}
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm md:text-base">
            {content?.liveAiSubtitle || 'Test our conversational AI engine directly on this widget in Bengali or English.'}
          </p>
        </div>

        {/* Chat Interface Container */}
        <div className="max-w-3xl mx-auto rounded-2xl bg-[#090d16] border border-cyan-500/20 shadow-[0_0_40px_rgba(6,182,212,0.15)] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 sm:px-6 sm:py-4 bg-[#0d1320] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2">
                  <span>Ai Bangla Assistant</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h4>
                <span className="text-[10px] sm:text-[11px] font-mono text-cyan-400/80">Online • Bangla LLM v2.0 Engine</span>
              </div>
            </div>

            <button
              onClick={() => setMessages([{ sender: 'ai', text: 'আসসালামু আলাইকুম! আমি Ai Bangla-র সেন্ট্রাল এআই অ্যাসিস্ট্যান্ট। কীভাবে আপনাকে সাহায্য করতে পারি?', time: 'Just now' }])}
              className="p-1.5 sm:p-2 rounded-lg bg-white/5 hover:bg-white/10 active:bg-white/15 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              title="Reset Chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="p-4 sm:p-6 h-[270px] sm:h-[320px] overflow-y-auto space-y-3 sm:space-y-4 bg-[#060910] scrollbar-thin scrollbar-thumb-cyan-500/20">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2 sm:gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                    <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none'
                      : 'bg-[#111827] border border-cyan-500/20 text-neutral-200 rounded-tl-none shadow-md'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className="text-[9px] sm:text-[10px] text-neutral-400 block mt-1 text-right font-mono">
                    {msg.time}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-300 shrink-0">
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-3 py-2 rounded-xl w-fit">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Ai Bangla Engine is thinking...</span>
              </div>
            )}
          </div>

          {/* Sample Prompts: Horizontal scrollable for mobile */}
          <div className="px-4 py-2.5 sm:px-6 sm:py-3 bg-[#0a0e18] border-t border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[10px] sm:text-[11px] font-mono text-neutral-400 shrink-0">Try asking:</span>
            {sampleQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="whitespace-nowrap text-[10px] sm:text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/15 active:bg-cyan-500/20 border border-white/10 hover:border-cyan-500/30 text-neutral-300 hover:text-cyan-300 transition-all cursor-pointer touch-manipulation shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 sm:p-4 bg-[#0d1320] border-t border-white/10 flex items-center gap-2 sm:gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about Voice AI, POS AI, Bangla LLM..."
              className="flex-1 bg-black/40 border border-white/10 focus:border-cyan-500/50 rounded-xl px-3 sm:px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none transition-colors"
            />

            <button
              onClick={() => handleSend()}
              className="p-2.5 sm:p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)] min-w-[42px] min-h-[42px] flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
