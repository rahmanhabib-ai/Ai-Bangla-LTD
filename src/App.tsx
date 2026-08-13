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

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');

  const [content, setContent] = useState<HomepageContent | null>(null);
  const [subdomains, setSubdomains] = useState<SubdomainItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  // Modal control
  const [isBookingOpen, setIsBookingOpen] = useState(false);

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
          <AdminPortal />
        )}
      </main>

      {/* Global Footer */}
      <Footer setActiveTab={setActiveTab} content={content} />
    </div>
  );
}
