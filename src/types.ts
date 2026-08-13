export interface HomepageContent {
  brandName?: string;
  brandBadge?: string;
  brandSubtitle?: string;
  headerCtaText?: string;
  siteTitle?: string;
  siteSlogan?: string;
  metaKeywords?: string;
  metaDescription?: string;
  siteLogoUrl?: string;
  siteFaviconUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryBtnText?: string;
  heroSecondaryBtnText?: string;
  badgeText?: string;
  subdomainSectionBadge?: string;
  subdomainSectionTitle?: string;
  subdomainSectionSubtitle?: string;
  servicesBadge?: string;
  servicesTitle?: string;
  servicesSubtitle?: string;
  visionTitle: string;
  visionDescription: string;
  visionBadgeText?: string;
  visionStat1Number?: string;
  visionStat1Label?: string;
  visionStat2Number?: string;
  visionStat2Label?: string;
  visionPillar1Title?: string;
  visionPillar1Desc?: string;
  visionPillar2Title?: string;
  visionPillar2Desc?: string;
  visionPillar3Title?: string;
  visionPillar3Desc?: string;
  projectsSectionBadge?: string;
  projectsSectionTitle?: string;
  liveAiBadge?: string;
  liveAiTitle?: string;
  liveAiSubtitle?: string;
  scheduleBadge?: string;
  scheduleTitle?: string;
  scheduleSubtitle?: string;
  allowPhysicalMeeting?: boolean;
  googleCalendarEmail?: string;
  footerDescription?: string;
  footerAddress?: string;
  footerEmail?: string;
  footerPhone?: string;
  footerCopyright?: string;
  privacyTitle?: string;
  privacyLastUpdated?: string;
  privacyContent?: string;
  termsTitle?: string;
  termsEffectiveDate?: string;
  termsContent?: string;
  stats: {
    uptime: string;
    uptimeLabel?: string;
    voiceModels: string;
    voiceModelsLabel?: string;
    projectsCompleted: string;
    projectsCompletedLabel?: string;
    apiRequests: string;
    apiRequestsLabel?: string;
  };
}

export interface SubdomainItem {
  id: string;
  name: string;
  subdomainUrl: string;
  category: string;
  description: string;
  badge: string;
  iconName: string;
  active: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Voice AI' | 'POS System' | 'Custom LLM' | 'Mobile Apps';
  description: string;
  imageUrl: string;
  techStack: string[];
  externalUrl: string;
  featured: boolean;
}

export interface BookingItem {
  id: string;
  clientName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  companyName: string;
  topic: string;
  meetingType?: 'virtual' | 'physical';
  customRequirements?: string;
  googleMeetLink?: string;
  durationMinutes?: number; // 30, 45, or 60 minutes
  date: string;
  timeSlot: string;
  notes?: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface ContactLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  replied?: boolean;
  replyMessage?: string;
  repliedAt?: string;
}

export interface ClientReview {
  id: string;
  bookingId?: string;
  clientName: string;
  companyName?: string;
  topic?: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  approved: boolean;
  verifiedMeeting?: boolean;
}

export interface PartnerItem {
  id: string;
  name: string;
  logoUrl: string;
  industry?: string;
  websiteUrl?: string;
  active: boolean;
}
