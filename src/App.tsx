import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { SubdomainHubGrid } from '@/components/landing/SubdomainHubGrid';
import { VisionSection } from '@/components/landing/VisionSection';
import { ProjectsShowcase } from '@/components/landing/ProjectsShowcase';
import { LiveAiWidget } from '@/components/landing/LiveAiWidget';
import { MeetingBookingWidget } from '@/components/landing/MeetingBookingWidget';
import { ClientReviewsSection } from '@/components/landing/ClientReviewsSection';
import { PartnersSection } from '@/components/landing/PartnersSection';
import { ImpactStats } from '@/components/landing/ImpactStats';
import { Footer } from '@/components/landing/Footer';
import { WhatsAppPopup } from '@/components/landing/WhatsAppPopup';

// Sub-pages
import { ServicesPage } from '@/pages/ServicesPage';
import { PortfolioPage } from '@/pages/PortfolioPage';
import { SchedulePage } from '@/pages/SchedulePage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { TermsPage } from '@/pages/TermsPage';
import { AdminPortal } from '@/pages/AdminPortal';

import { HomepageContent, SubdomainItem, ProjectItem } from '@/types';
import { fetchHomepageContent, fetchSubdomains, fetchProjects } from '@/lib/api';

const getInitialTab = (): string => {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path === '/admin' || hash === '#admin') return 'admin';
    if (path === '/services' || hash === '#services') return 'services';
    if (path === '/portfolio' || hash === '#portfolio') return 'portfolio';
    if (path === '/schedule' || hash === '#schedule') return 'schedule';
    if (path === '/contact' || hash === '#contact') return 'contact';
    if (path === '/privacy' || hash === '#privacy') return 'privacy';
    if (path === '/terms' || hash === '#terms') return 'terms';
  }
  return 'home';
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(getInitialTab);

  const [content, setContent] = useState<HomepageContent | null>(null);
  const [subdomains, setSubdomains] = useState<SubdomainItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  // Modal control
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Sync browser path with tab routing (e.g., navigating directly to /admin)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path === '/admin' || hash === '#admin') setActiveTab('admin');
      else if (path === '/services' || hash === '#services') setActiveTab('services');
      else if (path === '/portfolio' || hash === '#portfolio') setActiveTab('portfolio');
      else if (path === '/schedule' || hash === '#schedule') setActiveTab('schedule');
      else if (path === '/contact' || hash === '#contact') setActiveTab('contact');
      else if (path === '/privacy' || hash === '#privacy') setActiveTab('privacy');
      else if (path === '/terms' || hash === '#terms') setActiveTab('terms');
      else setActiveTab('home');
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'admin') {
      if (window.location.pathname !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else if (activeTab === 'home') {
      if (window.location.pathname === '/admin') {
        window.history.pushState(null, '', '/');
      }
    }
  }, [activeTab]);

  useEffect(() => {
    const loadAppData = async () => {
      try {
        const [c, s, p] = await Promise.all([
          fetchHomepageContent(),
          fetchSubdomains(),
          fetchProjects(),
        ]);
        setContent(c);
        setSubdomains(s);
        setProjects(p);
      } catch (e) {
        console.error('Error fetching data:', e);
      }
    };
    loadAppData();
  }, [activeTab]);

  // Dynamic Page Title, Favicon and Meta Tags Manager
  useEffect(() => {
    const baseTitle = content?.siteTitle || content?.brandName || 'Ai Bangla - Sovereign AI Infrastructure';
    
    let pageTitle = baseTitle;
    if (activeTab === 'services') pageTitle = `সার্ভিসসমূহ ও সাব-ডোমেইন | ${baseTitle}`;
    else if (activeTab === 'portfolio') pageTitle = `পোর্টফোলিও ও প্রজেক্ট | ${baseTitle}`;
    else if (activeTab === 'schedule') pageTitle = `মিটিং বুকিং ও পরামর্শ | ${baseTitle}`;
    else if (activeTab === 'contact') pageTitle = `যোগাযোগ করুন | ${baseTitle}`;
    else if (activeTab === 'privacy') pageTitle = `প্রাইভেসি পলিসি | ${baseTitle}`;
    else if (activeTab === 'terms') pageTitle = `টার্মস অ্যান্ড কন্ডিশনস | ${baseTitle}`;
    else if (activeTab === 'admin') pageTitle = `এডমিন পোর্টাল | ${baseTitle}`;

    document.title = pageTitle;

    // Dynamic SVG Favicon matching AiVoiceBrandLogo
    let faviconLink = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }

    const voiceLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="24" fill="#020617"/><path d="M 30 10 L 30 22 M 50 10 L 50 22 M 70 10 L 70 22" stroke="#f43f5e" stroke-width="5" stroke-linecap="round"/><path d="M 30 78 L 30 90 M 50 78 L 50 90 M 70 78 L 70 90" stroke="#f43f5e" stroke-width="5" stroke-linecap="round"/><rect x="22" y="22" width="56" height="56" rx="14" fill="#020617" stroke="#38bdf8" stroke-width="5"/><circle cx="50" cy="50" r="8" fill="#a855f7"/><circle cx="35" cy="35" r="4" fill="#22d3ee"/><circle cx="65" cy="35" r="4" fill="#f43f5e"/><circle cx="35" cy="65" r="4" fill="#a855f7"/><circle cx="65" cy="65" r="4" fill="#38bdf8"/></svg>`;
    faviconLink.href = `data:image/svg+xml;utf8,${encodeURIComponent(voiceLogoSvg)}`;

    // Update Meta Description
    const currentDesc = content?.metaDescription || content?.siteDescription || 'Ai Bangla (এআই বাংলা) - বাংলাদেশের শীর্ষশ্রেণির এআই ও কৃত্রিম বুদ্ধিমত্তা প্ল্যাটফর্ম। ভয়েস এআই, ডাটা অ্যানালিটিক্স, কাস্টম লার্জ ল্যাঙ্গুয়েজ মডেল ও বিজনেস অটোমেশন সলিউশন।';
    let metaDesc = document.querySelector("meta[name='description']");
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', currentDesc);

    // Update Meta Keywords
    const currentKw = content?.metaKeywords || 'Ai Bangla, এআই বাংলা, AI in Bangladesh, Bangla AI Tools, কৃত্রিম বুদ্ধিমত্তা বাংলাদেশ, AI Automation Bangladesh, Bangla Speech AI, Best AI Company BD, aibangla.com.bd';
    let metaKey = document.querySelector("meta[name='keywords']");
    if (!metaKey) {
      metaKey = document.createElement('meta');
      metaKey.setAttribute('name', 'keywords');
      document.head.appendChild(metaKey);
    }
    metaKey.setAttribute('content', currentKw);
  }, [activeTab, content]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30">
      {/* Global Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        content={content}
        onOpenBooking={() => {
          setActiveTab('schedule');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Page Content View Router */}
      <main>
        {activeTab === 'home' && (
          <>
            {content && (
              <HeroSection
                content={content}
                onExploreProjects={() => scrollToSection('portfolio')}
                onOpenBooking={() => scrollToSection('schedule')}
                onViewSubdomains={() => scrollToSection('subdomains')}
              />
            )}

            <SubdomainHubGrid subdomains={subdomains} content={content} />

            {content && <VisionSection content={content} />}

            <ProjectsShowcase projects={projects} content={content} />

            <LiveAiWidget content={content} />

            <MeetingBookingWidget content={content} />

            <ClientReviewsSection content={content} />

            {content && <ImpactStats content={content} />}

            <PartnersSection />
          </>
        )}


        {activeTab === 'services' && (
          <ServicesPage
            subdomains={subdomains}
            content={content}
            onOpenBooking={() => {
              setActiveTab('schedule');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioPage projects={projects} />
        )}

        {activeTab === 'schedule' && (
          <SchedulePage />
        )}

        {activeTab === 'contact' && (
          <ContactPage />
        )}

        {activeTab === 'privacy' && (
          <PrivacyPage content={content} />
        )}

        {activeTab === 'terms' && (
          <TermsPage content={content} />
        )}

        {activeTab === 'admin' && (
          <AdminPortal onBackToHome={() => setActiveTab('home')} />
        )}
      </main>

      {/* Global Footer */}
      <Footer setActiveTab={setActiveTab} content={content} />

      {/* Floating WhatsApp Chat Widget & Auto Popup */}
      {activeTab !== 'admin' && (
        <WhatsAppPopup
          phoneNumber="+880 1815-034647"
          cleanNumber="8801815034647"
        />
      )}
    </div>
  );
}
