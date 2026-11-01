import fs from 'fs';
import path from 'path';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  deleteDoc,
  Firestore,
} from 'firebase/firestore';
import {
  HomepageContent,
  SubdomainItem,
  ProjectItem,
  BookingItem,
  ContactLead,
  ClientReview,
  PartnerItem,
} from '../types.js';
import {
  initialContent,
  initialSubdomains,
  initialProjects,
  initialBookings,
  initialLeads,
  initialReviews,
  initialPartners,
} from '../data/initialData.js';

export interface AdminAuthCredentials {
  username: string;
  password: string;
  updatedAt?: string;
}

export interface SystemDataStore {
  homepageContent: HomepageContent;
  subdomains: SubdomainItem[];
  projects: ProjectItem[];
  bookings: BookingItem[];
  leads: ContactLead[];
  reviews: ClientReview[];
  partners: PartnerItem[];
  smtpConfig: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    fromName: string;
    status: string;
  };
  googleConnectState: {
    connected: boolean;
    email: string;
    connectedAt: string | null;
    scopes: string[];
  };
  adminAuth: AdminAuthCredentials;
}

let db: Firestore | null = null;
const STORE_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(STORE_DIR, 'system_store.json');

function ensureStoreDir() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
}

export function initFirestore(): Firestore | null {
  if (db) return db;
  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) {
      console.warn('firebase-applet-config.json not found, skipping cloud database connection');
      return null;
    }
    const configRaw = fs.readFileSync(configPath, 'utf-8');
    const firebaseConfig = JSON.parse(configRaw);

    const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    db = firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
    console.log(`[DATABASE] Connected to Cloud Firestore (DB: ${firebaseConfig.firestoreDatabaseId || 'default'})`);
    return db;
  } catch (err) {
    console.error('[DATABASE] Error initializing Cloud Firestore:', err);
    return null;
  }
}

export async function loadInitialSystemData(): Promise<SystemDataStore> {
  // First load from local storage if available as base
  let data: SystemDataStore = {
    homepageContent: { ...initialContent },
    subdomains: [...initialSubdomains],
    projects: [...initialProjects],
    bookings: [...initialBookings],
    leads: [...initialLeads],
    reviews: [...initialReviews],
    partners: [...initialPartners],
    smtpConfig: {
      host: process.env.SMTP_HOST || 'smtp.hostinger.com',
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      secure: true,
      user: process.env.SMTP_USER || 'contact@aibangla.com.bd',
      pass: process.env.SMTP_PASS || '',
      fromName: process.env.SMTP_FROM_NAME || 'Ai Bangla Engineering Team',
      status: 'configured',
    },
    googleConnectState: {
      connected: false,
      email: '',
      connectedAt: null,
      scopes: [
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/calendar.events',
      ],
    },
    adminAuth: {
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AiBanglaAdmin#2026',
      updatedAt: new Date().toISOString(),
    },
  };

  try {
    ensureStoreDir();
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      data = { ...data, ...parsed };
      if (!data.adminAuth) {
        data.adminAuth = {
          username: 'admin',
          password: process.env.ADMIN_INITIAL_PASSWORD || 'AiBanglaAdmin#2026',
          updatedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error('[DATABASE] Could not read local system_store.json:', err);
  }

  // Next, try to pull fresh cloud database state from Firestore
  const firestore = initFirestore();
  if (firestore) {
    try {
      console.log('[DATABASE] Fetching persistent records from Cloud Firestore...');
      // 1. Fetch system snapshot
      const snapshotRef = doc(firestore, 'settings', 'system_store');
      const snapshotSnap = await getDoc(snapshotRef);

      if (snapshotSnap.exists()) {
        const cloudData = snapshotSnap.data() as Partial<SystemDataStore>;
        if (cloudData.homepageContent) data.homepageContent = cloudData.homepageContent;
        if (cloudData.subdomains) data.subdomains = cloudData.subdomains;
        if (cloudData.projects) data.projects = cloudData.projects;
        if (cloudData.bookings) data.bookings = cloudData.bookings;
        if (cloudData.leads) data.leads = cloudData.leads;
        if (cloudData.reviews) data.reviews = cloudData.reviews;
        if (cloudData.partners) data.partners = cloudData.partners;
        if (cloudData.smtpConfig) data.smtpConfig = cloudData.smtpConfig;
        if (cloudData.googleConnectState) data.googleConnectState = cloudData.googleConnectState;
        if (cloudData.adminAuth) data.adminAuth = cloudData.adminAuth;
        console.log('[DATABASE] Successfully restored all records from Cloud Firestore');
      } else {
        // First boot: Seed cloud database
        console.log('[DATABASE] Initializing and seeding Cloud Firestore with default records...');
        await setDoc(snapshotRef, data, { merge: true });
        console.log('[DATABASE] Cloud Firestore seeded successfully!');
      }
    } catch (dbErr) {
      console.error('[DATABASE] Warning: Failed to sync with Cloud Firestore on boot, using persistent local store:', dbErr);
    }
  }

  return data;
}

export async function persistSystemData(data: SystemDataStore): Promise<void> {
  // Always update local disk cache synchronously
  try {
    ensureStoreDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DATABASE] Error saving to local system_store.json:', err);
  }

  // Asynchronously sync to Cloud Firestore
  const firestore = initFirestore();
  if (firestore) {
    try {
      const snapshotRef = doc(firestore, 'settings', 'system_store');
      await setDoc(snapshotRef, data, { merge: true });

      // Also persist individual collections for granular ABAC and queryability
      await setDoc(doc(firestore, 'content', 'homepage'), data.homepageContent, { merge: true });
      await setDoc(doc(firestore, 'settings', 'smtp'), data.smtpConfig, { merge: true });
    } catch (err) {
      console.error('[DATABASE] Error syncing data to Cloud Firestore:', err);
    }
  }
}
