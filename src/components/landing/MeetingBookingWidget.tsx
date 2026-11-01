import { useState, FormEvent } from 'react';
import { Calendar, User, Mail, Phone, Building2, CheckCircle2, Send, Video, MapPin, Copy, MessageSquare, ExternalLink } from 'lucide-react';
import { createBooking } from '@/lib/api';
import { HomepageContent, BookingItem } from '@/types';

interface MeetingBookingWidgetProps {
  onSuccess?: () => void;
  content?: HomepageContent | null;
}

export function MeetingBookingWidget({ onSuccess, content }: MeetingBookingWidgetProps) {
  const [formData, setFormData] = useState({
    clientName: '',
    email: '',
    phone: '',
    whatsapp: '',
    companyName: '',
    meetingType: 'virtual' as 'virtual' | 'physical',
    topic: 'Custom AI Software & Web/App Development',
    customRequirements: '',
    durationMinutes: 30 as 30 | 45 | 60,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    timeSlot: '11:00 AM - 12:00 PM',
  });

  const [submittedBooking, setSubmittedBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedMeet, setCopiedMeet] = useState(false);

  const topics = [
    'Custom AI Software & Web/App Development',
    'Voice AI & Automated Outbound Calling',
    'Smart POS & Retail Automation',
    'Custom Enterprise ERP / CRM System',
    'Custom Bangla LLM Model Fine-Tuning',
    'General AI Strategic Consultation',
    'Other Custom Software Idea',
  ];

  const timeSlots = [
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '05:00 PM - 06:00 PM',
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.clientName || !formData.email || !formData.whatsapp || !formData.companyName || !formData.customRequirements) return;

    setLoading(true);
    try {
      const result = await createBooking({
        clientName: formData.clientName,
        email: formData.email,
        phone: formData.whatsapp,
        whatsapp: formData.whatsapp,
        companyName: formData.companyName,
        meetingType: formData.meetingType,
        topic: formData.topic || 'Custom AI Software & Web/App Development',
        customRequirements: formData.customRequirements,
        notes: formData.customRequirements,
        durationMinutes: formData.durationMinutes,
        date: formData.date,
        timeSlot: formData.timeSlot,
      });

      setSubmittedBooking(result);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to generate Google Calendar Event URL
  const getGoogleCalendarUrl = () => {
    if (!submittedBooking) return '#';
    const dateStr = submittedBooking.date; // YYYY-MM-DD
    const startPart = submittedBooking.timeSlot.split('-')[0].trim();
    const isPmStart = startPart.includes('PM') && !startPart.startsWith('12');
    const rawStartHour = parseInt(startPart.split(':')[0], 10);
    const startHour = (startPart.includes('AM') && rawStartHour === 12) ? 0 : rawStartHour + (isPmStart ? 12 : 0);
    const startMinutes = parseInt(startPart.split(':')[1] || '0', 10);

    const duration = submittedBooking.durationMinutes || 30;
    let totalMinutes = startHour * 60 + startMinutes + duration;
    const endHour = Math.floor(totalMinutes / 60) % 24;
    const endMin = totalMinutes % 60;

    const startIso = `${dateStr.replace(/-/g, '')}T${startHour < 10 ? '0' + startHour : startHour}${startMinutes < 10 ? '0' + startMinutes : startMinutes}00`;
    const endIso = `${dateStr.replace(/-/g, '')}T${endHour < 10 ? '0' + endHour : endHour}${endMin < 10 ? '0' + endMin : endMin}00`;

    const title = `Ai Bangla B2B Consultation (${duration}m): ${submittedBooking.topic}`;
    const details = `Host / Organizer: contact@aibangla.com.bd (Ai Bangla Team)\nGuest / Client: ${submittedBooking.clientName} (${submittedBooking.email})\nCompany: ${submittedBooking.companyName || 'N/A'}\nDuration: ${duration} Minutes\nMeeting Mode: ${submittedBooking.meetingType === 'virtual' ? 'Google Meet Video Call' : 'Physical @ Gulshan HQ'}\nRequirements: ${submittedBooking.customRequirements || 'N/A'}\nGoogle Meet URL: ${submittedBooking.googleMeetLink || 'N/A'}`;
    const location = submittedBooking.meetingType === 'virtual' ? (submittedBooking.googleMeetLink || 'Google Meet Video Call') : 'Ai Bangla HQ, Gulshan-1, Dhaka-1212';
    
    const guests = `contact@aibangla.com.bd,${submittedBooking.email}`;

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&ctz=Asia/Dhaka&add=${encodeURIComponent(guests)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
  };

  const downloadIcsFile = () => {
    if (!submittedBooking) return;
    const dateStr = submittedBooking.date;
    const startPart = submittedBooking.timeSlot.split('-')[0].trim();
    const isPmStart = startPart.includes('PM') && !startPart.startsWith('12');
    const rawStartHour = parseInt(startPart.split(':')[0], 10);
    const startHour = (startPart.includes('AM') && rawStartHour === 12) ? 0 : rawStartHour + (isPmStart ? 12 : 0);
    const startMinutes = parseInt(startPart.split(':')[1] || '0', 10);

    const duration = submittedBooking.durationMinutes || 30;
    let totalMinutes = startHour * 60 + startMinutes + duration;
    const endHour = Math.floor(totalMinutes / 60) % 24;
    const endMin = totalMinutes % 60;

    const startIso = `${dateStr.replace(/-/g, '')}T${startHour < 10 ? '0' + startHour : startHour}${startMinutes < 10 ? '0' + startMinutes : startMinutes}00`;
    const endIso = `${dateStr.replace(/-/g, '')}T${endHour < 10 ? '0' + endHour : endHour}${endMin < 10 ? '0' + endMin : endMin}00`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ai Bangla//B2B AI Consultation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:aibangla-booking-${submittedBooking.id || Date.now()}@aibangla.com.bd`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;TZID=Asia/Dhaka:${startIso}`,
      `DTEND;TZID=Asia/Dhaka:${endIso}`,
      `SUMMARY:Ai Bangla B2B Consultation: ${submittedBooking.topic}`,
      `DESCRIPTION:Ai Bangla AI Consultation Session\\nClient: ${submittedBooking.clientName}\\nTopic: ${submittedBooking.topic}\\nGoogle Meet: ${submittedBooking.googleMeetLink || 'N/A'}\\nOrganizer: contact@aibangla.com.bd`,
      `LOCATION:${submittedBooking.meetingType === 'virtual' ? (submittedBooking.googleMeetLink || 'Google Meet Video Call') : 'Ai Bangla HQ, Gulshan-1, Dhaka-1212'}`,
      `ORGANIZER;CN="Ai Bangla Engineering Team":mailto:contact@aibangla.com.bd`,
      `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN=${submittedBooking.clientName}:mailto:${submittedBooking.email}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Reminder: Ai Bangla Consultation in 15 minutes',
      'TRIGGER:-PT15M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `AiBangla-Meeting-${submittedBooking.date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getWhatsAppUrl = () => {
    if (!submittedBooking) return '#';
    const cleanPhone = (submittedBooking.whatsapp || submittedBooking.phone).replace(/[^0-9]/g, '');
    const msg = `Hello Ai Bangla Engineering Team 👋,\n\nI just scheduled a consultation meeting on your website portal:\n\n📌 *Booking Details:*\n- *Client Name:* ${submittedBooking.clientName}\n- *Company:* ${submittedBooking.companyName || 'N/A'}\n- *Topic:* ${submittedBooking.topic}\n- *Date:* ${submittedBooking.date}\n- *Time:* ${submittedBooking.timeSlot}\n- *Google Meet URL:* ${submittedBooking.googleMeetLink || 'N/A'}\n\nPlease confirm our meeting schedule. Thank you!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const copyMeetLink = () => {
    if (submittedBooking?.googleMeetLink) {
      navigator.clipboard.writeText(submittedBooking.googleMeetLink);
      setCopiedMeet(true);
      setTimeout(() => setCopiedMeet(false), 2500);
    }
  };

  return (
    <section id="schedule" className="py-14 sm:py-20 lg:py-24 bg-[#070a12] relative border-t border-white/5">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Left Text */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-400 font-mono">
              <Calendar className="w-3.5 h-3.5" />
              <span>{content?.scheduleBadge || 'AUTOMATED CALENDAR CONSULTATION'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {content?.scheduleTitle || 'Schedule an AI Strategy & Software Meeting'}
            </h2>

            <p className="text-neutral-400 text-sm sm:text-base md:text-lg leading-relaxed">
              {content?.scheduleSubtitle || 'Book a 1-on-1 strategy session with our senior AI architects to discuss custom software development, automated voice bots, smart POS, and Bangla LLM deployment.'}
            </p>

            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-cyan-500/20 space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-neutral-300">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                <span>Instant Google Calendar & Meet Sync</span>
              </div>
              <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-neutral-300">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                <span>Custom Software Scope & Architecture Design</span>
              </div>
              <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-neutral-300">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                <span>Confidential Non-Disclosure Agreement (NDA)</span>
              </div>
            </div>

            {/* Direct WhatsApp Quick Chat Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[11px] sm:text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">সরাসরি WhatsApp সাপোর্ট</span>
                </div>
                <p className="text-xs text-neutral-300">
                  জরুরি আলোচনা বা তাৎক্ষণিক উত্তরের জন্য WhatsApp করুন
                </p>
                <p className="text-sm font-mono font-bold text-white tracking-wide">
                  +880 1815-034647
                </p>
              </div>
              <a
                href="https://wa.me/8801815034647?text=Hello%20Ai%20Bangla%20Team%2C%20I%20would%20like%20to%20discuss%20a%20project."
                target="_blank"
                rel="noreferrer"
                className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:from-emerald-700 active:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all active:scale-95 min-h-[42px]"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.33 7.34 9 7.41 8.73 7.71C8.46 8.01 7.69 8.73 7.69 10.2C7.69 11.67 8.76 13.08 8.91 13.28C9.06 13.49 10.97 16.44 13.91 17.71C14.61 18.01 15.15 18.19 15.58 18.33C16.28 18.55 16.92 18.52 17.42 18.45C17.98 18.36 19.14 17.74 19.38 17.06C19.63 16.39 19.63 15.81 19.55 15.69C19.48 15.57 19.28 15.5 18.98 15.35C18.68 15.2 17.21 14.47 16.93 14.37C16.66 14.27 16.46 14.22 16.26 14.52C16.06 14.82 15.49 15.5 15.31 15.69C15.14 15.89 14.97 15.91 14.67 15.76C14.37 15.61 13.41 15.3 12.27 14.28C11.39 13.49 10.79 12.52 10.62 12.22C10.45 11.92 10.6 11.76 10.75 11.61C10.89 11.47 11.06 11.25 11.21 11.07C11.36 10.9 11.41 10.77 11.51 10.57C11.61 10.37 11.56 10.2 11.48 10.05C11.41 9.9 10.81 8.42 10.56 7.82C10.31 7.22 10.06 7.31 9.88 7.31C9.71 7.31 9.53 7.34 9.53 7.34Z" />
                </svg>
                <span>WhatsApp চ্যাট</span>
              </a>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#090d16] border border-cyan-500/20 shadow-2xl relative overflow-hidden">
              {submittedBooking ? (
                <div className="py-6 space-y-6 text-left">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div>
                    <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Booking Confirmed</span>
                    <h3 className="text-2xl font-extrabold text-white mt-1">Meeting Scheduled Successfully!</h3>
                    <p className="text-neutral-300 text-sm mt-2 leading-relaxed">
                      Thank you <span className="text-cyan-400 font-semibold">{submittedBooking.clientName}</span>. Your consultation session is registered for <span className="text-cyan-300 font-semibold">{submittedBooking.date} ({submittedBooking.timeSlot})</span>.
                    </p>
                  </div>

                  {/* Google Meet & Calendar Box */}
                  <div className="p-5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold">
                        <Video className="w-4 h-4 text-cyan-400" />
                        <span>GOOGLE MEET VIDEO CALL</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono border border-cyan-500/30">
                        {submittedBooking.meetingType === 'virtual' ? 'Virtual Call' : 'Gulshan HQ'}
                      </span>
                    </div>

                    {submittedBooking.meetingType === 'virtual' ? (
                      <div className="flex items-center gap-2 bg-black/60 p-3 rounded-xl border border-white/10">
                        <input
                          type="text"
                          readOnly
                          value={submittedBooking.googleMeetLink || ''}
                          className="w-full bg-transparent text-xs text-cyan-300 font-mono outline-none"
                        />
                        <button
                          onClick={copyMeetLink}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedMeet ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-neutral-300 bg-black/40 p-3 rounded-xl">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Ai Bangla Central HQ, Gulshan Avenue, Gulshan-1, Dhaka-1212</span>
                      </div>
                    )}

                    {/* Auto-Sync & Calendar Info Banner */}
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300 font-mono">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                      <span>Auto-Sync Active: Calendar Invite & Google Meet link sent to <strong className="text-white">{submittedBooking.email}</strong></span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <a
                        href={getGoogleCalendarUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Google Calendar</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>

                      <button
                        type="button"
                        onClick={downloadIcsFile}
                        className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all border border-white/10 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Download .ics File</span>
                      </button>

                      <a
                        href={getWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Open WhatsApp</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    </div>
                  </div>

                  <button
                    onClick={() => setSubmittedBooking(null)}
                    className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold"
                  >
                    Book Another Consultation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-2">
                    <h3 className="text-xl font-bold text-white">Book Strategy Meeting</h3>
                    <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full">
                      BST (GMT+6)
                    </span>
                  </div>

                  {/* Meeting Type Toggle if Physical allowed, else Virtual Badge */}
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1.5">Meeting Mode</label>
                    {content?.allowPhysicalMeeting ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, meetingType: 'virtual' })}
                          className={`py-2.5 px-3 rounded-xl text-xs font-mono border flex items-center justify-center gap-2 transition-all ${
                            formData.meetingType === 'virtual'
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                              : 'bg-black/40 border-white/10 text-neutral-400'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Google Meet (Online)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, meetingType: 'physical' })}
                          className={`py-2.5 px-3 rounded-xl text-xs font-mono border flex items-center justify-center gap-2 transition-all ${
                            formData.meetingType === 'physical'
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                              : 'bg-black/40 border-white/10 text-neutral-400'
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Gulshan HQ (In-Person)</span>
                        </button>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 flex items-center gap-2 text-xs text-cyan-300 font-mono">
                        <Video className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Online Virtual Meeting via Google Meet (Auto-Synced)</span>
                      </div>
                    )}
                  </div>

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Full Name *</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={formData.clientName}
                          onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                          placeholder="e.g. Tanvir Hossain"
                          className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Email Address *</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Number & Company */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">WhatsApp Number *</label>
                      <div className="relative">
                        <MessageSquare className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={formData.whatsapp}
                          onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                          placeholder="+8801700000000"
                          className="w-full bg-black/40 border border-emerald-500/30 focus:border-emerald-400 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Company / Organization *</label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={formData.companyName}
                          onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                          placeholder="e.g. Apex Tech Ltd."
                          className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Custom Requirements / Software Description */}
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      Project Requirements / Ideas (Custom Software & AI Details) *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={formData.customRequirements}
                      onChange={(e) => setFormData({ ...formData, customRequirements: e.target.value })}
                      placeholder="Tell us what software or AI tool you want to build. E.g., 'We need a custom e-commerce web app with Bangla AI chat support and automated invoice generation...' "
                      className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  {/* Meeting Duration Selector */}
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1.5">Meeting Duration</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[30, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setFormData({ ...formData, durationMinutes: mins as 30 | 45 | 60 })}
                          className={`py-2 px-3 rounded-xl text-xs font-mono border transition-all cursor-pointer ${
                            formData.durationMinutes === mins
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                              : 'bg-black/40 border-white/10 text-neutral-400 hover:text-white'
                          }`}
                        >
                          {mins} Mins {mins === 30 ? '(Standard)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Date & Time Slot */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Preferred Date</label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Time Slot (BST)</label>
                      <select
                        value={formData.timeSlot}
                        onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
                      >
                        {timeSlots.map((slot, i) => (
                          <option key={i} value={slot} className="bg-neutral-900 text-white">
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-400 text-white font-bold text-sm hover:opacity-95 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    {loading ? (
                      <span>Processing Calendar Sync...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Confirm Consultation & Sync Calendar</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
