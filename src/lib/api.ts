import { HomepageContent, SubdomainItem, ProjectItem, BookingItem, ContactLead, ClientReview, PartnerItem } from '../types';
import { initialContent, initialSubdomains, initialProjects, initialBookings, initialLeads, initialReviews, initialPartners } from '../data/initialData';

export async function fetchHomepageContent(): Promise<HomepageContent> {
  try {
    const res = await fetch('/api/content');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialContent;
  }
}

export async function updateHomepageContent(data: Partial<HomepageContent>): Promise<HomepageContent> {
  const res = await fetch('/api/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  return json.data;
}

export async function fetchSubdomains(): Promise<SubdomainItem[]> {
  try {
    const res = await fetch('/api/subdomains');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialSubdomains;
  }
}

export async function updateSubdomain(subdomain: SubdomainItem): Promise<SubdomainItem[]> {
  const res = await fetch('/api/subdomains', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subdomain),
  });
  const json = await res.json();
  return json.data;
}

export async function fetchProjects(): Promise<ProjectItem[]> {
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialProjects;
  }
}

export async function createProject(project: Partial<ProjectItem>): Promise<ProjectItem> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  const json = await res.json();
  return json.data;
}

export async function updateProject(id: string, project: Partial<ProjectItem>): Promise<ProjectItem> {
  const res = await fetch(`/api/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  const json = await res.json();
  return json.data;
}

export async function deleteProject(id: string): Promise<void> {
  await fetch(`/api/projects/${id}`, { method: 'DELETE' });
}

export async function fetchBookings(): Promise<BookingItem[]> {
  try {
    const res = await fetch('/api/bookings');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialBookings;
  }
}

export async function createBooking(booking: Partial<BookingItem>): Promise<BookingItem> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(booking),
  });
  const json = await res.json();
  return json.data;
}

export async function updateBookingStatus(id: string, status: BookingItem['status']): Promise<BookingItem> {
  const res = await fetch(`/api/bookings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const json = await res.json();
  return json.data;
}

export async function updateBooking(id: string, data: Partial<BookingItem>): Promise<BookingItem> {
  const res = await fetch(`/api/bookings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  return json.data;
}

export async function deleteBooking(id: string): Promise<void> {
  await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
}

import { CustomEmailBranding } from './emailTemplates';

export async function sendEmailNotification(data: {
  to: string;
  subject?: string;
  type: 'Approved' | 'Rescheduled' | 'Cancelled' | 'Feedback' | 'Completed' | 'Test' | 'Custom' | 'Marketing';
  bookingData?: Partial<BookingItem>;
  customMessage?: string;
  htmlBody?: string;
  branding?: CustomEmailBranding;
}): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function fetchSmtpConfig(): Promise<{ host: string; port: number; user: string; pass?: string; hasPassword: boolean; fromName: string; status: string }> {
  try {
    const res = await fetch('/api/smtp-config');
    return await res.json();
  } catch {
    return { host: 'smtp.hostinger.com', port: 465, user: 'contact@aibangla.com.bd', pass: '', hasPassword: false, fromName: 'Ai Bangla Engineering Team', status: 'ready_for_credentials' };
  }
}

export async function updateSmtpConfig(data: { host?: string; port?: number; user?: string; pass?: string; fromName?: string }): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/smtp-config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function testSmtpConfig(data: { host?: string; port?: number; user?: string; pass?: string; fromName?: string; testRecipient?: string }): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/smtp-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function fetchGoogleConnect(): Promise<{ connected: boolean; email: string; connectedAt: string | null }> {
  try {
    const res = await fetch('/api/google-connect');
    return await res.json();
  } catch {
    return { connected: false, email: '', connectedAt: null };
  }
}

export async function updateGoogleConnect(email: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/google-connect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return await res.json();
}

export async function disconnectGoogleConnect(): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/google-disconnect', {
    method: 'POST',
  });
  return await res.json();
}


export async function fetchLeads(): Promise<ContactLead[]> {
  try {
    const res = await fetch('/api/leads');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialLeads;
  }
}

export async function createLead(lead: Partial<ContactLead>): Promise<ContactLead> {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
  });
  const json = await res.json();
  return json.data;
}

export async function fetchReviews(): Promise<ClientReview[]> {
  try {
    const res = await fetch('/api/reviews');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialReviews;
  }
}

export async function createReview(review: Partial<ClientReview>): Promise<ClientReview> {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  const json = await res.json();
  return json.data;
}

export async function updateReview(id: string, data: Partial<ClientReview>): Promise<ClientReview> {
  const res = await fetch(`/api/reviews/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  return json.data;
}

export async function deleteReview(id: string): Promise<void> {
  await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
}

export async function fetchPartners(): Promise<PartnerItem[]> {
  try {
    const res = await fetch('/api/partners');
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return initialPartners;
  }
}

export async function createPartner(partner: Partial<PartnerItem>): Promise<PartnerItem> {
  const res = await fetch('/api/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partner),
  });
  const json = await res.json();
  return json.data;
}

export async function updatePartner(id: string, data: Partial<PartnerItem>): Promise<PartnerItem> {
  const res = await fetch(`/api/partners/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  return json.data;
}

export async function deletePartner(id: string): Promise<void> {
  await fetch(`/api/partners/${id}`, { method: 'DELETE' });
}

// Admin Authentication & Security
const ADMIN_TOKEN_KEY = 'aibangla_admin_auth_token';

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string, remember: boolean = true): void {
  try {
    if (remember) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    }
  } catch (e) {
    console.error('Failed to save admin token', e);
  }
}

export function removeStoredAdminToken(): void {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch (e) {
    console.error('Failed to remove admin token', e);
  }
}

export async function adminLogin(credentials: { username: string; password: string }): Promise<{
  success: boolean;
  token?: string;
  username?: string;
  error?: string;
  remainingTries?: number;
  remainingSeconds?: number;
  locked?: boolean;
}> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    return data;
  } catch {
    return { success: false, error: 'সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি।' };
  }
}

export async function adminVerifyToken(token: string): Promise<{ valid: boolean; username?: string }> {
  try {
    const res = await fetch('/api/admin/verify-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ token }),
    });
    return await res.json();
  } catch {
    return { valid: false };
  }
}

export async function adminLogout(token: string | null): Promise<void> {
  try {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ token }),
      });
    }
  } catch (e) {
    console.error(e);
  } finally {
    removeStoredAdminToken();
  }
}

export async function adminChangeCredentials(
  token: string,
  payload: { currentPassword: string; newUsername?: string; newPassword?: string }
): Promise<{ success: boolean; message?: string; error?: string; username?: string }> {
  try {
    const res = await fetch('/api/admin/change-credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'সার্ভার রেসপন্স দিতে ব্যর্থ হয়েছে।' };
  }
}


