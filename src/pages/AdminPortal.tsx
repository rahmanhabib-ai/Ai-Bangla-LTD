import { useState, useEffect, FormEvent } from 'react';
import { 
  ShieldCheck, 
  Layers, 
  Globe, 
  Calendar, 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Video,
  MapPin,
  Phone,
  Mail,
  X,
  XCircle,
  AlertCircle,
  Send,
  Database,
  Star,
  ThumbsUp,
  Quote,
  Handshake,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Key,
  LogOut,
  User,
  ArrowLeft
} from 'lucide-react';
import { AiVoiceBrandLogo } from '@/components/AiVoiceBrandLogo';
import { 
  HomepageContent, 
  SubdomainItem, 
  ProjectItem, 
  BookingItem, 
  ContactLead,
  ClientReview,
  PartnerItem
} from '@/types';
import { 
  fetchHomepageContent, 
  updateHomepageContent, 
  fetchSubdomains, 
  updateSubdomain, 
  fetchProjects, 
  createProject, 
  updateProject, 
  deleteProject, 
  fetchBookings, 
  updateBookingStatus, 
  updateBooking,
  deleteBooking,
  sendEmailNotification,
  fetchSmtpConfig,
  updateSmtpConfig,
  testSmtpConfig,
  fetchGoogleConnect,
  updateGoogleConnect,
  disconnectGoogleConnect,
  fetchLeads,
  fetchReviews,
  updateReview,
  deleteReview,
  createReview,
  fetchPartners,
  createPartner,
  updatePartner,
  deletePartner,
  adminLogin,
  adminVerifyToken,
  adminLogout,
  adminChangeCredentials,
  getStoredAdminToken,
  setStoredAdminToken,
  removeStoredAdminToken
} from '@/lib/api';

import { generateProfessionalEmailHtml, CustomEmailBranding } from '@/lib/emailTemplates';
import { createGoogleCalendarEvent } from '@/lib/googleCalendarService';
import { 
  signInWithGoogleOAuth, 
  signOutGoogleOAuth, 
  subscribeToAuthChanges, 
  getGoogleAccessToken 
} from '@/lib/firebase';

interface AdminPortalProps {
  onBackToHome?: () => void;
}

export function AdminPortal({ onBackToHome }: AdminPortalProps) {
  // Authentication & Security Gate State
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking');
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Login form state
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Change Credentials / Security Modal
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [secCurrentPassword, setSecCurrentPassword] = useState('');
  const [secNewUsername, setSecNewUsername] = useState('');
  const [secNewPassword, setSecNewPassword] = useState('');
  const [secConfirmPassword, setSecConfirmPassword] = useState('');
  const [secSaving, setSecSaving] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secSuccess, setSecSuccess] = useState<string | null>(null);
  const [secShowCurrent, setSecShowCurrent] = useState(false);
  const [secShowNew, setSecShowNew] = useState(false);
  const [secShowConfirm, setSecShowConfirm] = useState(false);

  const [activeTab, setActiveTab] = useState<'content' | 'subdomains' | 'projects' | 'bookings' | 'leads' | 'reviews' | 'partners' | 'email_center' | 'admin_profile'>('bookings');

  // Local state
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [subdomains, setSubdomains] = useState<SubdomainItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [partners, setPartners] = useState<PartnerItem[]>([]);

  // Custom Email Branding & Signature State
  const [emailBranding, setEmailBranding] = useState<CustomEmailBranding>(() => {
    try {
      const saved = localStorage.getItem('aibangla_email_branding');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      brandName: 'Ai Bangla',
      tagline: 'Enterprise AI Solutions & Web Automation Platform',
      logoUrl: '',
      senderName: 'Ai Bangla Engineering Team',
      senderEmail: 'contact@aibangla.com.bd',
      websiteUrl: 'https://aibangla.com.bd',
      address: 'Gulshan Avenue, Dhaka 1212, Bangladesh',
      customSignature: '',
      footerText: '© 2026 Ai Bangla. All rights reserved.',
    };
  });

  // Universal Live Email Preview Modal State
  const [universalPreviewModal, setUniversalPreviewModal] = useState<{
    isOpen: boolean;
    type: 'Approved' | 'Rescheduled' | 'Cancelled' | 'Feedback' | 'Completed' | 'Test' | 'Custom' | 'Marketing';
    to: string;
    clientName: string;
    companyName?: string;
    topic?: string;
    date?: string;
    timeSlot?: string;
    googleMeetLink?: string;
    subject: string;
    messageBody: string;
    title?: string;
    onConfirmSend: (subject: string, body: string) => Promise<void>;
  } | null>(null);

  const [universalPreviewTab, setUniversalPreviewTab] = useState<'visual' | 'code'>('visual');
  const [isDispatchingUniversalEmail, setIsDispatchingUniversalEmail] = useState(false);

  // Marketing Campaign State
  const [marketingAudience, setMarketingAudience] = useState<'leads' | 'bookings' | 'custom'>('leads');
  const [marketingCustomList, setMarketingCustomList] = useState<string>('');
  const [marketingPreset, setMarketingPreset] = useState<string>('ai_launch');
  const [marketingSubject, setMarketingSubject] = useState<string>('🚀 Introducing Enterprise AI & Web Automation Solutions - Ai Bangla');
  const [marketingBody, setMarketingBody] = useState<string>(
    `Dear Valued Partner,\n\nWe are excited to share our upgraded Enterprise AI & Web Automation capabilities at Ai Bangla.\n\nWhether you need intelligent conversational AI bots, custom CRM workflow automations, or full-stack cloud software, our senior engineering team is ready to deliver tailored solutions.\n\nKey Capabilities Available Now:\n• Sovereign Voice AI & Speech Automation\n• B2B Enterprise Dashboards & Cloud SQL Databases\n• Google Workspace Calendar & Tasks Scheduling Automations\n\nTo celebrate this release, we are offering complimentary 1-on-1 technical strategy consultations this month. Schedule your meeting directly at https://aibangla.com.bd or reply to this email.\n\nBest regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd`
  );
  const [isSendingBulkEmail, setIsSendingBulkEmail] = useState<boolean>(false);
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);

  // Add Partner Modal state
  const [showAddPartnerModal, setShowAddPartnerModal] = useState(false);
  const [newPartnerForm, setNewPartnerForm] = useState({
    name: '',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    industry: 'Technology & Software',
    websiteUrl: 'https://aibangla.com.bd',
    active: true,
  });
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(null);

  // Deleting booking modal & confirm modal
  const [deletingBooking, setDeletingBooking] = useState<BookingItem | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    itemName: string;
    itemDetails?: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  // Email dispatch modal state
  const [emailModalBooking, setEmailModalBooking] = useState<BookingItem | null>(null);
  const [emailModalType, setEmailModalType] = useState<'Approved' | 'Rescheduled' | 'Cancelled' | 'Feedback' | 'Completed' | 'Test' | 'Custom'>('Approved');
  const [emailCustomSubject, setEmailCustomSubject] = useState<string>('');
  const [emailCustomMessage, setEmailCustomMessage] = useState<string>('');
  const [emailPreviewTab, setEmailPreviewTab] = useState<'visual' | 'code'>('visual');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Lead reply modal state
  const [replyingLead, setReplyingLead] = useState<ContactLead | null>(null);
  const [leadReplySubject, setLeadReplySubject] = useState<string>('');
  const [leadReplyBody, setLeadReplyBody] = useState<string>('');
  const [leadReplyTemplate, setLeadReplyTemplate] = useState<string>('custom');
  const [isSendingLeadReply, setIsSendingLeadReply] = useState(false);

  // Hostinger SMTP & Google Connect state
  const [smtpForm, setSmtpForm] = useState({
    host: 'smtp.hostinger.com',
    port: 465,
    user: 'contact@aibangla.com.bd',
    pass: '',
    fromName: 'Ai Bangla Engineering Team',
    status: 'ready_for_credentials',
  });
  const [testRecipientEmail, setTestRecipientEmail] = useState<string>('stratproamz@gmail.com');
  const [isSavingSmtp, setIsSavingSmtp] = useState(false);
  const [isTestingSmtp, setIsTestingSmtp] = useState(false);

  const [googleState, setGoogleState] = useState<{
    connected: boolean;
    email: string;
    connectedAt: string | null;
  }>({
    connected: false,
    email: '',
    connectedAt: null,
  });
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false);

  // New project modal / form state
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newProj, setNewProj] = useState({
    title: '',
    category: 'Voice AI' as ProjectItem['category'],
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    techStackStr: 'React, Node.js, AI',
    externalUrl: 'https://voice.aibangla.com.bd',
    featured: true,
  });

  // Edit project modal
  const [editingProj, setEditingProj] = useState<ProjectItem | null>(null);

  // Edit/Reschedule booking modal
  const [editingBooking, setEditingBooking] = useState<BookingItem | null>(null);

  // Load initial data from API
  const loadData = async () => {
    setLoading(true);
    try {
      const [c, s, p, b, l, revs, parts, smtp, gConnect] = await Promise.all([
        fetchHomepageContent(),
        fetchSubdomains(),
        fetchProjects(),
        fetchBookings(),
        fetchLeads(),
        fetchReviews(),
        fetchPartners(),
        fetchSmtpConfig(),
        fetchGoogleConnect(),
      ]);
      setContent(c);
      setSubdomains(s);
      setProjects(p);
      setBookings(b);
      setLeads(l);
      setReviews(revs);
      setPartners(parts);

      if (smtp) {
        setSmtpForm(prev => ({
          ...prev,
          host: smtp.host || 'smtp.hostinger.com',
          port: smtp.port || 465,
          user: smtp.user || 'contact@aibangla.com.bd',
          pass: smtp.pass || '',
          fromName: smtp.fromName || 'Ai Bangla Engineering Team',
          status: smtp.status || (smtp.hasPassword ? 'active' : 'ready_for_credentials'),
        }));
      }
      if (gConnect) {
        setGoogleState(gConnect);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSmtp = async () => {
    setIsSavingSmtp(true);
    try {
      const res = await updateSmtpConfig({
        host: smtpForm.host,
        port: smtpForm.port,
        user: smtpForm.user,
        pass: smtpForm.pass,
        fromName: smtpForm.fromName,
      });
      triggerNotify(res.message || 'Hostinger SMTP configuration saved persistently!');
    } catch {
      triggerNotify('SMTP Configuration saved.');
    } finally {
      setIsSavingSmtp(false);
    }
  };

  const handleTestSmtp = async () => {
    setIsTestingSmtp(true);
    try {
      const res = await testSmtpConfig({
        host: smtpForm.host,
        port: smtpForm.port,
        user: smtpForm.user,
        pass: smtpForm.pass,
        fromName: smtpForm.fromName,
        testRecipient: testRecipientEmail,
      });
      if (res.success) {
        setSmtpForm(prev => ({ ...prev, status: 'active' }));
      }
      triggerNotify(res.message);
    } catch (err: any) {
      triggerNotify('🔴 SMTP Test error: ' + (err.message || 'Failed to connect'));
    } finally {
      setIsTestingSmtp(false);
    }
  };

  const handleGoogleDisconnect = async () => {
    try {
      await signOutGoogleOAuth();
      await disconnectGoogleConnect();
      setGoogleState({
        connected: false,
        email: '',
        connectedAt: null,
      });
      triggerNotify('Google Workspace & Tasks account disconnected.');
    } catch (err: any) {
      console.error(err);
      triggerNotify('Error disconnecting: ' + (err.message || 'Unknown error'));
    }
  };

  const handleOneTimeGoogleConnect = async () => {
    setIsConnectingGoogle(true);
    triggerNotify('Opening Google OAuth Popup... Please authorize Google Tasks & Calendar access.');

    try {
      const res = await signInWithGoogleOAuth();
      setGoogleState({
        connected: true,
        email: res.email,
        connectedAt: new Date().toISOString(),
      });
      triggerNotify(`🟢 Google OAuth2 Sign-In Successful as ${res.email}! Workspace Calendar & Tasks access granted and stored in Firestore.`);
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      triggerNotify(`🔴 Google OAuth Sign-In Failed: ${err.message || 'Popup closed or user cancelled'}`);
    } finally {
      setIsConnectingGoogle(false);
    }
  };

  // Countdown timer for brute-force security lockout
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds(prev => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  // Initial authentication gate verification
  useEffect(() => {
    const checkAdminSession = async () => {
      const token = getStoredAdminToken();
      if (!token) {
        setAuthStatus('unauthenticated');
        return;
      }
      try {
        const verifyRes = await adminVerifyToken(token);
        if (verifyRes.valid) {
          setAuthToken(token);
          setAdminUsername(verifyRes.username || 'admin');
          setAuthStatus('authenticated');
          loadData();
        } else {
          removeStoredAdminToken();
          setAuthStatus('unauthenticated');
        }
      } catch {
        removeStoredAdminToken();
        setAuthStatus('unauthenticated');
      }
    };

    checkAdminSession();

    // Subscribe to Firebase auth state changes to persist connection across page reloads
    const unsubscribe = subscribeToAuthChanges(
      (user) => {
        if (user && user.email) {
          setGoogleState({
            connected: true,
            email: user.email,
            connectedAt: new Date().toISOString(),
          });
        }
      },
      () => {
        // User signed out or no token
      }
    );

    return () => unsubscribe();
  }, []);

  // IP Lockout countdown timer
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const formatLockoutTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours} ঘণ্টা ${mins} মিনিট ${secs} সেকেন্ড`;
    }
    return `${mins} মিনিট ${secs} সেকেন্ড`;
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginUserId.trim()) {
      setLoginError('দয়া করে আপনার ইউজার আইডি প্রদান করুন।');
      return;
    }
    if (!loginPassword) {
      setLoginError('দয়া করে আপনার পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    setLoginLoading(true);
    try {
      const res = await adminLogin({
        username: loginUserId.trim(),
        password: loginPassword,
      });

      if (res.success && res.token) {
        setStoredAdminToken(res.token, rememberMe);
        setAuthToken(res.token);
        setAdminUsername(res.username || loginUserId.trim());
        setAuthStatus('authenticated');
        setLoginPassword('');
        setLoginError(null);
        setLockoutSeconds(0);
        triggerNotify('🟢 প্রমাণীকরণ সফল! অ্যাডমিন প্যানেলে স্বাগতম।');
        loadData();
      } else {
        setLoginError(res.error || 'ভুল ইউজার আইডি বা পাসওয়ার্ড!');
        if (res.locked && res.remainingSeconds) {
          setLockoutSeconds(res.remainingSeconds);
        }
      }
    } catch {
      setLoginError('সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি।');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      if (authToken) {
        await adminLogout(authToken);
      }
    } catch {
      // ignore
    }
    removeStoredAdminToken();
    setAuthToken(null);
    setAuthStatus('unauthenticated');
    setLoginPassword('');
    triggerNotify('সফলভাবে অ্যাডমিন লগআউট সম্পন্ন হয়েছে।');
    if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
      window.history.pushState(null, '', '/');
    }
    if (onBackToHome) {
      onBackToHome();
    }
  };

  const handleChangeCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);

    if (!secCurrentPassword) {
      setSecError('বর্তমান পাসওয়ার্ড প্রদান আবশ্যক।');
      return;
    }
    if (secNewPassword && secNewPassword.length < 6) {
      setSecError('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (secNewPassword && secNewPassword !== secConfirmPassword) {
      setSecError('নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।');
      return;
    }

    if (!authToken) {
      setSecError('প্রমাণীকরণ সেশন মেয়াদোত্তীর্ণ। দয়া করে পুনরায় লগইন করুন।');
      return;
    }

    setSecSaving(true);
    try {
      const res = await adminChangeCredentials(authToken, {
        currentPassword: secCurrentPassword,
        newUsername: secNewUsername.trim() || undefined,
        newPassword: secNewPassword.trim() || undefined,
      });

      if (res.success) {
        setSecSuccess(res.message || 'ক্রেডেনশিয়ালস সফলভাবে আপডেট ও ডাটাবেজে সেভ হয়েছে!');
        if (res.username) setAdminUsername(res.username);
        setSecCurrentPassword('');
        setSecNewPassword('');
        setSecConfirmPassword('');
        triggerNotify('🟢 অ্যাডমিন সিকিউরিটি ক্রেডেনশিয়ালস সফলভাবে আপডেট হয়েছে!');
        setTimeout(() => {
          setShowSecurityModal(false);
          setSecSuccess(null);
        }, 2200);
      } else {
        setSecError(res.error || 'ক্রেডেনশিয়াল পরিবর্তন ব্যর্থ হয়েছে।');
      }
    } catch {
      setSecError('সার্ভার এরর: তথ্য আপডেট করা যায়নি।');
    } finally {
      setSecSaving(false);
    }
  };

  const triggerNotify = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(null), 3000);
  };

  // Handlers
  const handleSaveContent = async () => {
    if (!content) return;
    await updateHomepageContent(content);
    triggerNotify('Homepage content updated successfully!');
  };

  const handleUpdateSubdomainItem = async (sub: SubdomainItem) => {
    const updated = await updateSubdomain(sub);
    setSubdomains(updated);
    triggerNotify(`Subdomain "${sub.name}" updated!`);
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!newProj.title) return;

    const created = await createProject({
      ...newProj,
      techStack: newProj.techStackStr.split(',').map(s => s.trim()).filter(Boolean),
    });

    setProjects(prev => [created, ...prev]);
    setShowAddProjectModal(false);
    setNewProj({
      title: '',
      category: 'Voice AI',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      techStackStr: 'React, Node.js, AI',
      externalUrl: 'https://voice.aibangla.com.bd',
      featured: true,
    });
    triggerNotify('New project added successfully!');
  };

  const handleSaveEditedProject = async () => {
    if (!editingProj) return;
    const updated = await updateProject(editingProj.id, editingProj);
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    setEditingProj(null);
    triggerNotify('Project changes saved!');
  };

  const handleDeleteProj = (id: string) => {
    const proj = projects.find(p => p.id === id);
    const titleName = proj ? proj.title : 'Selected Project';
    setDeleteConfirmModal({
      isOpen: true,
      title: 'Delete AI Project',
      itemName: titleName,
      itemDetails: proj ? `Category: ${proj.category} | Link: ${proj.externalUrl}` : undefined,
      onConfirm: async () => {
        await deleteProject(id);
        setProjects(prev => prev.filter(p => p.id !== id));
        triggerNotify(`Project "${titleName}" deleted successfully.`);
      }
    });
  };

  const handleSyncGoogleCalendarEvent = async (booking: BookingItem) => {
    let token = getGoogleAccessToken();
    if (!token) {
      try {
        const authRes = await signInWithGoogleOAuth();
        token = authRes.accessToken;
      } catch (err: any) {
        triggerNotify('🔴 Google OAuth authentication required to sync Google Calendar: ' + (err.message || 'Cancelled'));
        return;
      }
    }

    triggerNotify(`⏳ Syncing Google Calendar event & generating Google Meet for ${booking.clientName}...`);

    const calendarRes = await createGoogleCalendarEvent(booking, token);

    if (!calendarRes.success) {
      triggerNotify('🔴 Google Calendar Sync Error: ' + calendarRes.error);
      return;
    }

    const meetUrl = calendarRes.meetLink || booking.googleMeetLink || 'https://meet.google.com/aibangla-consultation';
    
    // Save generated Google Meet link to booking
    const updated = await updateBooking(booking.id, {
      googleMeetLink: meetUrl,
      status: 'Approved',
    });

    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, googleMeetLink: meetUrl, status: 'Approved' } : b));

    // Send confirmation email containing Google Meet link
    try {
      const template = generateProfessionalEmailHtml({
        type: 'Approved',
        to: booking.email,
        clientName: booking.clientName,
        companyName: booking.companyName,
        topic: booking.topic,
        date: booking.date,
        timeSlot: booking.timeSlot,
        googleMeetLink: meetUrl,
        branding: emailBranding,
      });
      await sendEmailNotification({
        to: booking.email,
        subject: template.subject,
        htmlBody: template.html,
        type: 'Approved',
        branding: emailBranding,
      });
      triggerNotify(`🟢 Google Calendar event created with Google Meet (${meetUrl}) & synchronized with ${booking.email}!`);
    } catch (emailErr: any) {
      triggerNotify(`🟢 Google Calendar synced (${meetUrl}), but email notification error: ${emailErr.message}`);
    }
  };

  const handleBookingStatusToggle = async (booking: BookingItem, newStatus: BookingItem['status']) => {
    try {
      const updated = await updateBookingStatus(booking.id, newStatus);
      setBookings(prev => prev.map(b => b.id === booking.id ? updated : b));

      if (newStatus === 'Cancelled') {
        const template = generateProfessionalEmailHtml({
          type: 'Cancelled',
          to: booking.email,
          clientName: booking.clientName,
          companyName: booking.companyName,
          topic: booking.topic,
          date: booking.date,
          timeSlot: booking.timeSlot,
          googleMeetLink: booking.googleMeetLink,
        });
        await sendEmailNotification({
          to: booking.email,
          subject: template.subject,
          htmlBody: template.html,
          type: 'Cancelled',
        });
        triggerNotify(`🔴 Booking cancelled & cancellation email automatically dispatched to ${booking.email}!`);
      } else if (newStatus === 'Completed') {
        const template = generateProfessionalEmailHtml({
          type: 'Feedback',
          to: booking.email,
          clientName: booking.clientName,
          companyName: booking.companyName,
          topic: booking.topic,
          date: booking.date,
          timeSlot: booking.timeSlot,
          googleMeetLink: booking.googleMeetLink,
        });
        await sendEmailNotification({
          to: booking.email,
          subject: template.subject,
          htmlBody: template.html,
          type: 'Feedback',
        });
        triggerNotify(`⭐ Meeting marked Completed & review request email automatically sent to ${booking.email}!`);
      } else if (newStatus === 'Approved') {
        // Automatically attempt Google Calendar sync upon meeting confirmation!
        const token = getGoogleAccessToken();
        if (token) {
          await handleSyncGoogleCalendarEvent(booking);
        } else {
          const template = generateProfessionalEmailHtml({
            type: 'Approved',
            to: booking.email,
            clientName: booking.clientName,
            companyName: booking.companyName,
            topic: booking.topic,
            date: booking.date,
            timeSlot: booking.timeSlot,
            googleMeetLink: booking.googleMeetLink,
          });
          await sendEmailNotification({
            to: booking.email,
            subject: template.subject,
            htmlBody: template.html,
            type: 'Approved',
          });
          triggerNotify(`🟢 Booking approved & confirmation email dispatched to ${booking.email}! (Tip: Connect Google Workspace to auto-sync Calendar & Meet)`);
        }
      } else {
        triggerNotify(`Booking status changed to ${newStatus}`);
      }
    } catch (err) {
      console.error(err);
      triggerNotify(`Booking status updated to ${newStatus}`);
    }
  };

  const handleConfirmDeleteBooking = async () => {
    if (!deletingBooking) return;
    const { id, clientName } = deletingBooking;
    setDeletingBooking(null);
    try {
      await deleteBooking(id);
      setBookings(prev => prev.filter(p => p.id !== id));
      triggerNotify(`🗑️ Booking for "${clientName}" permanently deleted.`);
    } catch (err) {
      console.error(err);
      triggerNotify('Error deleting booking record.');
    }
  };

  const handleSaveEditedBooking = async () => {
    if (!editingBooking) return;
    const updated = await updateBooking(editingBooking.id, editingBooking);
    setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
    setEditingBooking(null);
    triggerNotify('Booking schedule & details updated successfully!');
  };

  const handleToggleReviewApproval = async (rev: ClientReview) => {
    try {
      const updated = await updateReview(rev.id, { approved: !rev.approved });
      setReviews(prev => prev.map(r => r.id === rev.id ? updated : r));
      triggerNotify(`Review by ${rev.clientName} ${!rev.approved ? 'Approved for website display' : 'Hidden'}`);
    } catch (err) {
      console.error(err);
      triggerNotify('Error updating review status.');
    }
  };

  const handleDeleteReview = (id: string, name: string) => {
    const rev = reviews.find(r => r.id === id);
    setDeleteConfirmModal({
      isOpen: true,
      title: 'Delete Client Review',
      itemName: `Review by ${name}`,
      itemDetails: rev ? `Rating: ${rev.rating}/5 Stars • "${rev.comment.substring(0, 60)}..."` : undefined,
      onConfirm: async () => {
        try {
          await deleteReview(id);
          setReviews(prev => prev.filter(r => r.id !== id));
          triggerNotify('Review deleted successfully.');
        } catch (err) {
          console.error(err);
          triggerNotify('Error deleting review.');
        }
      }
    });
  };

  // Partner handlers
  const handleCreatePartnerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPartnerForm.name) return;
    try {
      const created = await createPartner(newPartnerForm);
      setPartners(prev => [created, ...prev]);
      setShowAddPartnerModal(false);
      setNewPartnerForm({
        name: '',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
        industry: 'Technology & Software',
        websiteUrl: 'https://aibangla.com.bd',
        active: true,
      });
      triggerNotify(`Partner "${created.name}" added successfully!`);
    } catch (err) {
      console.error(err);
      triggerNotify('Error adding partner.');
    }
  };

  const handleUpdatePartnerSubmit = async () => {
    if (!editingPartner) return;
    try {
      const updated = await updatePartner(editingPartner.id, editingPartner);
      setPartners(prev => prev.map(p => p.id === updated.id ? updated : p));
      setEditingPartner(null);
      triggerNotify(`Partner "${updated.name}" updated!`);
    } catch (err) {
      console.error(err);
      triggerNotify('Error updating partner.');
    }
  };

  const handleTogglePartnerActive = async (p: PartnerItem) => {
    try {
      const updated = await updatePartner(p.id, { active: !p.active });
      setPartners(prev => prev.map(part => part.id === p.id ? updated : part));
      triggerNotify(`Partner "${p.name}" ${!p.active ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      console.error(err);
      triggerNotify('Error toggling partner status.');
    }
  };

  const handleDeletePartnerClick = (id: string, name: string) => {
    const part = partners.find(p => p.id === id);
    setDeleteConfirmModal({
      isOpen: true,
      title: 'Remove Corporate Partner',
      itemName: name,
      itemDetails: part ? `Industry: ${part.industry || 'Enterprise Partner'} | Status: ${part.active ? 'Active' : 'Inactive'}` : undefined,
      onConfirm: async () => {
        try {
          await deletePartner(id);
          setPartners(prev => prev.filter(p => p.id !== id));
          triggerNotify(`Partner "${name}" removed successfully.`);
        } catch (err) {
          console.error(err);
          triggerNotify('Error removing partner.');
        }
      }
    });
  };

  // Lead Reply Handlers
  const handleSaveEmailBranding = () => {
    localStorage.setItem('aibangla_email_branding', JSON.stringify(emailBranding));
    triggerNotify('🟢 Email Branding, Signature & Footer Settings saved permanently!');
  };

  const handleApplyMarketingPreset = (presetKey: string) => {
    setMarketingPreset(presetKey);
    if (presetKey === 'ai_launch') {
      setMarketingSubject('🚀 Introducing Enterprise AI & Web Automation Solutions - Ai Bangla');
      setMarketingBody(
        `Dear Valued Partner,\n\nWe are excited to share our upgraded Enterprise AI & Web Automation capabilities at Ai Bangla.\n\nWhether you need intelligent conversational AI bots, custom CRM workflow automations, or full-stack cloud software, our senior engineering team is ready to deliver tailored solutions.\n\nKey Capabilities Available Now:\n• Sovereign Voice AI & Speech Automation\n• B2B Enterprise Dashboards & Cloud SQL Databases\n• Google Workspace Calendar & Tasks Scheduling Automations\n\nTo celebrate this release, we are offering complimentary 1-on-1 technical strategy consultations this month. Schedule your meeting directly at https://aibangla.com.bd or reply to this email.\n\nBest regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd`
      );
    } else if (presetKey === 'strategy_offer') {
      setMarketingSubject('💡 Complimentary B2B AI & Architecture Strategy Session - Ai Bangla');
      setMarketingBody(
        `Dear Business Leader,\n\nAre you looking to streamline your company operations, automate customer support, or integrate intelligent AI workflows into your existing tech stack?\n\nAi Bangla is offering exclusive 30-minute high-level technical consultation calls for prospective business partners this week.\n\nDuring this session, our principal engineer will:\n1. Audit your current software workflows\n2. Identify fast-ROI automation opportunities\n3. Provide a clear architectural roadmap\n\nBook your slot now at https://aibangla.com.bd or reply directly to this email.\n\nSincerely,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd`
      );
    } else if (presetKey === 'newsletter') {
      setMarketingSubject('📈 Ai Bangla Quarterly Platform Updates & B2B Case Studies');
      setMarketingBody(
        `Hello,\n\nHere is a quick digest of what our team at Ai Bangla has built this quarter:\n\n• Multi-Tenant AI Agent Architecture with Cloud SQL & Google Calendar Sync\n• High-Throughput Real-Time Voice Bot Pipelines\n• Instant Hostinger SMTP Mail Delivery & Lead Response Engine\n\nExplore our latest live demos and sub-domain portals at https://aibangla.com.bd.\n\nBest regards,\nAi Bangla Engineering Team`
      );
    }
  };

  const handlePreviewMarketingEmail = () => {
    setUniversalPreviewModal({
      isOpen: true,
      type: 'Marketing',
      to: marketingAudience === 'leads' ? `${leads.length} Contact Leads` : marketingAudience === 'bookings' ? `${bookings.length} Booking Clients` : 'Custom Email Recipients',
      clientName: 'Valued Client',
      subject: marketingSubject,
      messageBody: marketingBody,
      title: 'Marketing Campaign Email Preview',
      onConfirmSend: async (finalSubject, finalBody) => {
        setMarketingSubject(finalSubject);
        setMarketingBody(finalBody);
        setUniversalPreviewModal(null);
        await handleLaunchBulkCampaignWithParams(finalSubject, finalBody);
      },
    });
  };

  const handleLaunchBulkCampaignWithParams = async (subjectStr: string, bodyStr: string) => {
    let recipients: { name: string; email: string }[] = [];
    if (marketingAudience === 'leads') {
      recipients = leads.map(l => ({ name: l.name, email: l.email }));
    } else if (marketingAudience === 'bookings') {
      recipients = bookings.map(b => ({ name: b.clientName, email: b.email }));
    } else {
      const lines = marketingCustomList.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
      recipients = lines.map(e => ({ name: 'Valued Client', email: e }));
    }

    const uniqueMap = new Map<string, { name: string; email: string }>();
    recipients.forEach(r => {
      if (r.email && r.email.includes('@')) uniqueMap.set(r.email.toLowerCase(), r);
    });
    const list = Array.from(uniqueMap.values());

    if (list.length === 0) {
      alert('Please select or paste at least one valid recipient email address.');
      return;
    }

    if (!confirm(`Confirm dispatching campaign email to ${list.length} recipient(s) via Hostinger SMTP?`)) return;

    setIsSendingBulkEmail(true);
    setBulkProgress({ current: 0, total: list.length });

    let successCount = 0;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      setBulkProgress({ current: i + 1, total: list.length });

      const emailTemplate = generateProfessionalEmailHtml({
        type: 'Marketing',
        to: item.email,
        clientName: item.name,
        customSubject: subjectStr,
        customMessage: bodyStr,
        branding: emailBranding,
      });

      try {
        const res = await sendEmailNotification({
          to: item.email,
          subject: emailTemplate.subject,
          htmlBody: emailTemplate.html,
          type: 'Marketing',
          customMessage: bodyStr,
          branding: emailBranding,
        });
        if (res.success) successCount++;
      } catch (e) {
        console.error(`Failed to send campaign email to ${item.email}`, e);
      }
    }

    setIsSendingBulkEmail(false);
    setBulkProgress(null);
    triggerNotify(`🚀 Bulk Campaign Completed! ${successCount}/${list.length} emails dispatched via Hostinger SMTP.`);
  };

  const handleOpenLeadReplyModal = (lead: ContactLead) => {
    setReplyingLead(lead);
    setLeadReplySubject(`Re: ${lead.subject || 'Inquiry to Ai Bangla'}`);
    setLeadReplyTemplate('custom');
    const defaultMsg = `Dear ${lead.name},\n\nThank you for contacting Ai Bangla regarding "${lead.subject || 'your inquiry'}".\n\nWe have received your message:\n"${lead.message}"\n\nOur engineering team would be happy to discuss your custom software & AI requirements. You can schedule a direct consultation call with us on our portal or reply to this message with your preferred time.\n\nBest regards,\nAi Bangla Engineering Team\nhttps://aibangla.com.bd\ncontact@aibangla.com.bd`;
    setLeadReplyBody(defaultMsg);
  };

  const handleApplyLeadTemplate = (templateKey: string) => {
    if (!replyingLead) return;
    setLeadReplyTemplate(templateKey);
    if (templateKey === 'consultation') {
      setLeadReplySubject(`Re: ${replyingLead.subject || 'Consultation Proposal'} - Ai Bangla AI Engineering`);
      setLeadReplyBody(
        `Dear ${replyingLead.name},\n\nThank you for reaching out to Ai Bangla regarding your interest in AI & Custom Software Development.\n\nWe would love to invite you to a 1-on-1 strategy consultation session with our technical architect. We will analyze your workflow and propose a tailored AI solution for your business.\n\nYou can pick your preferred meeting date and time slot directly on our booking schedule, or reply to this email with your convenient time.\n\nLooking forward to collaborating with you!\n\nWarm regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd`
      );
    } else if (templateKey === 'proposal') {
      setLeadReplySubject(`Re: ${replyingLead.subject || 'Project Requirements'} - Ai Bangla Scope & Estimate`);
      setLeadReplyBody(
        `Dear ${replyingLead.name},\n\nThank you for providing the requirements for your project.\n\nOur senior software engineers have reviewed your request regarding:\n"${replyingLead.message}"\n\nWe are preparing a preliminary technical proposal and project cost breakdown. Would you be available for a brief call or WhatsApp discussion to confirm a few technical specifications?\n\nSincerely,\nAi Bangla Engineering Team\nhttps://aibangla.com.bd`
      );
    } else if (templateKey === 'received') {
      setLeadReplySubject(`Re: ${replyingLead.subject || 'Inquiry Acknowledged'} - Ai Bangla`);
      setLeadReplyBody(
        `Hello ${replyingLead.name},\n\nWe have received your message regarding "${replyingLead.subject || 'your inquiry'}" and assigned it to our engineering support team.\n\nOne of our specialists will get back to you with detailed information within 24 hours.\n\nThank you for contacting Ai Bangla!\n\nBest regards,\nSupport Desk | Ai Bangla`
      );
    }
  };

  const handlePreviewLeadReply = () => {
    if (!replyingLead) return;
    setUniversalPreviewModal({
      isOpen: true,
      type: 'Custom',
      to: replyingLead.email,
      clientName: replyingLead.name,
      subject: leadReplySubject,
      messageBody: leadReplyBody,
      title: 'Contact Lead Email Reply Preview',
      onConfirmSend: async (finalSubject, finalBody) => {
        setLeadReplySubject(finalSubject);
        setLeadReplyBody(finalBody);
        setUniversalPreviewModal(null);
        await handleExecuteLeadReplySendWithParams(finalSubject, finalBody);
      },
    });
  };

  const handleExecuteLeadReplySendWithParams = async (subjectStr: string, bodyStr: string) => {
    if (!replyingLead) return;
    setIsSendingLeadReply(true);
    try {
      const template = generateProfessionalEmailHtml({
        type: 'Custom',
        to: replyingLead.email,
        clientName: replyingLead.name,
        customSubject: subjectStr,
        customMessage: bodyStr,
        branding: emailBranding,
      });

      const res = await sendEmailNotification({
        to: replyingLead.email,
        subject: template.subject,
        htmlBody: template.html,
        type: 'Custom',
        customMessage: bodyStr,
        branding: emailBranding,
        bookingData: { clientName: replyingLead.name, email: replyingLead.email },
      });

      if (res.success) {
        const updatedLeads = leads.map(l => l.id === replyingLead.id ? {
          ...l,
          replied: true,
          replyMessage: bodyStr,
          repliedAt: new Date().toISOString()
        } : l);
        setLeads(updatedLeads);

        triggerNotify(`🟢 Reply email successfully sent to ${replyingLead.email}!`);
        setReplyingLead(null);
      } else {
        triggerNotify(`🔴 Email send error: ${res.message || 'Failed to dispatch email'}`);
      }
    } catch (err: any) {
      console.error(err);
      triggerNotify(`🔴 Error sending reply email: ${err.message}`);
    } finally {
      setIsSendingLeadReply(false);
    }
  };

  const handleSendLeadReplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyingLead || !leadReplyBody) return;
    await handleExecuteLeadReplySendWithParams(leadReplySubject, leadReplyBody);
  };

  const handleDeleteLead = (id: string, name: string) => {
    const lead = leads.find(l => l.id === id);
    setDeleteConfirmModal({
      isOpen: true,
      title: 'Delete Lead Inquiry',
      itemName: `Inquiry from "${name}"`,
      itemDetails: lead ? `Email: ${lead.email} | Subject: "${lead.subject || 'Inquiry'}"` : undefined,
      onConfirm: () => {
        setLeads(prev => prev.filter(l => l.id !== id));
        triggerNotify(`Lead inquiry from "${name}" removed.`);
      }
    });
  };




  const getGoogleCalendarUrlForBooking = (b: BookingItem) => {
    const dateStr = b.date;
    const startPart = b.timeSlot.split('-')[0].trim();
    const isPmStart = startPart.includes('PM') && !startPart.startsWith('12');
    const rawStartHour = parseInt(startPart.split(':')[0], 10);
    const startHour = (startPart.includes('AM') && rawStartHour === 12) ? 0 : rawStartHour + (isPmStart ? 12 : 0);
    const startMinutes = parseInt(startPart.split(':')[1] || '0', 10);

    const duration = b.durationMinutes || 30;
    let totalMinutes = startHour * 60 + startMinutes + duration;
    const endHour = Math.floor(totalMinutes / 60) % 24;
    const endMin = totalMinutes % 60;

    const startIso = `${dateStr.replace(/-/g, '')}T${startHour < 10 ? '0' + startHour : startHour}${startMinutes < 10 ? '0' + startMinutes : startMinutes}00`;
    const endIso = `${dateStr.replace(/-/g, '')}T${endHour < 10 ? '0' + endHour : endHour}${endMin < 10 ? '0' + endMin : endMin}00`;

    const title = `Ai Bangla B2B Consultation (${duration}m): ${b.topic}`;
    const details = `Host / Organizer: contact@aibangla.com.bd (Ai Bangla Team)\nGuest / Client: ${b.clientName} (${b.email})\nCompany: ${b.companyName || 'N/A'}\nDuration: ${duration} Minutes\nMeeting Mode: ${b.meetingType === 'virtual' ? 'Google Meet Video Call' : 'Physical @ Gulshan HQ'}\nRequirements: ${b.customRequirements || b.notes || 'N/A'}\nGoogle Meet URL: ${b.googleMeetLink || 'N/A'}`;
    const location = b.meetingType === 'virtual' ? (b.googleMeetLink || 'Google Meet Video Call') : 'Ai Bangla HQ, Gulshan-1, Dhaka-1212';
    const guests = `contact@aibangla.com.bd,${b.email}`;

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&ctz=Asia/Dhaka&add=${encodeURIComponent(guests)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
  };

  const handleExecuteEmailSend = async () => {
    if (!emailModalBooking) return;
    setIsSendingEmail(true);

    try {
      const template = generateProfessionalEmailHtml({
        type: emailModalType,
        to: emailModalBooking.email,
        clientName: emailModalBooking.clientName,
        companyName: emailModalBooking.companyName,
        topic: emailModalBooking.topic,
        date: emailModalBooking.date,
        timeSlot: emailModalBooking.timeSlot,
        googleMeetLink: emailModalBooking.googleMeetLink,
        customSubject: emailCustomSubject || undefined,
        customMessage: emailCustomMessage || undefined,
        fromName: smtpForm.fromName,
        branding: emailBranding,
      });

      const res = await sendEmailNotification({
        to: emailModalBooking.email,
        subject: template.subject,
        htmlBody: template.html,
        type: emailModalType,
        bookingData: emailModalBooking,
        customMessage: emailCustomMessage || undefined,
        branding: emailBranding,
      });
      triggerNotify(res.message || `Official Branded Email dispatched to ${emailModalBooking.email}!`);
    } catch (err: any) {
      triggerNotify('🔴 Email dispatch error: ' + (err.message || 'Failed to send'));
    } finally {
      setIsSendingEmail(false);
      setEmailModalBooking(null);
    }
  };

  // 1. Loading / Security Checking Screen
  if (authStatus === 'checking') {
    return (
      <div className="pt-36 pb-24 min-h-screen bg-[#04060b] text-white flex flex-col items-center justify-center px-4">
        <div className="p-8 rounded-3xl bg-[#090d16] border border-purple-500/30 max-w-md w-full text-center space-y-4 shadow-2xl">
          <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
          <div className="pt-4 flex justify-center">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-wide">নিরাপত্তা যাচাইকরণ চলছে...</h2>
          <p className="text-xs font-mono text-neutral-400">
            Ai Bangla Sovereign Security Protocol - Validating session credentials
          </p>
        </div>
      </div>
    );
  }

  // 2. Strict Authentication Gate Login Screen
  if (authStatus === 'unauthenticated') {
    return (
      <div className="pt-28 pb-20 min-h-screen bg-[#04060b] text-white flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md">
          {/* Brand Header */}
          <div className="text-center mb-8 space-y-3">
            <div className="inline-block">
              <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sovereign Security Gateway</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              অ্যাডমিন সিকিউরিটি পোর্টাল
            </h1>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
              এই সিস্টেমে প্রবেশের জন্য অনুমোদিত ইউজার আইডি ও মাস্টার পাসওয়ার্ড আবশ্যক। অননুমোদিত প্রবেশাধিকার কঠোরভাবে নিষিদ্ধ।
            </p>
          </div>

          {/* Login Box */}
          <div className="p-8 rounded-3xl bg-[#090d16] border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.15)] backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500" />

            {loginError && (
              <div className="mb-6 p-4 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs font-medium flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="w-full">
                  <p className="font-semibold leading-relaxed">{loginError}</p>
                  {lockoutSeconds > 0 && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-black/60 border border-red-500/30 font-mono text-[11px] text-red-300 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-red-400 animate-pulse shrink-0" />
                      <span>আইপি লকডাউন অবশিষ্ট সময়: <strong className="text-white">{formatLockoutTime(lockoutSeconds)}</strong></span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2 font-mono flex items-center justify-between">
                  <span>ইউজার আইডি (User ID)</span>
                  <span className="text-[10px] text-neutral-500">Authorized Admin</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={loginUserId}
                    onChange={(e) => setLoginUserId(e.target.value)}
                    placeholder="admin"
                    autoComplete="username"
                    disabled={loginLoading || lockoutSeconds > 0}
                    className="w-full px-4 py-3 pl-11 rounded-xl bg-black/60 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm transition-all font-mono disabled:opacity-50"
                    required
                  />
                  <User className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2 font-mono flex items-center justify-between">
                  <span>লগইন পাসওয়ার্ড (Password)</span>
                  <span className="text-[10px] text-neutral-500">Master Secret</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    disabled={loginLoading || lockoutSeconds > 0}
                    className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-black/60 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm transition-all font-mono disabled:opacity-50"
                    required
                  />
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-white/20 bg-black/50 text-cyan-500 focus:ring-cyan-500"
                  />
                  <span>সেশন মনে রাখুন (Remember Session)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loginLoading || lockoutSeconds > 0}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 text-white font-bold text-sm shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:shadow-[0_0_35px_rgba(168,85,247,0.6)] hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-mono"
              >
                {loginLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>প্রমাণীকরণ চলছে...</span>
                  </>
                ) : lockoutSeconds > 0 ? (
                  <span>সিস্টেম সাময়িক লক ({lockoutSeconds}s)</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>পাসওয়ার্ড ভেরিফাই করে প্রবেশ করুন</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/5 text-center">
              <button
                type="button"
                onClick={onBackToHome}
                className="text-xs text-neutral-400 hover:text-white transition-colors inline-flex items-center gap-1.5 font-mono cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>মূল ওয়েবসাইটে ফিরে যান (Back to Website)</span>
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-[11px] font-mono text-neutral-500 space-y-1">
            <p className="flex items-center justify-center gap-1.5">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>End-to-End Cryptographically Protected Admin Route</span>
            </p>
            <p>© 2026 Ai Bangla Sovereign AI Security Infrastructure</p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Admin Dashboard View
  return (
    <div className="pt-28 pb-20 bg-[#04060b] min-h-screen text-white font-sans">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 p-6 rounded-3xl bg-[#090d16] border border-purple-500/30 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <AiVoiceBrandLogo customLogoUrl={content?.siteLogoUrl} />
            <div className="h-8 w-px bg-white/10 hidden sm:block" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">Admin Control Portal</h1>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                  LIVE CONTROL
                </span>
              </div>
              <p className="text-neutral-400 text-xs font-mono mt-0.5">
                Central dynamic manager for aibangla.com.bd & connected sub-domains
              </p>
            </div>
          </div>

          {/* Action buttons & Logged in info */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>User: <strong className="text-white">{adminUsername}</strong></span>
            </div>

            <button
              onClick={() => {
                setActiveTab('admin_profile');
                setSecCurrentPassword('');
                setSecNewUsername(adminUsername);
                setSecNewPassword('');
                setSecConfirmPassword('');
                setSecError(null);
                setSecSuccess(null);
              }}
              className="px-3.5 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-mono flex items-center gap-1.5 border border-purple-500/30 cursor-pointer transition-colors"
              title="Admin Profile & Security Credentials"
            >
              <Key className="w-3.5 h-3.5 text-purple-400" />
              <span>অ্যাডমিন প্রোফাইল</span>
            </button>

            <button
              onClick={loadData}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync Data</span>
            </button>

            {/* Logout Button (CSS Selector 1) */}
            <button
              onClick={handleAdminLogout}
              className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 active:scale-95 text-red-200 hover:text-white text-xs font-mono font-bold flex items-center gap-2 border border-red-500/40 hover:border-red-500/70 shadow-[0_0_15px_rgba(239,68,68,0.2)] cursor-pointer transition-all duration-200"
              title="Logout from Admin Portal"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" />
              <span>লগআউট (Logout)</span>
            </button>
          </div>
        </div>

        {/* Notification Alert */}
        {savedMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-sm font-medium flex items-center gap-3 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{savedMessage}</span>
          </div>
        )}

        {/* Admin Workspace Layout (Sidebar Navigation + Main Content Area) */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Vertical Sidebar Navigation (CSS Selector 2) */}
          <aside className="w-full lg:w-72 shrink-0 bg-[#090d16]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-3 sm:p-4 shadow-2xl lg:sticky lg:top-24 space-y-2">
            <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                  Admin Sidebar
                </p>
                <p className="text-xs text-neutral-200 font-bold">সাইডবার কন্ট্রোল মেনু</p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="System Online" />
            </div>

            <nav className="flex flex-col gap-1.5 w-full">
              {/* 1. Projects Control */}
              <button
                onClick={() => setActiveTab('projects')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'projects'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Layers className={`w-4 h-4 ${activeTab === 'projects' ? 'text-white' : 'text-purple-400'}`} />
                  <span>Projects Control</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'projects' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {projects.length}
                </span>
              </button>

              {/* 2. Sub-domains Manager */}
              <button
                onClick={() => setActiveTab('subdomains')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'subdomains'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Globe className={`w-4 h-4 ${activeTab === 'subdomains' ? 'text-white' : 'text-indigo-400'}`} />
                  <span>Sub-domains Manager</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'subdomains' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {subdomains.length}
                </span>
              </button>

              {/* 3. Meeting Bookings */}
              <button
                onClick={() => setActiveTab('bookings')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'bookings'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Calendar className={`w-4 h-4 ${activeTab === 'bookings' ? 'text-white' : 'text-cyan-400'}`} />
                  <span>Meeting Bookings</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'bookings' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {bookings.length}
                </span>
              </button>

              {/* 4. Contact Leads */}
              <button
                onClick={() => setActiveTab('leads')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'leads'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className={`w-4 h-4 ${activeTab === 'leads' ? 'text-white' : 'text-emerald-400'}`} />
                  <span>Contact Leads</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'leads' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {leads.length}
                </span>
              </button>

              {/* 5. Client Reviews */}
              <button
                onClick={() => setActiveTab('reviews')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'reviews'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Star className="w-4 h-4 text-amber-400" />
                  <span>Client Reviews</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'reviews' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {reviews.length}
                </span>
              </button>

              {/* 6. Our Partners */}
              <button
                onClick={() => setActiveTab('partners')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'partners'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Handshake className="w-4 h-4 text-purple-400" />
                  <span>Our Partners</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeTab === 'partners' ? 'bg-white/20 text-white' : 'bg-black/40 text-neutral-400'
                }`}>
                  {partners.length}
                </span>
              </button>

              {/* 7. Email Center & Marketing */}
              <button
                onClick={() => setActiveTab('email_center')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'email_center'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-cyan-400" />
                  <span>Email & Marketing</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </button>

              {/* 8. Homepage Content */}
              <button
                onClick={() => setActiveTab('content')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'content'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-purple-400/40'
                    : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Settings className={`w-4 h-4 ${activeTab === 'content' ? 'text-white' : 'text-neutral-400'}`} />
                  <span>Homepage Content</span>
                </div>
              </button>

              {/* 9. Admin Profile & Security Tab */}
              <button
                onClick={() => setActiveTab('admin_profile')}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer text-left ${
                  activeTab === 'admin_profile'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-400/50'
                    : 'bg-emerald-950/20 text-emerald-300 hover:text-white hover:bg-emerald-900/30 border border-emerald-500/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Admin Profile</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  নিরাপত্তা
                </span>
              </button>
            </nav>

            {/* Quick System Info in Sidebar Footer */}
            <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-neutral-400 px-2 space-y-1">
              <div className="flex items-center justify-between">
                <span>Active User:</span>
                <span className="text-cyan-300 font-bold truncate max-w-[120px]">{adminUsername}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>System:</span>
                <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Secured
                </span>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 w-full space-y-6">

        {/* TAB 1: PROJECTS CONTROL */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Project Manager</h3>
                <p className="text-neutral-400 text-xs font-mono">
                  Add, edit, or remove showcase projects displayed across the homepage and /portfolio.
                </p>
              </div>

              <button
                onClick={() => setShowAddProjectModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Project</span>
              </button>
            </div>

            {/* Project List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((proj) => (
                <div key={proj.id} className="p-6 rounded-2xl bg-[#090d16] border border-white/10 space-y-4 relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold uppercase">
                        {proj.category}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingProj(proj)}
                          className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs"
                          title="Edit Project"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProj(proj.id)}
                          className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-white mb-1">{proj.title}</h4>
                    <p className="text-neutral-400 text-xs leading-relaxed line-clamp-2 mb-3">{proj.description}</p>
                    
                    <div className="text-[11px] font-mono text-cyan-400 truncate bg-black/40 p-2 rounded border border-white/5">
                      Link: {proj.externalUrl}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-neutral-500">
                    Tech: {proj.techStack.join(', ')}
                  </div>
                </div>
              ))}
            </div>

            {/* ADD PROJECT MODAL */}
            {showAddProjectModal && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-[#0b0f19] border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-4">
                  <h3 className="text-xl font-bold text-white">Add New AI Project</h3>
                  <form onSubmit={handleCreateProject} className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Project Title *</label>
                      <input
                        type="text"
                        required
                        value={newProj.title}
                        onChange={e => setNewProj({ ...newProj, title: e.target.value })}
                        placeholder="e.g. Bangla Voice Bot v3"
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-neutral-400 mb-1">Category</label>
                        <select
                          value={newProj.category}
                          onChange={e => setNewProj({ ...newProj, category: e.target.value as any })}
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                        >
                          <option value="Voice AI">Voice AI</option>
                          <option value="POS System">POS System</option>
                          <option value="Custom LLM">Custom LLM</option>
                          <option value="Mobile Apps">Mobile Apps</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-neutral-400 mb-1">Image URL</label>
                        <input
                          type="text"
                          value={newProj.imageUrl}
                          onChange={e => setNewProj({ ...newProj, imageUrl: e.target.value })}
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Subdomain / External Direct Link URL *</label>
                      <input
                        type="text"
                        required
                        value={newProj.externalUrl}
                        onChange={e => setNewProj({ ...newProj, externalUrl: e.target.value })}
                        placeholder="https://voice.aibangla.com.bd"
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Tech Stack (comma separated)</label>
                      <input
                        type="text"
                        value={newProj.techStackStr}
                        onChange={e => setNewProj({ ...newProj, techStackStr: e.target.value })}
                        placeholder="React, FastAPI, PyTorch"
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={newProj.description}
                        onChange={e => setNewProj({ ...newProj, description: e.target.value })}
                        placeholder="Brief overview of what this project accomplishes..."
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-xl bg-purple-600 text-white font-bold text-sm hover:bg-purple-500"
                      >
                        Create Project
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddProjectModal(false)}
                        className="px-6 py-3 rounded-xl bg-white/10 text-white font-bold text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* EDIT PROJECT MODAL */}
            {editingProj && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-[#0b0f19] border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-4">
                  <h3 className="text-xl font-bold text-white">Edit Project Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Title</label>
                      <input
                        type="text"
                        value={editingProj.title}
                        onChange={e => setEditingProj({ ...editingProj, title: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Subdomain Link URL</label>
                      <input
                        type="text"
                        value={editingProj.externalUrl}
                        onChange={e => setEditingProj({ ...editingProj, externalUrl: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={editingProj.description}
                        onChange={e => setEditingProj({ ...editingProj, description: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleSaveEditedProject}
                        className="flex-1 py-3 rounded-xl bg-purple-600 text-white font-bold text-sm hover:bg-purple-500"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingProj(null)}
                        className="px-6 py-3 rounded-xl bg-white/10 text-white font-bold text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SUBDOMAINS MANAGER */}
        {activeTab === 'subdomains' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-white">Sub-domain Link Manager</h3>
              <p className="text-neutral-400 text-xs font-mono">
                Update sub-domain URLs, badges, titles, and descriptions dynamically without editing source code.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subdomains.map((sub) => (
                <div key={sub.id} className="p-6 rounded-2xl bg-[#090d16] border border-cyan-500/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400 font-mono">{sub.category}</span>
                    <input
                      type="text"
                      value={sub.badge}
                      onChange={e => setSubdomains(subdomains.map(s => s.id === sub.id ? { ...s, badge: e.target.value } : s))}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/40 w-28 text-right font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Subdomain Name</label>
                    <input
                      type="text"
                      value={sub.name}
                      onChange={e => setSubdomains(subdomains.map(s => s.id === sub.id ? { ...s, name: e.target.value } : s))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Subdomain Redirect URL</label>
                    <input
                      type="text"
                      value={sub.subdomainUrl}
                      onChange={e => setSubdomains(subdomains.map(s => s.id === sub.id ? { ...s, subdomainUrl: e.target.value } : s))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-sm text-cyan-300 font-mono text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Short Description</label>
                    <textarea
                      rows={2}
                      value={sub.description}
                      onChange={e => setSubdomains(subdomains.map(s => s.id === sub.id ? { ...s, description: e.target.value } : s))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-neutral-300 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    onClick={() => handleUpdateSubdomainItem(sub)}
                    className="w-full py-2.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Subdomain Settings</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BOOKINGS MANAGER */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Google Workspace Integration Banner */}
            <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <span className="text-white font-bold block">Google Workspace Integration Active</span>
                  <span className="text-neutral-400">Host Email: <strong className="text-cyan-300">contact@aibangla.com.bd</strong> | Google Calendar & Meet Auto-Sync Active</span>
                </div>
              </div>
              <a
                href="https://calendar.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/30 flex items-center gap-1 shrink-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Open Google Calendar</span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">Meeting Schedule Leads & Bookings</h3>
                <p className="text-neutral-400 text-xs font-mono">
                  Approve, reschedule, cancel, or send official email notifications to clients dynamically.
                </p>
              </div>
              <div className="text-xs font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-xl">
                Total Bookings: {bookings.length}
              </div>
            </div>

            <div className="space-y-4">
              {bookings.map((b) => (
                <div key={b.id} className={`p-6 rounded-2xl bg-[#090d16] border transition-all space-y-4 ${
                  b.status === 'Cancelled' ? 'border-red-500/30 opacity-75' : 'border-white/10'
                }`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-white text-base">{b.clientName}</span>
                        <span className="text-xs text-neutral-400">({b.companyName || 'No Company'})</span>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          b.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          b.status === 'Completed' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                          b.status === 'Cancelled' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {b.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                          {b.meetingType === 'physical' ? <MapPin className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                          <span>{b.meetingType === 'physical' ? 'Physical (HQ)' : 'Google Meet'}</span>
                        </span>
                      </div>

                      <div className="text-xs text-cyan-300 font-mono font-semibold pt-1">
                        Topic: {b.topic}
                      </div>
                    </div>

                    {/* Controls & Actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => handleSyncGoogleCalendarEvent(b)}
                        className="px-3 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 text-xs font-bold border border-purple-500/40 flex items-center gap-1.5 cursor-pointer"
                        title="Create & Auto-Sync Google Calendar Event + Meet Link with Client"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Auto-Sync Calendar & Meet</span>
                      </button>

                      <button
                        onClick={() => {
                          setEmailModalBooking(b);
                          setEmailModalType(
                            b.status === 'Approved' ? 'Approved' :
                            b.status === 'Cancelled' ? 'Cancelled' :
                            b.status === 'Completed' ? 'Feedback' : 'Approved'
                          );
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 text-xs font-bold border border-blue-500/40 flex items-center gap-1.5 cursor-pointer"
                        title="Send Official Email Notification"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Email</span>
                      </button>

                      <a
                        href={`https://wa.me/${(b.whatsapp || b.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          `Hello ${b.clientName}, regarding your Ai Bangla meeting (${b.date} @ ${b.timeSlot}): `
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-xs font-bold border border-emerald-500/40 flex items-center gap-1.5 cursor-pointer"
                        title="Open WhatsApp Chat"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        onClick={() => setEditingBooking(b)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold border border-cyan-500/40 flex items-center gap-1 cursor-pointer"
                        title="Reschedule or Edit Details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Reschedule / Edit</span>
                      </button>

                      {b.status !== 'Approved' && (
                        <button
                          onClick={() => handleBookingStatusToggle(b, 'Approved')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold border border-emerald-500/40 cursor-pointer"
                        >
                          Approve
                        </button>
                      )}

                      {b.status !== 'Completed' && (
                        <button
                          onClick={() => handleBookingStatusToggle(b, 'Completed')}
                          className="px-3 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-bold border border-blue-500/40 cursor-pointer"
                        >
                          Complete
                        </button>
                      )}

                      {b.status !== 'Cancelled' && (
                        <button
                          onClick={() => handleBookingStatusToggle(b, 'Cancelled')}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}

                      <button
                        onClick={() => setDeletingBooking(b)}
                        className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/30 cursor-pointer"
                        title="Delete Booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono text-neutral-300">
                    <div><span className="text-neutral-500">Email:</span> {b.email}</div>
                    <div><span className="text-neutral-500">Phone:</span> {b.phone}</div>
                    <div><span className="text-neutral-500">WhatsApp:</span> {b.whatsapp || b.phone}</div>
                    <div><span className="text-neutral-500">Scheduled:</span> <span className="text-white font-bold">{b.date} ({b.timeSlot}) [{b.durationMinutes || 30}m]</span></div>
                  </div>

                  {b.googleMeetLink && (
                    <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex items-center gap-2 text-cyan-300 truncate">
                        <Video className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className="truncate">Meet URL: <strong className="text-white">{b.googleMeetLink}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {b.googleMeetLink.startsWith('http') && (
                          <a
                            href={b.googleMeetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[11px] font-bold border border-cyan-500/30 flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" /> Join Room
                          </a>
                        )}
                        <a
                          href="https://meet.google.com/new"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold border border-emerald-500/30 flex items-center gap-1"
                          title="Generate a brand new live Google Meet room directly from Google"
                        >
                          <Video className="w-3 h-3" /> Instant Google Meet Room
                        </a>
                      </div>
                    </div>
                  )}

                  {(b.customRequirements || b.notes) && (
                    <div className="text-xs text-neutral-300 bg-black/50 p-3.5 rounded-xl border border-white/5 space-y-1">
                      <span className="text-neutral-400 font-mono text-[10px] uppercase font-bold block">Custom Project Requirements & Scope:</span>
                      <p className="whitespace-pre-line leading-relaxed">{b.customRequirements || b.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CONTACT LEADS & DIRECT EMAIL REPLY */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Mail className="w-5 h-5 text-cyan-400" />
                  <span>Direct Contact Inquiries & Reply Engine ({leads.length})</span>
                </h3>
                <p className="text-neutral-400 text-xs font-mono">
                  Messages submitted via the contact form. Click "Reply via Email" to send a direct response to the lead's email address.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {leads.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#090d16] border border-white/10 text-neutral-400 text-sm font-mono">
                  No contact inquiries received yet.
                </div>
              ) : (
                leads.map((lead) => {
                  const cleanPhone = (lead.phone || '').replace(/[^0-9+]/g, '');
                  return (
                    <div key={lead.id} className="p-6 rounded-2xl bg-[#090d16] border border-white/10 space-y-4">
                      {/* Top Header & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-sm">
                            {lead.name ? lead.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-base">{lead.name}</span>
                              {lead.replied ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Replied</span>
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  <span>New Inquiry</span>
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-mono text-neutral-400">
                              Received: {new Date(lead.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Contact Chips */}
                        <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                          <a
                            href={`mailto:${lead.email}`}
                            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 flex items-center gap-1.5"
                          >
                            <Mail className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{lead.email}</span>
                          </a>

                          {lead.phone && (
                            <a
                              href={`tel:${cleanPhone}`}
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-neutral-400" />
                              <span>{lead.phone}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Subject & Message Content */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-purple-300 font-mono flex items-center gap-2">
                          <span>Subject:</span>
                          <span className="text-white font-semibold">{lead.subject || 'No Subject Specified'}</span>
                        </div>
                        <div className="text-neutral-300 text-sm bg-black/50 p-4 rounded-xl border border-white/5 whitespace-pre-line leading-relaxed">
                          {lead.message}
                        </div>
                      </div>

                      {/* Previously Sent Reply Box */}
                      {lead.replied && lead.replyMessage && (
                        <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-mono text-cyan-400 font-bold">
                            <span className="flex items-center gap-1.5">
                              <Send className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Last Sent Email Reply (প্ররিত উত্তর):</span>
                            </span>
                            <span className="text-neutral-400 text-[11px]">
                              {lead.repliedAt ? new Date(lead.repliedAt).toLocaleString() : 'Recently'}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-200 whitespace-pre-line leading-relaxed bg-black/40 p-3 rounded-lg border border-white/5 font-sans">
                            {lead.replyMessage}
                          </p>
                        </div>
                      )}

                      {/* Action Bar */}
                      <div className="pt-2 flex items-center justify-between gap-3 flex-wrap border-t border-white/5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenLeadReplyModal(lead)}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-90 text-white font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2"
                          >
                            <Mail className="w-4 h-4" />
                            <span>{lead.replied ? 'Send Another Reply' : 'Reply via Email (ইমেইলে রিপ্লাই দিন)'}</span>
                          </button>

                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(`Hi ${lead.name}, Ai Bangla engineering team is following up on your inquiry: "${lead.subject || 'Custom Project'}"`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 font-bold text-xs cursor-pointer flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-4 h-4 text-emerald-400" />
                              <span>WhatsApp Chat</span>
                            </a>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteLead(lead.id, lead.name)}
                          className="p-2 rounded-xl bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/30 cursor-pointer text-xs flex items-center gap-1.5"
                          title="Delete Lead Inquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* LEAD REPLY MODAL */}
            {replyingLead && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
                <div className="bg-[#0b0f19] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-5 my-8">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Send Email Reply to {replyingLead.name}</h3>
                        <p className="text-xs text-cyan-400 font-mono">Recipient: {replyingLead.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setReplyingLead(null)}
                      className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Lead Original Message Summary */}
                  <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 space-y-1 text-xs">
                    <div className="text-neutral-400 font-mono flex items-center justify-between">
                      <span>Original Message ({replyingLead.subject || 'No Subject'}):</span>
                      <span>{new Date(replyingLead.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-neutral-300 italic">"{replyingLead.message}"</p>
                  </div>

                  {/* Template Quick Selectors */}
                  <div className="space-y-2">
                    <label className="block text-xs font-mono text-neutral-400">Quick Response Presets (দ্রুত রিপ্লাই টেমপ্লেট):</label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyLeadTemplate('custom')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          leadReplyTemplate === 'custom'
                            ? 'bg-cyan-500/30 text-cyan-300 border-cyan-400'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        Default Custom Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyLeadTemplate('consultation')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          leadReplyTemplate === 'consultation'
                            ? 'bg-purple-500/30 text-purple-300 border-purple-400'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        📅 Consultation Proposal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyLeadTemplate('proposal')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          leadReplyTemplate === 'proposal'
                            ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        📊 Project Scope & Call
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyLeadTemplate('received')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          leadReplyTemplate === 'received'
                            ? 'bg-blue-500/30 text-blue-300 border-blue-400'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        📩 Acknowledge Inquiry
                      </button>
                    </div>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSendLeadReplySubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono text-neutral-300 mb-1">Email Subject line</label>
                      <input
                        type="text"
                        required
                        value={leadReplySubject}
                        onChange={e => setLeadReplySubject(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-300 mb-1">Reply Message Content (রিপ্লাই বার্তা)</label>
                      <textarea
                        rows={7}
                        required
                        value={leadReplyBody}
                        onChange={e => setLeadReplyBody(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
                        placeholder="Write your email response here..."
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <div className="text-[11px] text-neutral-500 font-mono flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Sent via Hostinger SMTP (contact@aibangla.com.bd)</span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setReplyingLead(null)}
                          className="px-3 py-2.5 rounded-xl border border-white/10 text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          onClick={handlePreviewLeadReply}
                          className="px-4 py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 font-bold text-xs border border-purple-500/40 cursor-pointer flex items-center gap-1.5"
                        >
                          <Eye className="w-4 h-4 text-purple-400" />
                          <span>Preview Email First</span>
                        </button>

                        <button
                          type="submit"
                          disabled={isSendingLeadReply}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2 disabled:opacity-50"
                        >
                          {isSendingLeadReply ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Sending Email...</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" />
                              <span>Send Email Reply Now</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CLIENT REVIEWS & FEEDBACK */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">Client Reviews & Testimonials Management</h3>
                <p className="text-neutral-400 text-xs font-mono">
                  Review, approve, hide, or moderate client feedback submitted after meetings or projects.
                </p>
              </div>
              <div className="text-xs font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Total Reviews: {reviews.length} | Approved: {reviews.filter(r => r.approved).length}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div key={rev.id} className={`p-6 rounded-2xl bg-[#090d16] border space-y-4 flex flex-col justify-between ${
                  rev.approved ? 'border-purple-500/30' : 'border-amber-500/30 opacity-80'
                }`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-600'}`}
                          />
                        ))}
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        rev.approved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {rev.approved ? '🟢 Published on Website' : '🟡 Pending Moderation'}
                      </span>
                    </div>

                    <p className="text-sm text-neutral-200 italic font-serif leading-relaxed pt-1">
                      "{rev.comment}"
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{rev.clientName}</div>
                      <div className="text-[11px] text-neutral-400 font-mono">{rev.companyName || 'Verified Client'} {rev.role ? `• ${rev.role}` : ''}</div>
                      <div className="text-[10px] text-neutral-500 font-mono mt-0.5">{rev.date || 'Recent'}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleReviewApproval(rev)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          rev.approved
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                        }`}
                      >
                        {rev.approved ? 'Hide' : 'Approve'}
                      </button>
                      <button
                        onClick={() => handleDeleteReview(rev.id, rev.clientName)}
                        className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/30 cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: OUR PARTNERS MANAGER */}
        {activeTab === 'partners' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-purple-400" />
                  Our Partners & Collaborators Management
                </h3>
                <p className="text-neutral-400 text-xs font-mono">
                  Add, edit, remove, or toggle company logos and names for the auto-scrolling partner showcase section before the footer.
                </p>
              </div>

              <button
                onClick={() => setShowAddPartnerModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:opacity-90 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Partner</span>
              </button>
            </div>

            {/* Partners List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className={`p-5 rounded-2xl bg-[#090d16] border transition-all flex flex-col justify-between space-y-4 ${
                    partner.active ? 'border-purple-500/30' : 'border-neutral-800 opacity-60'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700/60 overflow-hidden flex items-center justify-center shrink-0">
                          {partner.logoUrl ? (
                            <img src={partner.logoUrl} alt={partner.name} className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="w-6 h-6 text-purple-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-white font-bold text-sm">{partner.name}</h4>
                          <span className="text-[11px] text-purple-400 font-mono font-medium block">
                            {partner.industry || 'Enterprise Partner'}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          partner.active ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {partner.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    {partner.websiteUrl && (
                      <div className="text-[11px] font-mono text-cyan-300 truncate bg-black/40 p-2 rounded border border-white/5 flex items-center gap-1.5">
                        <ExternalLink className="w-3 h-3 shrink-0 text-cyan-400" />
                        <span className="truncate">{partner.websiteUrl}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <button
                      onClick={() => handleTogglePartnerActive(partner)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        partner.active
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                      }`}
                    >
                      {partner.active ? 'Deactivate' : 'Activate'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingPartner(partner)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs cursor-pointer"
                        title="Edit Partner"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePartnerClick(partner.id, partner.name)}
                        className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/30 cursor-pointer"
                        title="Remove Partner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD PARTNER MODAL */}
            {showAddPartnerModal && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-[#0b0f19] border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-purple-400 font-bold">
                      <Handshake className="w-5 h-5" />
                      <h3 className="text-lg font-bold text-white">Add New Partner / Client Logo</h3>
                    </div>
                    <button
                      onClick={() => setShowAddPartnerModal(false)}
                      className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreatePartnerSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Company / Partner Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Grameenphone Enterprise"
                        value={newPartnerForm.name}
                        onChange={e => setNewPartnerForm({ ...newPartnerForm, name: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Industry / Sector</label>
                      <input
                        type="text"
                        placeholder="e.g. Telecommunications & Fintech"
                        value={newPartnerForm.industry}
                        onChange={e => setNewPartnerForm({ ...newPartnerForm, industry: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Logo Image URL</label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={newPartnerForm.logoUrl}
                        onChange={e => setNewPartnerForm({ ...newPartnerForm, logoUrl: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Website URL (Optional)</label>
                      <input
                        type="text"
                        placeholder="https://partnerwebsite.com"
                        value={newPartnerForm.websiteUrl}
                        onChange={e => setNewPartnerForm({ ...newPartnerForm, websiteUrl: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setShowAddPartnerModal(false)}
                        className="px-4 py-2 rounded-xl border border-white/10 text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Partner</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* EDIT PARTNER MODAL */}
            {editingPartner && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-[#0b0f19] border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Edit Partner Information</h3>
                    <button
                      onClick={() => setEditingPartner(null)}
                      className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Company / Partner Name</label>
                      <input
                        type="text"
                        value={editingPartner.name}
                        onChange={e => setEditingPartner({ ...editingPartner, name: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Industry / Sector</label>
                      <input
                        type="text"
                        value={editingPartner.industry || ''}
                        onChange={e => setEditingPartner({ ...editingPartner, industry: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Logo URL</label>
                      <input
                        type="text"
                        value={editingPartner.logoUrl || ''}
                        onChange={e => setEditingPartner({ ...editingPartner, logoUrl: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">Website URL</label>
                      <input
                        type="text"
                        value={editingPartner.websiteUrl || ''}
                        onChange={e => setEditingPartner({ ...editingPartner, websiteUrl: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                      <button
                        onClick={() => setEditingPartner(null)}
                        className="px-4 py-2 rounded-xl border border-white/10 text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUpdatePartnerSubmit}
                        className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Partner</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: EMAIL CENTER & MARKETING */}
        {activeTab === 'email_center' && (
          <div className="space-y-8">
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#090d16] border border-purple-500/30">
              <div>
                <h3 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Mail className="w-6 h-6 text-cyan-400" />
                  Email Center, Custom Signature & Marketing Manager
                </h3>
                <p className="text-neutral-400 text-xs font-mono mt-1">
                  Configure corporate email signatures, logos, footers, preview live email templates, and launch bulk marketing campaigns.
                </p>
              </div>

              <button
                onClick={handleSaveEmailBranding}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:opacity-90 cursor-pointer self-start sm:self-auto shrink-0"
              >
                <Save className="w-4 h-4" />
                <span>Save Email Branding</span>
              </button>
            </div>

            {/* SECTION 1: CORPORATE EMAIL BRANDING & SIGNATURE CUSTOMIZER */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-3xl bg-[#090d16] border border-white/10 space-y-4 shadow-xl">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">1. Corporate Email Signature & Logo Branding</h4>
                    <p className="text-xs text-neutral-400 font-mono">Customized footer elements attached to every outgoing client email</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Company / Brand Name</label>
                    <input
                      type="text"
                      value={emailBranding.brandName || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, brandName: e.target.value })}
                      placeholder="Ai Bangla"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Brand Tagline / Subtitle</label>
                    <input
                      type="text"
                      value={emailBranding.tagline || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, tagline: e.target.value })}
                      placeholder="Enterprise AI Solutions & Web Automation Platform"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Brand Logo Image URL</label>
                    <input
                      type="text"
                      value={emailBranding.logoUrl || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, logoUrl: e.target.value })}
                      placeholder="https://aibangla.com.bd/logo.png (or custom URL)"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-cyan-300 focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Sender Display Name</label>
                    <input
                      type="text"
                      value={emailBranding.senderName || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, senderName: e.target.value })}
                      placeholder="Ai Bangla Engineering Team"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Official Website URL</label>
                    <input
                      type="text"
                      value={emailBranding.websiteUrl || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, websiteUrl: e.target.value })}
                      placeholder="https://aibangla.com.bd"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">Official Contact Email</label>
                    <input
                      type="email"
                      value={emailBranding.senderEmail || ''}
                      onChange={e => setEmailBranding({ ...emailBranding, senderEmail: e.target.value })}
                      placeholder="contact@aibangla.com.bd"
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-cyan-300 focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-300 mb-1">Physical Office Address</label>
                  <input
                    type="text"
                    value={emailBranding.address || ''}
                    onChange={e => setEmailBranding({ ...emailBranding, address: e.target.value })}
                    placeholder="Gulshan Avenue, Dhaka 1212, Bangladesh"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-300 mb-1">Clean Copyright & Footer Text</label>
                  <input
                    type="text"
                    value={emailBranding.footerText || ''}
                    onChange={e => setEmailBranding({ ...emailBranding, footerText: e.target.value })}
                    placeholder="© 2026 Ai Bangla. All rights reserved."
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-emerald-300 focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <span className="text-[10px] text-neutral-500 font-mono block mt-1">
                    * Replaces hostinger default lines with clean "© 2026 Ai Bangla. All rights reserved." branding.
                  </span>
                </div>

                <button
                  onClick={handleSaveEmailBranding}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Email Branding & Signature Settings</span>
                </button>
              </div>

              {/* Live Footer & Signature Preview Card */}
              <div className="lg:col-span-5 p-6 rounded-3xl bg-[#090d16] border border-cyan-500/30 space-y-4 shadow-xl flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold">
                      <Eye className="w-4 h-4" />
                      <span>Live Outgoing Signature & Footer Preview</span>
                    </div>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded font-mono border border-cyan-500/30 font-bold">
                      HTML Live Render
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#0d111a] border border-white/10 text-neutral-200 text-xs space-y-4 font-sans">
                    <div className="text-neutral-400 italic text-[11px] pb-2 border-b border-white/5">
                      [Email Content Body appears here above signature...]
                    </div>

                    {/* Rendered Signature Box */}
                    <div className="pt-2 border-t-2 border-cyan-500/40 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#020617] border border-cyan-400 flex items-center justify-center text-pink-400 font-black text-xs shrink-0 shadow-[0_0_10px_rgba(56,189,248,0.2)]">
                          এআই
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm flex items-center gap-2">
                            <span>{emailBranding.senderName || 'Ai Bangla Engineering Team'}</span>
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-[9px] text-cyan-300 font-mono font-bold">
                              এআই Bangla Official
                            </span>
                          </div>
                          <div className="text-[11px] text-purple-300 font-mono">{emailBranding.brandName || 'Ai Bangla'} • {emailBranding.tagline || 'Enterprise AI Solutions'}</div>
                        </div>
                      </div>

                      <div className="text-[11px] text-neutral-400 font-mono space-y-0.5 pt-1">
                        <div>🌐 Website: <a href={emailBranding.websiteUrl || 'https://aibangla.com.bd'} className="text-cyan-400 underline font-semibold">{emailBranding.websiteUrl || 'https://aibangla.com.bd'}</a></div>
                        <div>✉️ Direct Email: <span className="text-cyan-300">{emailBranding.senderEmail || 'contact@aibangla.com.bd'}</span></div>
                        <div>📍 HQ: <span>{emailBranding.address || 'Gulshan Avenue, Dhaka 1212, Bangladesh'}</span> &nbsp;|&nbsp; 🛡️ Powered by Ai Bangla Engine</div>
                      </div>

                      {emailBranding.customSignature && (
                        <div className="pt-2 border-t border-dashed border-white/10 text-neutral-300 text-xs italic">
                          {emailBranding.customSignature}
                        </div>
                      )}

                      <div className="pt-3 border-t border-white/10 text-center text-[10px] text-neutral-500 font-mono">
                        {emailBranding.footerText || '© 2026 Ai Bangla. All rights reserved.'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-[11px] text-purple-300 font-mono">
                  💡 This exact logo, signature, and copyright footer will automatically attach to all outgoing email confirmations, lead replies, and bulk marketing campaigns.
                </div>
              </div>
            </div>

            {/* SECTION 2: BULK EMAIL MARKETING CAMPAIGN LAUNCHER */}
            <div className="p-6 rounded-3xl bg-[#090d16] border border-cyan-500/30 space-y-5 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white">2. Bulk Marketing Email Campaign Launcher (বাল্ক ইমেইল প্রচার)</h4>
                    <p className="text-xs text-neutral-400 font-mono">Dispatch branded promotional emails to contact leads, meeting clients, or custom email lists</p>
                  </div>
                </div>

                {bulkProgress && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono text-xs flex items-center gap-2 animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Dispatched {bulkProgress.current} / {bulkProgress.total} Emails...</span>
                  </div>
                )}
              </div>

              {/* Target Audience Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-neutral-300">Target Audience (প্রাপক নির্বাচন করুন):</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setMarketingAudience('leads')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      marketingAudience === 'leads'
                        ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                        : 'bg-black/40 border-white/10 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>All Contact Leads ({leads.length})</span>
                    </div>
                    <div className="text-[10px] text-neutral-400 font-mono mt-1">Inquiries submitted via website contact form</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMarketingAudience('bookings')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      marketingAudience === 'bookings'
                        ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                        : 'bg-black/40 border-white/10 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-400" />
                      <span>All Meeting Booking Clients ({bookings.length})</span>
                    </div>
                    <div className="text-[10px] text-neutral-400 font-mono mt-1">Clients who scheduled B2B consultation calls</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMarketingAudience('custom')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      marketingAudience === 'custom'
                        ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                        : 'bg-black/40 border-white/10 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-400" />
                      <span>Custom Recipient List</span>
                    </div>
                    <div className="text-[10px] text-neutral-400 font-mono mt-1">Paste custom email list manually below</div>
                  </button>
                </div>
              </div>

              {marketingAudience === 'custom' && (
                <div>
                  <label className="block text-xs font-mono text-neutral-300 mb-1">Paste Recipient Email List (comma or line separated):</label>
                  <textarea
                    rows={3}
                    value={marketingCustomList}
                    onChange={e => setMarketingCustomList(e.target.value)}
                    placeholder="client1@example.com, partner2@domain.com, investor3@tech.bd"
                    className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              {/* Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-neutral-300">Campaign Templates & Presets (টেমপ্লেট):</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyMarketingPreset('ai_launch')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      marketingPreset === 'ai_launch'
                        ? 'bg-cyan-500/30 text-cyan-300 border-cyan-400'
                        : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                    }`}
                  >
                    🚀 Enterprise AI Launch
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyMarketingPreset('strategy_offer')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      marketingPreset === 'strategy_offer'
                        ? 'bg-purple-500/30 text-purple-300 border-purple-400'
                        : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                    }`}
                  >
                    💡 Strategy Session Offer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyMarketingPreset('newsletter')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      marketingPreset === 'newsletter'
                        ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400'
                        : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                    }`}
                  >
                    📈 Platform Updates Digest
                  </button>
                </div>
              </div>

              {/* Subject & Body */}
              <div className="space-y-4 bg-black/40 p-4 rounded-2xl border border-white/10">
                <div>
                  <label className="block text-xs font-mono text-neutral-300 mb-1">Campaign Subject Line</label>
                  <input
                    type="text"
                    required
                    value={marketingSubject}
                    onChange={e => setMarketingSubject(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-300 mb-1">Campaign Message Content</label>
                  <textarea
                    rows={8}
                    required
                    value={marketingBody}
                    onChange={e => setMarketingBody(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
                  />
                </div>
              </div>

              {/* Campaign Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <div className="text-xs text-neutral-400 font-mono flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Sender Account: <strong className="text-cyan-300">contact@aibangla.com.bd</strong></span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handlePreviewMarketingEmail}
                    className="px-5 py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 font-bold text-xs border border-purple-500/40 cursor-pointer flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4 text-purple-400" />
                    <span>👁️ Live Preview Campaign Email</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLaunchBulkCampaignWithParams(marketingSubject, marketingBody)}
                    disabled={isSendingBulkEmail}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-bold text-xs shadow-lg cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSendingBulkEmail ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending Campaign...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>🚀 Launch Bulk Campaign Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: HOMEPAGE CONTENT SETTINGS */}
        {activeTab === 'content' && content && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h3 className="text-xl font-bold text-white">System Integration & Content Settings</h3>
              <p className="text-neutral-400 text-xs font-mono">
                Manage Google Workspace OAuth, Hostinger SMTP Mail Transporter, headlines, and portal copy.
              </p>
            </div>

            {/* 1. GOOGLE WORKSPACE ONE-TIME CONNECTION CARD */}
            <div className={`p-6 rounded-2xl bg-[#090d16] border ${googleState.connected ? 'border-cyan-500/30' : 'border-rose-500/30'} space-y-4 shadow-xl`}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${googleState.connected ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">Google Workspace & Tasks OAuth2 Connection</h4>
                      {googleState.connected ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono border border-emerald-500/30 font-bold">
                          🟢 VERIFIED OAUTH CONNECTED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-mono border border-rose-500/30 font-bold">
                          🔴 OAUTH REQUIRED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 font-mono mt-0.5">
                      Account: {googleState.connected ? <strong className="text-cyan-300">{googleState.email}</strong> : <span className="text-neutral-500">No Google account connected</span>}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleOneTimeGoogleConnect}
                    disabled={isConnectingGoogle}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-all hover:scale-105"
                    title="Opens Google Sign-In Account Selector Popup"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{isConnectingGoogle ? 'Authenticating with Google...' : googleState.connected ? 'Re-Authenticate Google OAuth2' : 'Sign in with Google OAuth2'}</span>
                  </button>

                  {googleState.connected && (
                    <button
                      onClick={handleGoogleDisconnect}
                      className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs cursor-pointer transition-all"
                    >
                      Disconnect
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono text-neutral-300">
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                  <span>Google Calendar API:</span>
                  <span className={googleState.connected ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {googleState.connected ? "Active & Scopes Authorized" : "OAuth Token Required"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                  <span>Google Tasks API:</span>
                  <span className={googleState.connected ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {googleState.connected ? "Active & Scopes Authorized" : "OAuth Token Required"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between col-span-1 sm:col-span-2">
                  <span>Firestore Token Store:</span>
                  <span className={googleState.connected ? "text-cyan-300 font-bold" : "text-neutral-500 font-bold"}>
                    {googleState.connected ? "Tokens stored in Firestore (/users/{uid}/integrations/google_workspace)" : "No tokens stored"}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. HOSTINGER SMTP MAIL TRANSMITTER PANEL */}
            <div className="p-6 rounded-2xl bg-[#090d16] border border-blue-500/30 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-3 gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">Hostinger SMTP Email Transporter Settings</h4>
                      {smtpForm.pass ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono border border-emerald-500/30 font-bold">
                          🟢 Credentials Saved in Database
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-mono border border-amber-500/30 font-bold">
                          ⚠️ Password Required
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 font-mono mt-0.5">
                      Direct SMTP Mail Dispatcher for <strong>contact@aibangla.com.bd</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTestSmtp}
                  disabled={isTestingSmtp}
                  className="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isTestingSmtp ? 'Testing Connection...' : '🧪 Test Hostinger Connection'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">SMTP Server Host</label>
                  <input
                    type="text"
                    value={smtpForm.host}
                    onChange={e => setSmtpForm({ ...smtpForm, host: e.target.value })}
                    placeholder="smtp.hostinger.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">SMTP Server Port</label>
                  <input
                    type="number"
                    value={smtpForm.port}
                    onChange={e => setSmtpForm({ ...smtpForm, port: parseInt(e.target.value, 10) || 465 })}
                    placeholder="465"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Hostinger Email (User)</label>
                  <input
                    type="email"
                    value={smtpForm.user}
                    onChange={e => setSmtpForm({ ...smtpForm, user: e.target.value })}
                    placeholder="contact@aibangla.com.bd"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Sender Display Name</label>
                  <input
                    type="text"
                    value={smtpForm.fromName}
                    onChange={e => setSmtpForm({ ...smtpForm, fromName: e.target.value })}
                    placeholder="Ai Bangla Engineering Team"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2 p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold font-mono text-cyan-300">
                      🧪 Test Recipient Email Address
                    </label>
                    <span className="text-[10px] text-cyan-400 font-mono">Send test emails to any inbox</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      value={testRecipientEmail}
                      onChange={e => setTestRecipientEmail(e.target.value)}
                      placeholder="e.g. stratproamz@gmail.com or your email"
                      className="flex-1 bg-black/60 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={handleTestSmtp}
                      disabled={isTestingSmtp}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isTestingSmtp ? 'Sending Test Email...' : 'Send Test Email'}</span>
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Hostinger Email Password (SMTP Password)</label>
                  <input
                    type="password"
                    value={smtpForm.pass}
                    onChange={e => setSmtpForm({ ...smtpForm, pass: e.target.value })}
                    placeholder="Enter Hostinger Email Password for contact@aibangla.com.bd..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <span className="text-[10px] text-neutral-400 font-mono block mt-1">
                    * Enter your Hostinger webmail password for <strong>contact@aibangla.com.bd</strong>. This password is saved persistently in local storage database and will remain saved across page reloads.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-neutral-400 font-mono">
                  {smtpForm.pass ? '🟢 Credentials stored in /data/system_store.json' : '🔴 Please enter password & click save'}
                </span>

                <button
                  onClick={handleSaveSmtp}
                  disabled={isSavingSmtp}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSmtp ? 'Saving Settings...' : 'Save Hostinger SMTP Settings'}</span>
                </button>
              </div>
            </div>

            {/* 3. SYSTEM DATABASE STORAGE CARD */}
            <div className="p-6 rounded-2xl bg-[#090d16] border border-purple-500/30 space-y-3 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">System Persistent Database Engine</h4>
                  <p className="text-xs text-neutral-400 font-mono">
                    Storage: <span className="text-purple-300 font-bold">Local JSON Storage (/data/system_store.json)</span>
                  </p>
                </div>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5 font-mono">
                ✅ All system state including Bookings, Leads, Hostinger SMTP Credentials, Google Workspace Connection, and Website Content are persistently written to disk. Your settings and passwords remain 100% saved across page reloads and server restarts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#090d16] border border-cyan-500/30 space-y-6 shadow-xl">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
                  <span>🎨</span>
                  <span>Website Branding, Title, Logo & Favicon Settings</span>
                </h4>
                <p className="text-xs text-neutral-400 font-mono">
                  Manage browser tab title, slogan, meta tags, header logo, and website favicon icon.
                </p>
              </div>

              {/* 1. Website Title, Slogan & Meta Tags */}
              <div className="space-y-4 p-4 rounded-xl bg-black/40 border border-white/10">
                <h5 className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  🌐 Website Title & Meta Settings
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">
                      Website Main Title (ওয়েবসাইটের প্রধান শিরোনাম)
                    </label>
                    <input
                      type="text"
                      value={content.siteTitle || ''}
                      onChange={e => setContent({ ...content, siteTitle: e.target.value })}
                      placeholder="e.g. Ai Bangla - Sovereign AI Infrastructure & Enterprise Ecosystem"
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <span className="text-[10px] text-neutral-500 font-mono mt-1 block">
                      Displays in browser tab title across pages
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">
                      App Slogan / Tagline (অ্যাপসের স্লোগান / ট্যাগলাইন)
                    </label>
                    <input
                      type="text"
                      value={content.siteSlogan || ''}
                      onChange={e => setContent({ ...content, siteSlogan: e.target.value })}
                      placeholder="e.g. Pioneering Artificial Intelligence for Bangladesh & Beyond"
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <span className="text-[10px] text-neutral-500 font-mono mt-1 block">
                      Used for SEO meta slogan and secondary branding
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">
                      Meta Tags / Keywords (সার্চ ট্যাগ / কিওয়ার্ডস)
                    </label>
                    <input
                      type="text"
                      value={content.metaKeywords || ''}
                      onChange={e => setContent({ ...content, metaKeywords: e.target.value })}
                      placeholder="Ai Bangla, Voice AI, Bangla LLM, POS Automation, Bangladesh AI"
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-300 mb-1">
                      Meta Description (সাইট বর্ণনা)
                    </label>
                    <textarea
                      rows={2}
                      value={content.metaDescription || ''}
                      onChange={e => setContent({ ...content, metaDescription: e.target.value })}
                      placeholder="Bangladesh’s premier artificial intelligence solution provider..."
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Logo & Favicon Upload / URL Manager */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Header Logo Box */}
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <span>🖼️</span> App / Header Logo
                    </h5>
                    {content.siteLogoUrl && (
                      <button
                        type="button"
                        onClick={() => setContent({ ...content, siteLogoUrl: '' })}
                        className="text-[10px] text-rose-400 hover:text-rose-300 font-mono underline cursor-pointer"
                      >
                        Reset to Default CPU Icon
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-[#080b12] border border-cyan-500/40 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      {content.siteLogoUrl ? (
                        <img src={content.siteLogoUrl} alt="Logo Preview" className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-neutral-500 text-center font-mono">No Custom Logo</span>
                      )}
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <label className="block text-[11px] font-mono text-neutral-300">
                        Upload Logo File (পিসি থেকে ফাইল সিলেক্ট করুন)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 2 * 1024 * 1024) {
                            triggerNotify('⚠️ Logo file is too large. Max 2MB allowed.');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const res = ev.target?.result as string;
                            setContent({ ...content, siteLogoUrl: res });
                            triggerNotify('🖼️ Logo image uploaded and updated!');
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="block w-full text-[11px] text-neutral-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-mono file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                      Or Paste Direct Logo Image URL:
                    </label>
                    <input
                      type="text"
                      value={content.siteLogoUrl || ''}
                      onChange={e => setContent({ ...content, siteLogoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Favicon Icon Box */}
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <span>🔖</span> Favicon Icon (ফেভ আইকন)
                    </h5>
                    {content.siteFaviconUrl && (
                      <button
                        type="button"
                        onClick={() => setContent({ ...content, siteFaviconUrl: '' })}
                        className="text-[10px] text-rose-400 hover:text-rose-300 font-mono underline cursor-pointer"
                      >
                        Reset Favicon
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-[#080b12] border border-cyan-500/40 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      {content.siteFaviconUrl ? (
                        <img src={content.siteFaviconUrl} alt="Favicon Preview" className="w-8 h-8 object-contain" />
                      ) : (
                        <span className="text-[10px] text-neutral-500 text-center font-mono">No Favicon</span>
                      )}
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <label className="block text-[11px] font-mono text-neutral-300">
                        Upload Favicon Icon (পিসি থেকে আইকন ফাইল সিলেক্ট করুন)
                      </label>
                      <input
                        type="file"
                        accept="image/*,.ico,.png,.svg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 1 * 1024 * 1024) {
                            triggerNotify('⚠️ Favicon file is too large. Max 1MB allowed.');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const res = ev.target?.result as string;
                            setContent({ ...content, siteFaviconUrl: res });
                            triggerNotify('🔖 Favicon icon uploaded and updated!');
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="block w-full text-[11px] text-neutral-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-mono file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                      Or Paste Direct Favicon URL:
                    </label>
                    <input
                      type="text"
                      value={content.siteFaviconUrl || ''}
                      onChange={e => setContent({ ...content, siteFaviconUrl: e.target.value })}
                      placeholder="https://example.com/favicon.ico"
                      className="w-full bg-[#05070e] border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs text-neutral-400 font-mono">
                  * All changes are saved persistently in database
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!content) return;
                    await updateHomepageContent(content);
                    triggerNotify('✅ ব্র্যান্ডিং, সাইট টাইটেল, লোগো ও ফেভ আইকন সফলভাবে সেভ করা হয়েছে!');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-black font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Branding & Site Settings</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#090d16] border border-white/10 space-y-4">
              <div>
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Global Header & Navbar Branding</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Brand Name</label>
                    <input
                      type="text"
                      value={content.brandName || ''}
                      onChange={e => setContent({ ...content, brandName: e.target.value })}
                      placeholder="Ai Bangla"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Brand Badge</label>
                    <input
                      type="text"
                      value={content.brandBadge || ''}
                      onChange={e => setContent({ ...content, brandBadge: e.target.value })}
                      placeholder="BD HUB"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Domain Subtitle</label>
                    <input
                      type="text"
                      value={content.brandSubtitle || ''}
                      onChange={e => setContent({ ...content, brandSubtitle: e.target.value })}
                      placeholder="aibangla.com.bd"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Header Button Label</label>
                    <input
                      type="text"
                      value={content.headerCtaText || ''}
                      onChange={e => setContent({ ...content, headerCtaText: e.target.value })}
                      placeholder="Book AI Consultation"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <label className="block text-xs font-mono text-neutral-400 mb-1">Badge Text</label>
                <input
                  type="text"
                  value={content.badgeText}
                  onChange={e => setContent({ ...content, badgeText: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">Hero Main Title</label>
                <input
                  type="text"
                  value={content.heroTitle || ''}
                  onChange={e => setContent({ ...content, heroTitle: e.target.value })}
                  placeholder="e.g. Pioneering Artificial Intelligence for Bangladesh & Beyond"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">Hero Sub-title</label>
                <textarea
                  rows={2}
                  value={content.heroSubtitle || ''}
                  onChange={e => setContent({ ...content, heroSubtitle: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Primary Button Label</label>
                  <input
                    type="text"
                    value={content.heroPrimaryBtnText || ''}
                    onChange={e => setContent({ ...content, heroPrimaryBtnText: e.target.value })}
                    placeholder="Explore AI Projects"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Secondary Button Label</label>
                  <input
                    type="text"
                    value={content.heroSecondaryBtnText || ''}
                    onChange={e => setContent({ ...content, heroSecondaryBtnText: e.target.value })}
                    placeholder="Book a Live Demo"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Sub-domain Section Headers (Homepage & Services Page)</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Sub-domain Section Badge</label>
                    <input
                      type="text"
                      value={content.subdomainSectionBadge || ''}
                      onChange={e => setContent({ ...content, subdomainSectionBadge: e.target.value })}
                      placeholder="CENTRAL ECOSYSTEM HUB"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Sub-domain Section Title</label>
                    <input
                      type="text"
                      value={content.subdomainSectionTitle || ''}
                      onChange={e => setContent({ ...content, subdomainSectionTitle: e.target.value })}
                      placeholder="Sub-domain Platforms & Specialized AI Portals"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Sub-domain Section Subtitle</label>
                    <textarea
                      rows={2}
                      value={content.subdomainSectionSubtitle || ''}
                      onChange={e => setContent({ ...content, subdomainSectionSubtitle: e.target.value })}
                      placeholder="Access our enterprise-grade AI applications directly through dedicated sub-domains..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="pt-2 border-t border-white/5 space-y-3">
                    <label className="block text-xs font-mono text-cyan-300 font-bold">Services Page Header (Dedicated Services View)</label>
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Services Badge</label>
                      <input
                        type="text"
                        value={content.servicesBadge || ''}
                        onChange={e => setContent({ ...content, servicesBadge: e.target.value })}
                        placeholder="CORE SERVICES & SUB-DOMAIN ECOSYSTEM"
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Services Title</label>
                      <input
                        type="text"
                        value={content.servicesTitle || ''}
                        onChange={e => setContent({ ...content, servicesTitle: e.target.value })}
                        placeholder="Specialized AI Solutions for Bangladesh Enterprises"
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Services Subtitle</label>
                      <textarea
                        rows={2}
                        value={content.servicesSubtitle || ''}
                        onChange={e => setContent({ ...content, servicesSubtitle: e.target.value })}
                        placeholder="Ai Bangla powers specialized autonomous services accessible via dedicated sub-domains..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Company Vision & Ecosystem Section</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Vision Section Badge</label>
                    <input
                      type="text"
                      value={content.visionBadgeText || ''}
                      onChange={e => setContent({ ...content, visionBadgeText: e.target.value })}
                      placeholder="Sovereign AI Infrastructure"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Company Vision Title</label>
                    <input
                      type="text"
                      value={content.visionTitle || ''}
                      onChange={e => setContent({ ...content, visionTitle: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Company Vision Description</label>
                    <textarea
                      rows={3}
                      value={content.visionDescription || ''}
                      onChange={e => setContent({ ...content, visionDescription: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                      <span className="text-xs font-mono text-cyan-400">Highlight Box 1</span>
                      <input
                        type="text"
                        value={content.visionStat1Number || ''}
                        onChange={e => setContent({ ...content, visionStat1Number: e.target.value })}
                        placeholder="100% Native"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={content.visionStat1Label || ''}
                        onChange={e => setContent({ ...content, visionStat1Label: e.target.value })}
                        placeholder="Bangla Dataset Training"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                      />
                    </div>

                    <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                      <span className="text-xs font-mono text-blue-400">Highlight Box 2</span>
                      <input
                        type="text"
                        value={content.visionStat2Number || ''}
                        onChange={e => setContent({ ...content, visionStat2Number: e.target.value })}
                        placeholder="<200ms"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={content.visionStat2Label || ''}
                        onChange={e => setContent({ ...content, visionStat2Label: e.target.value })}
                        placeholder="Voice Latency Target"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h5 className="text-xs font-mono text-cyan-300 uppercase">Ecosystem Pillars</h5>
                    
                    <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                      <span className="text-xs font-mono text-cyan-400">Pillar 1</span>
                      <input
                        type="text"
                        value={content.visionPillar1Title || ''}
                        onChange={e => setContent({ ...content, visionPillar1Title: e.target.value })}
                        placeholder="Proprietary Bangla LLM Training"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={content.visionPillar1Desc || ''}
                        onChange={e => setContent({ ...content, visionPillar1Desc: e.target.value })}
                        placeholder="Pillar 1 description..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300 resize-none"
                      />
                    </div>

                    <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                      <span className="text-xs font-mono text-blue-400">Pillar 2</span>
                      <input
                        type="text"
                        value={content.visionPillar2Title || ''}
                        onChange={e => setContent({ ...content, visionPillar2Title: e.target.value })}
                        placeholder="Voice AI & Auto Call Environment"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={content.visionPillar2Desc || ''}
                        onChange={e => setContent({ ...content, visionPillar2Desc: e.target.value })}
                        placeholder="Pillar 2 description..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300 resize-none"
                      />
                    </div>

                    <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                      <span className="text-xs font-mono text-purple-400">Pillar 3</span>
                      <input
                        type="text"
                        value={content.visionPillar3Title || ''}
                        onChange={e => setContent({ ...content, visionPillar3Title: e.target.value })}
                        placeholder="Smart AI POS & Retail Systems"
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={content.visionPillar3Desc || ''}
                        onChange={e => setContent({ ...content, visionPillar3Desc: e.target.value })}
                        placeholder="Pillar 3 description..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Portfolio & Projects Section Headers</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Projects Section Badge</label>
                    <input
                      type="text"
                      value={content.projectsSectionBadge || ''}
                      onChange={e => setContent({ ...content, projectsSectionBadge: e.target.value })}
                      placeholder="AI PROJECTS SHOWCASE"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Projects Section Title</label>
                    <input
                      type="text"
                      value={content.projectsSectionTitle || ''}
                      onChange={e => setContent({ ...content, projectsSectionTitle: e.target.value })}
                      placeholder="Deploys & Enterprise Projects"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Interactive Live AI Demo Section</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Demo Section Badge</label>
                    <input
                      type="text"
                      value={content.liveAiBadge || ''}
                      onChange={e => setContent({ ...content, liveAiBadge: e.target.value })}
                      placeholder="INTERACTIVE LIVE DEMO"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Demo Section Title</label>
                    <input
                      type="text"
                      value={content.liveAiTitle || ''}
                      onChange={e => setContent({ ...content, liveAiTitle: e.target.value })}
                      placeholder="Experience Ai Bangla Core Live"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Demo Section Subtitle</label>
                    <textarea
                      rows={2}
                      value={content.liveAiSubtitle || ''}
                      onChange={e => setContent({ ...content, liveAiSubtitle: e.target.value })}
                      placeholder="Test our conversational AI engine directly on this widget..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Calendar & Strategy Meeting Schedule Section</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Schedule Badge</label>
                    <input
                      type="text"
                      value={content.scheduleBadge || ''}
                      onChange={e => setContent({ ...content, scheduleBadge: e.target.value })}
                      placeholder="DIRECT CALENDAR CONSULTATION"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Schedule Title</label>
                    <input
                      type="text"
                      value={content.scheduleTitle || ''}
                      onChange={e => setContent({ ...content, scheduleTitle: e.target.value })}
                      placeholder="Schedule an AI Strategy Meeting"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Schedule Subtitle</label>
                    <textarea
                      rows={2}
                      value={content.scheduleSubtitle || ''}
                      onChange={e => setContent({ ...content, scheduleSubtitle: e.target.value })}
                      placeholder="Book a live 1-on-1 consultation session with our senior AI engineers..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Impact Stats & Performance Metrics</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                    <label className="block text-xs font-mono text-cyan-400">Stat 1 (Uptime)</label>
                    <input
                      type="text"
                      value={content.stats?.uptime || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, uptime: e.target.value } })}
                      placeholder="99.9%"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={content.stats?.uptimeLabel || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, uptimeLabel: e.target.value } })}
                      placeholder="Uptime & Reliability"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                    />
                  </div>

                  <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                    <label className="block text-xs font-mono text-blue-400">Stat 2 (Voice AI)</label>
                    <input
                      type="text"
                      value={content.stats?.voiceModels || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, voiceModels: e.target.value } })}
                      placeholder="5+ Native Models"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={content.stats?.voiceModelsLabel || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, voiceModelsLabel: e.target.value } })}
                      placeholder="In-House Speech Synthesizers"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                    />
                  </div>

                  <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                    <label className="block text-xs font-mono text-purple-400">Stat 3 (Projects)</label>
                    <input
                      type="text"
                      value={content.stats?.projectsCompleted || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, projectsCompleted: e.target.value } })}
                      placeholder="100+ Enterprise Deployments"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={content.stats?.projectsCompletedLabel || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, projectsCompletedLabel: e.target.value } })}
                      placeholder="Successful Enterprise Deploys"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                    />
                  </div>

                  <div className="p-3 bg-black/30 border border-white/10 rounded-xl space-y-2">
                    <label className="block text-xs font-mono text-emerald-400">Stat 4 (API Traffic)</label>
                    <input
                      type="text"
                      value={content.stats?.apiRequests || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, apiRequests: e.target.value } })}
                      placeholder="10M+ Monthly API Invocations"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={content.stats?.apiRequestsLabel || ''}
                      onChange={e => setContent({ ...content, stats: { ...content.stats, apiRequestsLabel: e.target.value } })}
                      placeholder="Monthly API Invocations"
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-neutral-300"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">Global Footer Company Info & Links</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Company Description</label>
                    <textarea
                      rows={2}
                      value={content.footerDescription || ''}
                      onChange={e => setContent({ ...content, footerDescription: e.target.value })}
                      placeholder="Bangladesh’s premier artificial intelligence solution provider..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">HQ Address</label>
                      <input
                        type="text"
                        value={content.footerAddress || ''}
                        onChange={e => setContent({ ...content, footerAddress: e.target.value })}
                        placeholder="Gulshan Avenue, Dhaka-1212..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Contact Email</label>
                      <input
                        type="text"
                        value={content.footerEmail || ''}
                        onChange={e => setContent({ ...content, footerEmail: e.target.value })}
                        placeholder="contact@aibangla.com.bd"
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-neutral-400 mb-1">Contact Phone</label>
                      <input
                        type="text"
                        value={content.footerPhone || ''}
                        onChange={e => setContent({ ...content, footerPhone: e.target.value })}
                        placeholder="+880 1700-AIBANGLA"
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Copyright Notice</label>
                    <input
                      type="text"
                      value={content.footerCopyright || ''}
                      onChange={e => setContent({ ...content, footerCopyright: e.target.value })}
                      placeholder="© 2026 Ai Bangla. All Rights Reserved."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 mt-4 space-y-4">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider">Booking Scheduler & Calendar Control</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/40 p-4 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between p-3 bg-white/[0.02] rounded-xl border border-white/5">
                    <div>
                      <span className="text-xs font-bold text-white block">Allow Physical Meetings</span>
                      <span className="text-[10px] text-neutral-400">If checked, clients can choose Gulshan HQ in-person meetings alongside Google Meet.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(content.allowPhysicalMeeting)}
                      onChange={e => setContent({ ...content, allowPhysicalMeeting: e.target.checked })}
                      className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Google Calendar Associated Admin Email</label>
                    <input
                      type="text"
                      value={content.googleCalendarEmail || ''}
                      onChange={e => setContent({ ...content, googleCalendarEmail: e.target.value })}
                      placeholder="contact@aibangla.com.bd"
                      className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-300 font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider">Privacy Policy Page Control</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Privacy Page Title</label>
                    <input
                      type="text"
                      value={content.privacyTitle || ''}
                      onChange={e => setContent({ ...content, privacyTitle: e.target.value })}
                      placeholder="Privacy Policy & Data Security"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Last Updated Tag</label>
                    <input
                      type="text"
                      value={content.privacyLastUpdated || ''}
                      onChange={e => setContent({ ...content, privacyLastUpdated: e.target.value })}
                      placeholder="Last Updated: August 2026 • Ai Bangla"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Privacy Policy Document Content (Supports ### Headings)</label>
                  <textarea
                    rows={8}
                    value={content.privacyContent || ''}
                    onChange={e => setContent({ ...content, privacyContent: e.target.value })}
                    placeholder="Enter full privacy policy text with headings (### Section Title)..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none leading-relaxed"
                  />
                </div>

                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider pt-2 border-t border-white/5">Terms & Return/Refund Policy Page Control</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Terms Page Title</label>
                    <input
                      type="text"
                      value={content.termsTitle || ''}
                      onChange={e => setContent({ ...content, termsTitle: e.target.value })}
                      placeholder="Service Agreement & Return/Refund Policy"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Effective Date Tag</label>
                    <input
                      type="text"
                      value={content.termsEffectiveDate || ''}
                      onChange={e => setContent({ ...content, termsEffectiveDate: e.target.value })}
                      placeholder="Effective Date: August 2026 • Ai Bangla"
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Terms & Return Policy Document Content (Supports ### Headings)</label>
                  <textarea
                    rows={8}
                    value={content.termsContent || ''}
                    onChange={e => setContent({ ...content, termsContent: e.target.value })}
                    placeholder="Enter full terms & refund policy text with headings (### Section Title)..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none leading-relaxed"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveContent}
                className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Homepage Settings</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB: ADMIN PROFILE & SOVEREIGN SECURITY */}
        {activeTab === 'admin_profile' && (
          <div className="space-y-8 animate-fade-in">
            {/* Header / Intro */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#090d16] border border-emerald-500/30 shadow-xl">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sovereign Security Protocol</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">অ্যাডমিন প্রোফাইল ও নিরাপত্তা ব্যবস্থাপনা</h3>
                <p className="text-neutral-400 text-xs font-mono mt-1">
                  মাস্টার অ্যাডমিন ক্রেডেনশিয়ালস পরিবর্তন, সক্রিয় সেশন ম্যানেজমেন্ট ও ২৪ ঘণ্টার আইপি ডিফেন্স গার্ড।
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Strict 24h IP Lock Active
                </span>
              </div>
            </div>

            {/* Profile Overview & Security Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-[#0d121f] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">অ্যাডমিন ইউজার আইডি</span>
                  <User className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-xl font-bold font-mono text-white flex items-center gap-2">
                  <span>{adminUsername}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    MASTER
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400">এই আইডির মাধ্যমে /admin পেজে প্রবেশাধিকার নিশ্চিত করা হয়।</p>
              </div>

              <div className="p-6 rounded-2xl bg-[#0d121f] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">আইপি লকডাউন সিকিউরিটি</span>
                  <Lock className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-bold font-mono text-emerald-400">
                  সর্বোচ্চ ২ বার ট্রাই
                </div>
                <p className="text-[11px] text-neutral-400">২ বারের বেশি ভুল ইনপুট দিলে ওই আইপি ২৪ ঘণ্টার জন্য সম্পূর্ণ লক হয়ে যাবে।</p>
              </div>

              <div className="p-6 rounded-2xl bg-[#0d121f] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">পাসওয়ার্ড রিকভারি নীতি</span>
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-xl font-bold font-mono text-purple-300">
                  নো ফরগেট পাসওয়ার্ড
                </div>
                <p className="text-[11px] text-neutral-400">বাহ্যিক কোনো রিসেট লিংক বা রিকভারি দুর্বলতা নেই।</p>
              </div>
            </div>

            {/* Credential Update Form & Policies */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Form Column */}
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#090d16] border border-purple-500/30 shadow-xl space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <h4 className="text-lg font-bold text-white flex items-center gap-2">
                    <Key className="w-5 h-5 text-purple-400" />
                    <span>ইউজার আইডি ও পাসওয়ার্ড পরিবর্তন করুন</span>
                  </h4>
                  <p className="text-xs text-neutral-400 font-mono mt-1">
                    নিরাপত্তার স্বার্থে পরিবর্তন করতে বর্তমান মাস্টার পাসওয়ার্ড যাচাই আবশ্যক।
                  </p>
                </div>

                {secError && (
                  <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{secError}</span>
                  </div>
                )}

                {secSuccess && (
                  <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{secSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleChangeCredentials} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1.5 font-mono">
                      বর্তমান মাস্টার পাসওয়ার্ড (Current Password) *
                    </label>
                    <div className="relative">
                      <input
                        type={secShowCurrent ? 'text' : 'password'}
                        value={secCurrentPassword}
                        onChange={(e) => setSecCurrentPassword(e.target.value)}
                        placeholder="বর্তমান মাস্টার পাসওয়ার্ড লিখুন"
                        className="w-full px-4 py-3 pr-10 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setSecShowCurrent(!secShowCurrent)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-1"
                      >
                        {secShowCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5">
                    <label className="block text-xs font-semibold text-neutral-300 mb-1.5 font-mono">
                      নতুন ইউজার আইডি (New User ID)
                    </label>
                    <input
                      type="text"
                      value={secNewUsername}
                      onChange={(e) => setSecNewUsername(e.target.value)}
                      placeholder={adminUsername}
                      className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                    />
                    <p className="text-[11px] text-neutral-500 font-mono mt-1">
                      বর্তমান ইউজার আইডি অপরিবর্তিত রাখতে চাইলে ফাঁকা রাখুন বা এটিই রাখুন।
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1.5 font-mono">
                      নতুন পাসওয়ার্ড (New Password)
                    </label>
                    <div className="relative">
                      <input
                        type={secShowNew ? 'text' : 'password'}
                        value={secNewPassword}
                        onChange={(e) => setSecNewPassword(e.target.value)}
                        placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                        className="w-full px-4 py-3 pr-10 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => setSecShowNew(!secShowNew)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-1"
                      >
                        {secShowNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {secNewPassword && (
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1.5 font-mono">
                        নতুন পাসওয়ার্ড নিশ্চিত করুন (Confirm Password) *
                      </label>
                      <div className="relative">
                        <input
                          type={secShowConfirm ? 'text' : 'password'}
                          value={secConfirmPassword}
                          onChange={(e) => setSecConfirmPassword(e.target.value)}
                          placeholder="নতুন পাসওয়ার্ডটি হুবহু পুনরায় লিখুন"
                          className="w-full px-4 py-3 pr-10 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setSecShowConfirm(!secShowConfirm)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-1"
                        >
                          {secShowConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-white/10 flex justify-end">
                    <button
                      type="submit"
                      disabled={secSaving}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:opacity-95 text-white font-bold text-xs font-mono flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer disabled:opacity-50"
                    >
                      {secSaving ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>সংরক্ষণ হচ্ছে...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>ক্রেডেনশিয়ালস ডাটাবেজে সংরক্ষণ করুন</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Policy & Security Guidance Column */}
              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 rounded-3xl bg-[#090d16] border border-cyan-500/20 space-y-4">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                    <ShieldCheck className="w-5 h-5" />
                    <span>সার্বভৌম নিরাপত্তা নীতি ও গাইডলাইন</span>
                  </div>
                  <ul className="space-y-3.5 text-xs text-neutral-300 leading-relaxed font-sans">
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                      <span><strong>কোনো ফরগেট পাসওয়ার্ড নেই:</strong> বাইরের কোনো হ্যাকার বা আক্রমণকারী পাসওয়ার্ড রিসেট দুর্বলতাকে টার্গেট করে অ্যাকাউন্ট দখল করতে পারবে না।</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>২ বার ভুলে ২৪ ঘণ্টা আইপি লক:</strong> যে আইপি থেকে পরপর ২ বার ভুল পাসওয়ার্ড দেওয়ার চেষ্টা করা হবে, সেই আইপি পরবর্তী ২৪ ঘণ্টার জন্য সম্পূর্ণ লক হয়ে যাবে।</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                      <span><strong>ডাটাবেজে ক্লাউড সিঙ্ক:</strong> ইউজার আইডি বা পাসওয়ার্ড পরিবর্তন করা মাত্রই তা স্বয়ংক্রিয়ভাবে ক্লাউড ফায়ারস্টোর ও সার্ভারে এনক্রিপ্টেড আকারে স্থায়ীভাবে আপডেট হয়ে যায়।</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span><strong>সেশন নিরাপত্তা:</strong> অ্যাডমিন প্যানেলে কাজ শেষে ডানদিকের <strong>'লগআউট'</strong> বাটনে ক্লিক করে সেশন সুরক্ষিতভাবে শেষ করতে পারেন।</span>
                    </li>
                  </ul>
                </div>

                {/* Quick Logout Action Card */}
                <div className="p-6 rounded-3xl bg-red-950/20 border border-red-500/30 flex items-center justify-between gap-4">
                  <div>
                    <h5 className="text-sm font-bold text-red-200">নিরাপদ লগআউট</h5>
                    <p className="text-xs text-neutral-400 mt-0.5">বর্তমান ব্রাউজার সেশন মুছে ফেলে প্রস্থান করুন</p>
                  </div>
                  <button
                    onClick={handleAdminLogout}
                    className="px-4 py-2.5 rounded-xl bg-red-600/30 hover:bg-red-600/50 text-red-200 hover:text-white border border-red-500/50 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-red-400" />
                    <span>লগআউট</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
          </main>
        </div>

        {/* EDIT / RESCHEDULE BOOKING MODAL */}
        {editingBooking && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#090d16] border border-cyan-500/40 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl relative my-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-xl font-bold text-white">Reschedule & Edit Booking</h3>
                </div>
                <button
                  onClick={() => setEditingBooking(null)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Status & Meeting Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Booking Status</label>
                    <select
                      value={editingBooking.status}
                      onChange={e => setEditingBooking({ ...editingBooking, status: e.target.value as BookingItem['status'] })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                    >
                      <option value="Pending" className="bg-neutral-900">Pending</option>
                      <option value="Approved" className="bg-neutral-900">Approved</option>
                      <option value="Completed" className="bg-neutral-900">Completed</option>
                      <option value="Cancelled" className="bg-neutral-900">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Meeting Mode</label>
                    <select
                      value={editingBooking.meetingType || 'virtual'}
                      onChange={e => setEditingBooking({ ...editingBooking, meetingType: e.target.value as 'virtual' | 'physical' })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                    >
                      <option value="virtual" className="bg-neutral-900">Virtual (Google Meet)</option>
                      <option value="physical" className="bg-neutral-900">Physical (Gulshan HQ)</option>
                    </select>
                  </div>
                </div>

                {/* Date, Time Slot & Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Scheduled Date</label>
                    <input
                      type="date"
                      value={editingBooking.date}
                      onChange={e => setEditingBooking({ ...editingBooking, date: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Time Slot</label>
                    <input
                      type="text"
                      value={editingBooking.timeSlot}
                      onChange={e => setEditingBooking({ ...editingBooking, timeSlot: e.target.value })}
                      placeholder="e.g. 11:00 AM - 12:00 PM"
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Duration</label>
                    <select
                      value={editingBooking.durationMinutes || 30}
                      onChange={e => setEditingBooking({ ...editingBooking, durationMinutes: Number(e.target.value) })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                    >
                      <option value={30} className="bg-neutral-900">30 Mins (Standard)</option>
                      <option value={45} className="bg-neutral-900">45 Mins</option>
                      <option value={60} className="bg-neutral-900">60 Mins (1 Hour)</option>
                    </select>
                  </div>
                </div>

                {/* Google Meet Link */}
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Google Meet Video Call Link</label>
                  <input
                    type="text"
                    value={editingBooking.googleMeetLink || ''}
                    onChange={e => setEditingBooking({ ...editingBooking, googleMeetLink: e.target.value })}
                    placeholder="https://meet.google.com/xxx-xxxx-xxx"
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-300 font-mono focus:outline-none"
                  />
                </div>

                {/* Client Name & Topic */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Client Name</label>
                    <input
                      type="text"
                      value={editingBooking.clientName}
                      onChange={e => setEditingBooking({ ...editingBooking, clientName: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Company / Org</label>
                    <input
                      type="text"
                      value={editingBooking.companyName || ''}
                      onChange={e => setEditingBooking({ ...editingBooking, companyName: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone & WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">Email</label>
                    <input
                      type="email"
                      value={editingBooking.email}
                      onChange={e => setEditingBooking({ ...editingBooking, email: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">WhatsApp / Phone</label>
                    <input
                      type="text"
                      value={editingBooking.whatsapp || editingBooking.phone}
                      onChange={e => setEditingBooking({ ...editingBooking, whatsapp: e.target.value, phone: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Custom Requirements / Scope */}
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Custom Requirements / Notes</label>
                  <textarea
                    rows={3}
                    value={editingBooking.customRequirements || editingBooking.notes || ''}
                    onChange={e => setEditingBooking({ ...editingBooking, customRequirements: e.target.value, notes: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none leading-relaxed resize-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                  <a
                    href={`https://wa.me/${(editingBooking.whatsapp || editingBooking.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${editingBooking.clientName}, regarding your Ai Bangla meeting (${editingBooking.date} @ ${editingBooking.timeSlot}): Status is ${editingBooking.status}. Meet URL: ${editingBooking.googleMeetLink || 'N/A'}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:${editingBooking.email}?subject=${encodeURIComponent(
                      `[Ai Bangla] Meeting ${editingBooking.status === 'Approved' ? 'Confirmation' : editingBooking.status === 'Cancelled' ? 'Cancellation / Decline Notice' : 'Update'}: ${editingBooking.topic}`
                    )}&body=${encodeURIComponent(
                      editingBooking.status === 'Cancelled' 
                        ? `Dear ${editingBooking.clientName},\n\nThank you for reaching out to Ai Bangla (contact@aibangla.com.bd).\n\nRegrettably, we are unable to confirm your consultation booking for ${editingBooking.date} at ${editingBooking.timeSlot} due to schedule constraints.\n\nPlease reply to this email or message us on WhatsApp with an alternative date and time slot that suits your availability.\n\nBest Regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd | Gulshan Avenue, Dhaka`
                        : `Dear ${editingBooking.clientName},\n\nYour consultation meeting with Ai Bangla has been ${editingBooking.status.toUpperCase()}.\n\nMeeting Details:\n- Host: contact@aibangla.com.bd (Ai Bangla Team)\n- Date: ${editingBooking.date}\n- Time Slot: ${editingBooking.timeSlot} (${editingBooking.durationMinutes || 30} Minutes)\n- Meeting Mode: ${editingBooking.meetingType === 'virtual' ? 'Google Meet Video Call' : 'In-Person @ Gulshan HQ'}\n- Google Meet Link: ${editingBooking.googleMeetLink || 'N/A'}\n\nProject Scope / Requirements:\n${editingBooking.customRequirements || editingBooking.notes || 'N/A'}\n\nBest Regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd | Gulshan Avenue, Dhaka`
                    )}`}
                    className="px-3.5 py-2.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send Email ({editingBooking.status})</span>
                  </a>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setEditingBooking(null)}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEditedBooking}
                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EMAIL DISPATCH & PREVIEW MODAL */}
        {emailModalBooking && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-[#090d16] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[92vh] overflow-y-auto space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Hostinger Official Email Dispatcher</h3>
                    <p className="text-neutral-400 text-xs font-mono">From: contact@aibangla.com.bd &rarr; To: <strong className="text-cyan-300">{emailModalBooking.email}</strong></p>
                  </div>
                </div>
                <button
                  onClick={() => setEmailModalBooking(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-xl bg-white/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Email Template Type Selector */}
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-2">Select Email Template Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['Approved', 'Rescheduled', 'Cancelled', 'Completed', 'Custom'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setEmailModalType(type);
                        if (type === 'Approved') setEmailCustomSubject(`[Ai Bangla] Meeting Confirmation: ${emailModalBooking.topic}`);
                        else if (type === 'Rescheduled') setEmailCustomSubject(`[Ai Bangla] Meeting Schedule Updated: ${emailModalBooking.topic}`);
                        else if (type === 'Cancelled') setEmailCustomSubject(`[Ai Bangla] Meeting Cancellation Notice: ${emailModalBooking.topic}`);
                        else if (type === 'Completed') setEmailCustomSubject(`[Ai Bangla] Consultation Completed - Review & Feedback Request`);
                        else setEmailCustomSubject(`[Ai Bangla] Update Regarding Your AI Project Inquiry`);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold font-mono border transition-all cursor-pointer ${
                        emailModalType === type
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                          : 'bg-black/40 border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {type === 'Approved' ? '✅ Confirmation' : type === 'Rescheduled' ? '🔄 Rescheduled' : type === 'Cancelled' ? '🔴 Cancelled' : type === 'Completed' ? '⭐ Completed' : '✉️ Custom'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Subject & Message Inputs */}
              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Email Subject Line</label>
                  <input
                    type="text"
                    value={emailCustomSubject || (
                      emailModalType === 'Approved' ? `[Ai Bangla] Meeting Confirmation: ${emailModalBooking.topic}` :
                      emailModalType === 'Rescheduled' ? `[Ai Bangla] Meeting Schedule Updated: ${emailModalBooking.topic}` :
                      emailModalType === 'Cancelled' ? `[Ai Bangla] Meeting Cancellation Notice: ${emailModalBooking.topic}` :
                      emailModalType === 'Completed' ? `[Ai Bangla] Consultation Completed - Review & Feedback Request` :
                      `[Ai Bangla] Update Regarding Your Consultation`
                    )}
                    onChange={e => setEmailCustomSubject(e.target.value)}
                    placeholder="Enter email subject line..."
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Custom Note / Admin Message (Optional)</label>
                  <textarea
                    rows={2}
                    value={emailCustomMessage}
                    onChange={e => setEmailCustomMessage(e.target.value)}
                    placeholder="Add custom instructions or notes to include in the email body..."
                    className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs text-white font-sans focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>
              </div>

              {/* Live Preview Tabs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEmailPreviewTab('visual')}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        emailPreviewTab === 'visual' ? 'bg-cyan-500 text-black' : 'bg-white/5 text-neutral-400'
                      }`}
                    >
                      🎨 Live Visual HTML Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailPreviewTab('code')}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        emailPreviewTab === 'code' ? 'bg-cyan-500 text-black' : 'bg-white/5 text-neutral-400'
                      }`}
                    >
                      💻 HTML Code View
                    </button>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Branded Template with Corporate Signature</span>
                </div>

                {emailPreviewTab === 'visual' ? (
                  <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
                    <iframe
                      srcDoc={generateProfessionalEmailHtml({
                        type: emailModalType,
                        bookingData: emailModalBooking,
                        customMessage: emailCustomMessage,
                        fromName: smtpForm.fromName,
                      }).html}
                      title="Email Live Preview"
                      className="w-full h-80 border-0 bg-neutral-900"
                    />
                  </div>
                ) : (
                  <textarea
                    rows={12}
                    readOnly
                    value={generateProfessionalEmailHtml({
                      type: emailModalType,
                      bookingData: emailModalBooking,
                      customMessage: emailCustomMessage,
                      fromName: smtpForm.fromName,
                    }).html}
                    className="w-full bg-black/80 border border-white/10 rounded-2xl p-4 text-[10px] text-cyan-300 font-mono leading-relaxed resize-none focus:outline-none"
                  />
                )}
              </div>

              {/* Modal Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <a
                  href={`mailto:${emailModalBooking.email}?subject=${encodeURIComponent(
                    emailCustomSubject || `[Ai Bangla] ${emailModalType}: ${emailModalBooking.topic}`
                  )}&body=${encodeURIComponent(
                    `Dear ${emailModalBooking.clientName},\n\n` +
                    (emailCustomMessage ? `${emailCustomMessage}\n\n` : '') +
                    `Meeting Details:\n- Host: contact@aibangla.com.bd\n- Topic: ${emailModalBooking.topic}\n- Scheduled Date: ${emailModalBooking.date}\n- Time Slot: ${emailModalBooking.timeSlot}\n- Google Meet: ${emailModalBooking.googleMeetLink || 'N/A'}\n\nBest Regards,\nAi Bangla Engineering Team\ncontact@aibangla.com.bd`
                  )}`}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center justify-center gap-2 border border-white/10"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open System Mail App</span>
                </a>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setEmailModalBooking(null)}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleExecuteEmailSend}
                    disabled={isSendingEmail}
                    className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSendingEmail ? 'Dispatching Email...' : '🚀 Dispatch Official Email'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DELETE BOOKING CONFIRMATION MODAL */}
        {deletingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-[#0e1628] border border-rose-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Confirm Permanent Delete</h3>
                  <p className="text-xs text-rose-400 font-mono">Irreversible Action</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono space-y-1.5">
                <p className="text-white font-bold text-sm">{deletingBooking.clientName} ({deletingBooking.companyName || 'N/A'})</p>
                <p className="text-neutral-400">Email: {deletingBooking.email} | Phone: {deletingBooking.phone}</p>
                <p className="text-cyan-300">Scheduled: {deletingBooking.date} @ {deletingBooking.timeSlot}</p>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                Are you sure you want to permanently delete this booking record? It will be completely removed from your system database.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingBooking(null)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-mono text-neutral-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteBooking}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono shadow-lg cursor-pointer flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Yes, Delete Record</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GENERIC CONFIRMATION DELETE MODAL */}
        {deleteConfirmModal && deleteConfirmModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className="bg-[#0e1628] border border-rose-500/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3.5 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/40 shrink-0">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{deleteConfirmModal.title}</h3>
                  <p className="text-xs text-rose-400 font-mono">⚠️ Permanent Action Required / মুছে ফেলার নিশ্চিতকরণ</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono space-y-1.5">
                <p className="text-white font-bold text-sm">{deleteConfirmModal.itemName}</p>
                {deleteConfirmModal.itemDetails && (
                  <p className="text-neutral-400 text-[11px] leading-relaxed">{deleteConfirmModal.itemDetails}</p>
                )}
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                Are you sure you want to permanently delete this item? This action is permanent and cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmModal(null)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-mono text-neutral-400 hover:text-white cursor-pointer"
                >
                  Cancel / বাতিল
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const action = deleteConfirmModal.onConfirm;
                    setDeleteConfirmModal(null);
                    await action();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono shadow-[0_0_15px_rgba(225,29,72,0.4)] cursor-pointer flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Yes, Delete / ডিলিট করুন</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* UNIVERSAL LIVE EMAIL PREVIEW MODAL */}
        {universalPreviewModal && universalPreviewModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
            <div className="bg-[#0b0f19] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-4xl w-full shadow-2xl space-y-5 my-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{universalPreviewModal.title || 'Email Live HTML Preview'}</h3>
                    <p className="text-xs text-cyan-400 font-mono">Recipient: {universalPreviewModal.to}</p>
                  </div>
                </div>

                <button
                  onClick={() => setUniversalPreviewModal(null)}
                  className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Editable Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/40 p-4 rounded-2xl border border-white/10">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Subject Line</label>
                  <input
                    type="text"
                    value={universalPreviewModal.subject}
                    onChange={e => setUniversalPreviewModal({ ...universalPreviewModal, subject: e.target.value })}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">Message Content / Note</label>
                  <textarea
                    rows={2}
                    value={universalPreviewModal.messageBody}
                    onChange={e => setUniversalPreviewModal({ ...universalPreviewModal, messageBody: e.target.value })}
                    className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-xs text-white font-sans focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>
              </div>

              {/* Render Tabs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUniversalPreviewTab('visual')}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        universalPreviewTab === 'visual' ? 'bg-cyan-500 text-black' : 'bg-white/5 text-neutral-400'
                      }`}
                    >
                      🎨 Client Inbox Visual Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setUniversalPreviewTab('code')}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        universalPreviewTab === 'code' ? 'bg-cyan-500 text-black' : 'bg-white/5 text-neutral-400'
                      }`}
                    >
                      💻 Raw HTML Code
                    </button>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Includes Logo, Signature & Clean Footer</span>
                </div>

                {universalPreviewTab === 'visual' ? (
                  <div className="rounded-2xl border border-white/10 bg-[#0d111a] overflow-hidden">
                    <iframe
                      srcDoc={generateProfessionalEmailHtml({
                        type: universalPreviewModal.type,
                        to: universalPreviewModal.to,
                        clientName: universalPreviewModal.clientName,
                        companyName: universalPreviewModal.companyName,
                        topic: universalPreviewModal.topic,
                        date: universalPreviewModal.date,
                        timeSlot: universalPreviewModal.timeSlot,
                        googleMeetLink: universalPreviewModal.googleMeetLink,
                        customSubject: universalPreviewModal.subject,
                        customMessage: universalPreviewModal.messageBody,
                        fromName: smtpForm.fromName,
                        branding: emailBranding,
                      }).html}
                      title="Universal Email Preview"
                      className="w-full h-80 border-0 bg-neutral-900"
                    />
                  </div>
                ) : (
                  <textarea
                    rows={12}
                    readOnly
                    value={generateProfessionalEmailHtml({
                      type: universalPreviewModal.type,
                      to: universalPreviewModal.to,
                      clientName: universalPreviewModal.clientName,
                      companyName: universalPreviewModal.companyName,
                      topic: universalPreviewModal.topic,
                      date: universalPreviewModal.date,
                      timeSlot: universalPreviewModal.timeSlot,
                      googleMeetLink: universalPreviewModal.googleMeetLink,
                      customSubject: universalPreviewModal.subject,
                      customMessage: universalPreviewModal.messageBody,
                      fromName: smtpForm.fromName,
                      branding: emailBranding,
                    }).html}
                    className="w-full bg-black/80 border border-white/10 rounded-2xl p-4 text-[10px] text-cyan-300 font-mono leading-relaxed resize-none focus:outline-none"
                  />
                )}
              </div>

              {/* Bottom Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[11px] text-neutral-500 font-mono">
                  Sender: contact@aibangla.com.bd via Hostinger SMTP
                </span>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setUniversalPreviewModal(null)}
                    className="px-4 py-2.5 rounded-xl border border-white/10 text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
                  >
                    Close Preview
                  </button>

                  <button
                    onClick={async () => {
                      if (universalPreviewModal.onConfirmSend) {
                        setIsDispatchingUniversalEmail(true);
                        try {
                          await universalPreviewModal.onConfirmSend(universalPreviewModal.subject, universalPreviewModal.messageBody);
                        } finally {
                          setIsDispatchingUniversalEmail(false);
                        }
                      }
                    }}
                    disabled={isDispatchingUniversalEmail}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isDispatchingUniversalEmail ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>🚀 Confirm & Send Email Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security & Credentials Update Modal */}
        {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-[#090d16] border border-purple-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300">
                    <Key className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">সিকিউরিটি ক্রেডেনশিয়ালস পরিবর্তন</h3>
                    <p className="text-xs text-neutral-400 font-mono">Update User ID & Master Password</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSecurityModal(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {secError && (
                <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{secError}</span>
                </div>
              )}

              {secSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{secSuccess}</span>
                </div>
              )}

              <form onSubmit={handleChangeCredentials} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1 font-mono">
                    বর্তমান পাসওয়ার্ড (Current Password) *
                  </label>
                  <input
                    type="password"
                    value={secCurrentPassword}
                    onChange={(e) => setSecCurrentPassword(e.target.value)}
                    placeholder="বর্তমান মাস্টার পাসওয়ার্ড লিখুন"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                    required
                  />
                </div>

                <div className="pt-2 border-t border-white/10">
                  <label className="block text-xs font-semibold text-neutral-300 mb-1 font-mono">
                    নতুন ইউজার আইডি (New User ID)
                  </label>
                  <input
                    type="text"
                    value={secNewUsername}
                    onChange={(e) => setSecNewUsername(e.target.value)}
                    placeholder={adminUsername}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                  />
                  <p className="text-[10px] text-neutral-500 font-mono mt-1">পরিবর্তন করতে না চাইলে ফাঁকা রাখুন।</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1 font-mono">
                    নতুন পাসওয়ার্ড (New Password)
                  </label>
                  <input
                    type="password"
                    value={secNewPassword}
                    onChange={(e) => setSecNewPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {secNewPassword && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 font-mono">
                      নতুন পাসওয়ার্ড নিশ্চিত করুন (Confirm Password) *
                    </label>
                    <input
                      type="password"
                      value={secConfirmPassword}
                      onChange={(e) => setSecConfirmPassword(e.target.value)}
                      placeholder="নতুন পাসওয়ার্ড পুনরায় লিখুন"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowSecurityModal(false)}
                    className="px-4 py-2 rounded-xl border border-white/10 text-neutral-400 hover:text-white text-xs font-mono cursor-pointer"
                  >
                    বাতিল (Cancel)
                  </button>
                  <button
                    type="submit"
                    disabled={secSaving}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white text-xs font-bold font-mono flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    {secSaving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>সংরক্ষণ হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>আপডেট ও সংরক্ষণ করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
