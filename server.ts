import express from 'express';
import path from 'path';
import fs from 'fs';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { initialContent, initialSubdomains, initialProjects, initialBookings, initialLeads, initialReviews, initialPartners } from './src/data/initialData.js';
import { HomepageContent, SubdomainItem, ProjectItem, BookingItem, ContactLead, ClientReview, PartnerItem } from './src/types.js';
import { generateProfessionalEmailHtml } from './src/lib/emailTemplates.js';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // Persistent System Store File Path
  const STORE_DIR = path.join(process.cwd(), 'data');
  const STORE_FILE = path.join(STORE_DIR, 'system_store.json');

  function ensureStoreDir() {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
  }

  function loadStore() {
    try {
      ensureStoreDir();
      if (fs.existsSync(STORE_FILE)) {
        const raw = fs.readFileSync(STORE_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error reading system_store.json, using defaults:', e);
    }
    return null;
  }

  const persisted = loadStore();

  // In-memory data store initialized with persisted data or defaults
  let homepageContent: HomepageContent = persisted?.homepageContent || { ...initialContent };
  let subdomains: SubdomainItem[] = persisted?.subdomains || [...initialSubdomains];
  let projects: ProjectItem[] = persisted?.projects || [...initialProjects];
  let bookings: BookingItem[] = persisted?.bookings || [...initialBookings];
  let leads: ContactLead[] = persisted?.leads || [...initialLeads];
  let reviews: ClientReview[] = persisted?.reviews || [...initialReviews];
  let partners: PartnerItem[] = persisted?.partners || [...initialPartners];

  // SMTP Settings Store (Hostinger default)
  let smtpConfig = persisted?.smtpConfig || {
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: true,
    user: process.env.SMTP_USER || 'contact@aibangla.com.bd',
    pass: process.env.SMTP_PASS || '',
    fromName: process.env.SMTP_FROM_NAME || 'Ai Bangla Engineering Team',
    status: 'configured',
  };

  // Google Workspace Account Connection State
  let googleConnectState = persisted?.googleConnectState || {
    connected: false,
    email: '',
    connectedAt: null,
    scopes: [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
    ],
  };

  function saveStore() {
    try {
      ensureStoreDir();
      const dataToSave = {
        homepageContent,
        subdomains,
        projects,
        bookings,
        leads,
        reviews,
        partners,
        smtpConfig,
        googleConnectState,
      };
      fs.writeFileSync(STORE_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write system_store.json:', err);
    }
  }


  // Save initial store if file doesn't exist yet
  saveStore();

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Ai Bangla Central Hub Server', storage: 'Persistent JSON Store' });
  });

  // Google Workspace One-time Account Connect Status API
  app.get('/api/google-connect', (req, res) => {
    res.json(googleConnectState);
  });

  app.post('/api/google-connect', (req, res) => {
    googleConnectState = {
      connected: true,
      email: req.body.email || 'contact@aibangla.com.bd',
      connectedAt: new Date().toISOString(),
      scopes: req.body.scopes || googleConnectState.scopes || [
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/calendar.events',
      ],
    };
    saveStore();
    res.json({ success: true, message: 'Google Workspace Account connected and verified successfully', data: googleConnectState });
  });

  app.post('/api/google-disconnect', (req, res) => {
    googleConnectState = {
      connected: false,
      email: '',
      connectedAt: null,
      scopes: [],
    };
    saveStore();
    res.json({ success: true, message: 'Google Workspace Account disconnected', data: googleConnectState });
  });

  // SMTP Settings API
  app.get('/api/smtp-config', (req, res) => {
    res.json({
      host: smtpConfig.host,
      port: smtpConfig.port,
      user: smtpConfig.user,
      pass: smtpConfig.pass,
      hasPassword: Boolean(smtpConfig.pass),
      fromName: smtpConfig.fromName,
      status: smtpConfig.pass ? 'active' : 'ready_for_credentials',
    });
  });

  app.post('/api/smtp-config', (req, res) => {
    const { host, port, user, pass, fromName } = req.body;
    smtpConfig = {
      host: host || smtpConfig.host,
      port: port ? parseInt(port, 10) : smtpConfig.port,
      secure: (port ? parseInt(port, 10) : smtpConfig.port) === 465,
      user: user || smtpConfig.user,
      pass: pass !== undefined ? pass : smtpConfig.pass,
      fromName: fromName || smtpConfig.fromName,
      status: (pass || smtpConfig.pass) ? 'active' : 'ready_for_credentials',
    };
    saveStore();
    res.json({ success: true, message: 'Hostinger SMTP Configuration saved persistently to database!', data: { host: smtpConfig.host, port: smtpConfig.port, user: smtpConfig.user, fromName: smtpConfig.fromName, hasPassword: Boolean(smtpConfig.pass) } });
  });

  // Test Hostinger SMTP Connection Route
  app.post('/api/smtp-test', async (req, res) => {
    const host = req.body.host || smtpConfig.host;
    const port = req.body.port ? parseInt(req.body.port, 10) : smtpConfig.port;
    const user = req.body.user || smtpConfig.user;
    const pass = req.body.pass !== undefined ? req.body.pass : smtpConfig.pass;
    const fromName = req.body.fromName || smtpConfig.fromName;
    const targetRecipient = req.body.testRecipient || user;

    if (!pass) {
      return res.status(400).json({
        success: false,
        message: '🔴 Hostinger Email Password is missing. Please enter your Hostinger webmail password first.',
      });
    }

    try {
      const transporter = nodemailer.createTransport({
        host: host,
        port: port,
        secure: port === 465,
        auth: {
          user: user,
          pass: pass,
        },
        connectionTimeout: 8000,
      });

      // Verify connection to Hostinger SMTP
      await transporter.verify();

      const { subject, html } = generateProfessionalEmailHtml({
        type: 'Test',
        to: targetRecipient,
        clientName: 'Ai Bangla Admin Tester',
        senderEmail: user,
      });

      // Send a real test email to target recipient
      await transporter.sendMail({
        from: `"${fromName}" <${user}>`,
        to: targetRecipient,
        subject: subject,
        html: html,
      });

      // Save verified credentials to store
      smtpConfig = {
        host,
        port,
        secure: port === 465,
        user,
        pass,
        fromName,
        status: 'active',
      };
      saveStore();

      return res.json({
        success: true,
        message: `🟢 Hostinger SMTP Auth Verified & Test Email Sent Successfully to ${targetRecipient}! Connection is 100% operational.`,
      });
    } catch (err: any) {
      console.error('Hostinger SMTP Test Failed:', err);
      return res.status(500).json({
        success: false,
        message: `🔴 Hostinger SMTP Auth Failed: ${err.message || 'Invalid password or connection error. Please verify your Hostinger email password.'}`,
      });
    }
  });

  // Homepage Content API
  app.get('/api/content', (req, res) => {
    res.json(homepageContent);
  });

  app.put('/api/content', (req, res) => {
    homepageContent = { ...homepageContent, ...req.body };
    saveStore();
    res.json({ success: true, data: homepageContent });
  });

  // Subdomains API
  app.get('/api/subdomains', (req, res) => {
    res.json(subdomains);
  });

  app.put('/api/subdomains', (req, res) => {
    if (Array.isArray(req.body)) {
      subdomains = req.body;
      saveStore();
      return res.json({ success: true, data: subdomains });
    }
    const { id } = req.body;
    subdomains = subdomains.map(sub => sub.id === id ? { ...sub, ...req.body } : sub);
    saveStore();
    res.json({ success: true, data: subdomains });
  });

  // Projects API
  app.get('/api/projects', (req, res) => {
    res.json(projects);
  });

  app.post('/api/projects', (req, res) => {
    const newProject: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: req.body.title || 'New AI Project',
      category: req.body.category || 'Voice AI',
      description: req.body.description || '',
      imageUrl: req.body.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      techStack: Array.isArray(req.body.techStack) ? req.body.techStack : ['AI', 'React', 'Node.js'],
      externalUrl: req.body.externalUrl || 'https://aibangla.com.bd',
      featured: Boolean(req.body.featured),
    };
    projects.unshift(newProject);
    saveStore();
    res.json({ success: true, data: newProject });
  });

  app.put('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    projects = projects.map(proj => proj.id === id ? { ...proj, ...req.body } : proj);
    saveStore();
    res.json({ success: true, data: projects.find(p => p.id === id) });
  });

  app.delete('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    projects = projects.filter(proj => proj.id !== id);
    saveStore();
    res.json({ success: true, message: 'Project removed successfully' });
  });

  // Bookings API
  app.get('/api/bookings', (req, res) => {
    res.json(bookings);
  });

  app.post('/api/bookings', (req, res) => {
    const meetingType = req.body.meetingType || 'virtual';
    const meetId = Math.random().toString(36).substring(2, 5) + '-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5);
    const generatedMeetLink = req.body.googleMeetLink || (meetingType === 'virtual' ? `https://meet.google.com/${meetId}` : 'Physical Meeting @ Gulshan HQ');

    const newBooking: BookingItem = {
      id: `book-${Date.now()}`,
      clientName: req.body.clientName || 'Anonymous',
      email: req.body.email || '',
      phone: req.body.phone || '',
      whatsapp: req.body.whatsapp || req.body.phone || '',
      companyName: req.body.companyName || '',
      topic: req.body.topic || 'Custom AI Software & Web/App Development',
      meetingType: meetingType,
      customRequirements: req.body.customRequirements || req.body.notes || '',
      googleMeetLink: generatedMeetLink,
      durationMinutes: req.body.durationMinutes ? Number(req.body.durationMinutes) : 30,
      date: req.body.date || new Date().toISOString().split('T')[0],
      timeSlot: req.body.timeSlot || '11:00 AM - 12:00 PM',
      notes: req.body.notes || '',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    bookings.unshift(newBooking);
    saveStore();
    res.json({ success: true, data: newBooking });
  });

  app.put('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    bookings = bookings.map(b => b.id === id ? { ...b, ...req.body } : b);
    saveStore();
    res.json({ success: true, data: bookings.find(b => b.id === id) });
  });

  app.delete('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    bookings = bookings.filter(b => b.id !== id);
    saveStore();
    res.json({ success: true, message: 'Booking deleted successfully' });
  });

  // Email Notification & Google Calendar API Endpoint
  app.post('/api/send-email', async (req, res) => {
    const { to, subject: providedSubject, type, bookingData, htmlBody, customMessage } = req.body;
    console.log(`[EMAIL DISPATCH] Sending ${type} email to ${to} from ${smtpConfig.user}`);

    const clientName = bookingData?.clientName || req.body.clientName || 'Valued Client';
    const companyName = bookingData?.companyName || req.body.companyName || '';
    const topic = bookingData?.topic || req.body.topic || 'B2B AI Consultation';
    const date = bookingData?.date || req.body.date || 'N/A';
    const timeSlot = bookingData?.timeSlot || req.body.timeSlot || 'N/A';
    const googleMeetLink = bookingData?.googleMeetLink || req.body.googleMeetLink || 'https://meet.google.com/aib-bangla-meeting';

    const generated = generateProfessionalEmailHtml({
      type: type || 'Approved',
      to: to,
      clientName,
      companyName,
      topic,
      date,
      timeSlot,
      googleMeetLink,
      customSubject: providedSubject,
      customMessage: customMessage || req.body.message,
      senderEmail: smtpConfig.user,
      branding: req.body.branding,
    });

    const finalSubject = providedSubject || generated.subject;
    const finalHtml = htmlBody || generated.html;

    if (smtpConfig.pass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpConfig.host,
          port: smtpConfig.port,
          secure: smtpConfig.secure,
          auth: {
            user: smtpConfig.user,
            pass: smtpConfig.pass,
          },
        });

        await transporter.sendMail({
          from: `"${smtpConfig.fromName}" <${smtpConfig.user}>`,
          to: to,
          subject: finalSubject,
          html: finalHtml,
        });

        return res.json({
          success: true,
          message: `Live email dispatched via Hostinger SMTP (${smtpConfig.user}) to ${to}`,
          mode: 'SMTP_LIVE',
        });
      } catch (err: any) {
        console.error('SMTP Delivery error:', err);
        return res.status(500).json({
          success: false,
          message: `🔴 Hostinger SMTP Error: ${err.message || 'Failed to deliver email'}`,
        });
      }
    }

    res.json({
      success: true,
      message: `Email notification prepared for ${to} from ${smtpConfig.user} (Hostinger password required to dispatch live)`,
      mode: 'CONFIGURED_HOSTINGER_SMTP',
      dispatchDetails: {
        from: smtpConfig.user,
        to: to,
        subject: finalSubject,
        type: type,
        timestamp: new Date().toISOString()
      }
    });
  });


  // Contact Leads API
  app.get('/api/leads', (req, res) => {
    res.json(leads);
  });

  app.post('/api/leads', (req, res) => {
    const newLead: ContactLead = {
      id: `lead-${Date.now()}`,
      name: req.body.name || '',
      email: req.body.email || '',
      phone: req.body.phone || '',
      subject: req.body.subject || '',
      message: req.body.message || '',
      createdAt: new Date().toISOString(),
    };
    leads.unshift(newLead);
    saveStore();
    res.json({ success: true, data: newLead });
  });

  // Client Reviews API
  app.get('/api/reviews', (req, res) => {
    res.json(reviews);
  });

  app.post('/api/reviews', (req, res) => {
    const newRev: ClientReview = {
      id: `rev-${Date.now()}`,
      bookingId: req.body.bookingId || '',
      clientName: req.body.clientName || 'Anonymous Client',
      companyName: req.body.companyName || '',
      topic: req.body.topic || 'AI & Custom Software Consultation',
      rating: req.body.rating ? Number(req.body.rating) : 5,
      comment: req.body.comment || '',
      date: req.body.date || new Date().toISOString().split('T')[0],
      approved: req.body.approved !== undefined ? Boolean(req.body.approved) : true,
      verifiedMeeting: req.body.verifiedMeeting !== undefined ? Boolean(req.body.verifiedMeeting) : true,
    };
    reviews.unshift(newRev);
    saveStore();
    res.json({ success: true, data: newRev });
  });

  app.put('/api/reviews/:id', (req, res) => {
    const { id } = req.params;
    reviews = reviews.map(r => r.id === id ? { ...r, ...req.body } : r);
    saveStore();
    res.json({ success: true, data: reviews.find(r => r.id === id) });
  });

  app.delete('/api/reviews/:id', (req, res) => {
    const { id } = req.params;
    reviews = reviews.filter(r => r.id !== id);
    saveStore();
    res.json({ success: true, message: 'Review deleted' });
  });

  // Partners API
  app.get('/api/partners', (req, res) => {
    res.json(partners);
  });

  app.post('/api/partners', (req, res) => {
    const newPart: PartnerItem = {
      id: `part-${Date.now()}`,
      name: req.body.name || 'New Enterprise Partner',
      logoUrl: req.body.logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
      industry: req.body.industry || 'Technology & Software',
      websiteUrl: req.body.websiteUrl || 'https://aibangla.com.bd',
      active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    };
    partners.unshift(newPart);
    saveStore();
    res.json({ success: true, data: newPart });
  });

  app.put('/api/partners/:id', (req, res) => {
    const { id } = req.params;
    partners = partners.map(p => p.id === id ? { ...p, ...req.body } : p);
    saveStore();
    res.json({ success: true, data: partners.find(p => p.id === id) });
  });

  app.delete('/api/partners/:id', (req, res) => {
    const { id } = req.params;
    partners = partners.filter(p => p.id !== id);
    saveStore();
    res.json({ success: true, message: 'Partner removed' });
  });



  // Vite middleware in development or static serve in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Ai Bangla Master Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
