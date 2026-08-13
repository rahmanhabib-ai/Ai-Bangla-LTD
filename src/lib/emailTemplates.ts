export interface CustomEmailBranding {
  brandName?: string;
  tagline?: string;
  logoUrl?: string;
  senderName?: string;
  senderEmail?: string;
  websiteUrl?: string;
  address?: string;
  customSignature?: string;
  footerText?: string;
}

export interface EmailTemplateParams {
  type: 'Approved' | 'Rescheduled' | 'Cancelled' | 'Feedback' | 'Completed' | 'Test' | 'Custom' | 'Marketing';
  to?: string;
  clientName?: string;
  companyName?: string;
  topic?: string;
  date?: string;
  timeSlot?: string;
  googleMeetLink?: string;
  customSubject?: string;
  customMessage?: string;
  senderEmail?: string;
  fromName?: string;
  branding?: CustomEmailBranding;
  bookingData?: {
    email?: string;
    clientName?: string;
    companyName?: string;
    topic?: string;
    date?: string;
    timeSlot?: string;
    googleMeetLink?: string;
  };
}

export function generateProfessionalEmailHtml(params: EmailTemplateParams): { subject: string; html: string } {
  const b = params.bookingData || {};
  const type = params.type;
  const branding = params.branding || {};

  const brandName = branding.brandName || 'Ai Bangla';
  const tagline = branding.tagline || 'Enterprise AI Solutions & Software Engineering';
  const logoUrl = branding.logoUrl || '';
  const senderEmail = params.senderEmail || branding.senderEmail || 'contact@aibangla.com.bd';
  const fromName = params.fromName || branding.senderName || 'Ai Bangla Engineering Team';
  const websiteUrl = branding.websiteUrl || 'https://aibangla.com.bd';
  const address = branding.address || 'Gulshan Avenue, Dhaka 1212, Bangladesh';
  const footerText = branding.footerText || `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

  const to = params.to || b.email || 'client@example.com';
  const clientName = params.clientName || b.clientName || 'Valued Client';
  const companyName = params.companyName || b.companyName || '';
  const topic = params.topic || b.topic || 'Custom AI Software & Web Development';
  const date = params.date || b.date || 'TBD';
  const timeSlot = params.timeSlot || b.timeSlot || 'TBD';
  const googleMeetLink = params.googleMeetLink || b.googleMeetLink || 'https://meet.google.com/aib-bangla-meeting';
  const customSubject = params.customSubject;
  const customMessage = params.customMessage;

  let badgeColor = '#06b6d4';
  let badgeBg = '#083344';
  let badgeText = '🟢 OFFICIAL NOTIFICATION';
  let subject = customSubject || `[Notice] Message from ${brandName}`;

  if (type === 'Approved') {
    badgeColor = '#10b981';
    badgeBg = '#064e3b';
    badgeText = '🟢 BOOKING CONFIRMED';
    subject = customSubject || `[Confirmed] B2B AI Consultation with ${brandName} - ${date}`;
  } else if (type === 'Rescheduled') {
    badgeColor = '#f59e0b';
    badgeBg = '#451a03';
    badgeText = '🔄 SCHEDULE UPDATED';
    subject = customSubject || `[Updated Schedule] B2B AI Consultation Rescheduled - ${date}`;
  } else if (type === 'Cancelled') {
    badgeColor = '#f43f5e';
    badgeBg = '#4c0519';
    badgeText = '🔴 BOOKING CANCELLED';
    subject = customSubject || `Booking Status Update - ${brandName} Consultation`;
  } else if (type === 'Feedback' || type === 'Completed') {
    badgeColor = '#a855f7';
    badgeBg = '#3b0764';
    badgeText = '⭐ CONSULTATION COMPLETED';
    subject = customSubject || `Thank You for Consulting with ${brandName} - Share Your Feedback`;
  } else if (type === 'Test') {
    badgeColor = '#06b6d4';
    badgeBg = '#083344';
    badgeText = '🧪 SMTP CONNECTION TEST';
    subject = customSubject || `🧪 SMTP Connection Test - ${brandName}`;
  } else if (type === 'Custom') {
    badgeColor = '#3b82f6';
    badgeBg = '#1e3a8a';
    badgeText = '📩 DIRECT MESSAGE';
    subject = customSubject || `Message from ${brandName} Support`;
  } else if (type === 'Marketing') {
    badgeColor = '#ec4899';
    badgeBg = '#831843';
    badgeText = '🚀 SPECIAL ANNOUNCEMENT';
    subject = customSubject || `Exclusive Update & Services from ${brandName}`;
  }

  const cleanWebDisplay = websiteUrl.replace(/^https?:\/\//, '');

  const signatureBlock = `
    <div style="margin-top: 36px; border-top: 2px solid #06b6d4; padding-top: 20px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="vertical-align: top; width: 52px;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #020617; border: 1.5px solid #38bdf8; text-align: center; line-height: 48px;">
              <span style="font-size: 14px; font-weight: 900; color: #ec4899;">এআই</span>
            </div>
          </td>
          <td style="vertical-align: top; padding-left: 14px;">
            <div style="margin: 0; padding: 0;">
              <span style="font-size: 15px; font-weight: 800; color: #ffffff;">${fromName}</span>
              <span style="display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 6px; background-color: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.4); color: #38bdf8; font-size: 10px; font-weight: 800;">
                এআই Bangla Official
              </span>
            </div>
            <p style="margin: 2px 0 0 0; font-size: 12px; color: #a855f7; font-weight: 700;">
              ${brandName} • ${tagline}
            </p>
            <p style="margin: 6px 0 0 0; font-size: 11px; color: #9ca3af; font-family: monospace;">
              🌐 <a href="${websiteUrl}" style="color: #38bdf8; text-decoration: none; font-weight: 600;">${cleanWebDisplay}</a> &nbsp;|&nbsp; 
              ✉️ <a href="mailto:${senderEmail}" style="color: #38bdf8; text-decoration: none;">${senderEmail}</a>
            </p>
            <p style="margin: 3px 0 0 0; font-size: 11px; color: #6b7280; font-family: monospace;">
              📍 ${address} &nbsp;|&nbsp; 🛡️ Powered by Ai Bangla Engine
            </p>
          </td>
        </tr>
      </table>
      ${branding.customSignature ? `
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed #1f2937; color: #cbd5e1; font-size: 13px;">
          ${branding.customSignature}
        </div>
      ` : ''}
    </div>
  `;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #030712; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f3f4f6;">
  <div style="max-width: 620px; margin: 30px auto; background-color: #0b0f19; border: 1px solid #1f2937; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.8);">
    
    <!-- Top Header -->
    <div style="background: linear-gradient(135deg, #0f172a 0%, #030712 100%); padding: 28px 32px; border-bottom: 1px solid #1f2937; text-align: center; position: relative;">
      <div style="display: inline-block; padding: 6px 16px; border-radius: 9999px; background-color: ${badgeBg}; border: 1px solid ${badgeColor}; color: ${badgeColor}; font-size: 11px; font-weight: 800; letter-spacing: 1px; margin-bottom: 12px; text-transform: uppercase;">
        ${badgeText}
      </div>
      <h1 style="margin: 0; font-size: 26px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
        ${logoUrl ? `
          <img src="${logoUrl}" alt="${brandName}" style="height: 36px; width: auto; vertical-align: middle; border-radius: 8px;" />
        ` : `
          <span style="display: inline-block; padding: 3px 8px; font-size: 14px; font-weight: 900; border-radius: 6px; background: linear-gradient(90deg, rgba(168,85,247,0.3), rgba(236,72,153,0.3)); border: 1px solid rgba(216,180,254,0.6); color: #f472b6; vertical-align: middle;">
            এআই
          </span>
          <span style="font-weight: 900; font-size: 26px; background: linear-gradient(90deg, #38bdf8, #818cf8, #22d3ee); -webkit-background-clip: text; color: #38bdf8; vertical-align: middle;">
            Bangla
          </span>
        `}
      </h1>
      <p style="margin: 6px 0 0 0; font-size: 12px; color: #9ca3af; font-weight: 500;">
        ${tagline}
      </p>
    </div>

    <!-- Main Content Body -->
    <div style="padding: 32px; color: #e5e7eb; font-size: 15px; line-height: 1.6;">
      <p style="margin-top: 0; font-size: 16px;">Dear <strong style="color: #ffffff;">${clientName}</strong>${companyName ? ` (${companyName})` : ''},</p>
      
      ${type === 'Test' ? `
        <p style="color: #cbd5e1;">This is an official test email dispatched via Hostinger SMTP server (<strong>${senderEmail}</strong>) to verify mail delivery capabilities.</p>
        <div style="background-color: #030712; border: 1px solid #06b6d4; padding: 20px; border-radius: 14px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #06b6d4; font-size: 15px;">🟢 SMTP Delivery Operational</h3>
          <ul style="margin: 10px 0 0 0; padding-left: 20px; color: #9ca3af; font-size: 13px; line-height: 1.8;">
            <li><strong>Sender Account:</strong> ${senderEmail}</li>
            <li><strong>Test Recipient:</strong> ${to}</li>
            <li><strong>Timestamp:</strong> ${new Date().toLocaleString()}</li>
          </ul>
        </div>
      ` : ''}

      ${type === 'Approved' ? `
        <p style="color: #cbd5e1;">We are pleased to confirm your upcoming consultation session with our senior engineering team. Here are your meeting details:</p>
      ` : ''}

      ${type === 'Rescheduled' ? `
        <p style="color: #cbd5e1;">Your consultation meeting schedule has been successfully updated. Please review the new time slot below:</p>
      ` : ''}

      ${type === 'Cancelled' ? `
        <p style="color: #fca5a5;">Your scheduled consultation session for <strong style="color: #ffffff;">${date} (${timeSlot})</strong> has been cancelled. If you wish to reschedule or discuss further, please feel free to reach out to us directly or re-book on our portal.</p>
      ` : ''}

      ${type === 'Completed' || type === 'Feedback' ? `
        <p style="color: #cbd5e1;">Thank you for attending today's session regarding <strong style="color: #ffffff;">${topic}</strong>.</p>
        <p style="color: #cbd5e1;">We hope the discussion was valuable for your business. Please click the button below to leave your feedback and rate our service:</p>
        <div style="margin: 28px 0; text-align: center;">
          <a href="${websiteUrl}/?review=true&name=${encodeURIComponent(clientName)}&company=${encodeURIComponent(companyName)}&topic=${encodeURIComponent(topic)}#reviews" 
             target="_blank" 
             style="display: inline-block; background: linear-gradient(135deg, #a855f7, #6366f1); color: #ffffff; font-weight: 800; font-size: 15px; padding: 14px 28px; border-radius: 12px; text-decoration: none; box-shadow: 0 10px 20px rgba(168, 85, 247, 0.4);">
            ⭐ Share Your Feedback & Review / মতামত দিন
          </a>
        </div>
      ` : ''}

      ${(type === 'Custom' || type === 'Marketing') && customMessage ? `
        <div style="color: #e5e7eb; font-size: 15px; line-height: 1.7; white-space: pre-line;">
          ${customMessage}
        </div>
      ` : ''}

      ${type !== 'Cancelled' && type !== 'Test' && type !== 'Custom' && type !== 'Marketing' ? `
        <!-- Meeting Info Box -->
        <div style="background-color: #030712; border: 1px solid #1f2937; border-radius: 16px; padding: 24px; margin: 24px 0;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #9ca3af; width: 110px;">Topic:</td>
              <td style="padding: 8px 0; color: #ffffff; font-weight: 600;">${topic}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">📅 Date:</td>
              <td style="padding: 8px 0; color: #ffffff; font-weight: 600;">${date}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">⏰ Time Slot:</td>
              <td style="padding: 8px 0; color: #38bdf8; font-weight: 700;">${timeSlot}</td>
            </tr>
          </table>

          ${googleMeetLink && googleMeetLink !== 'N/A' && !googleMeetLink.includes('Physical Meeting') ? `
            <div style="margin-top: 20px; text-align: center;">
              <a href="${googleMeetLink}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #06b6d4, #2563eb); color: #ffffff; font-weight: 800; font-size: 14px; padding: 14px 28px; border-radius: 12px; text-decoration: none; box-shadow: 0 10px 20px rgba(6, 182, 212, 0.3);">
                📹 Join Google Meet Video Call
              </a>
              <p style="margin: 8px 0 0 0; font-size: 11px; color: #6b7280;">Link: <a href="${googleMeetLink}" style="color: #38bdf8; text-decoration: underline;">${googleMeetLink}</a></p>
            </div>
          ` : `
            <div style="margin-top: 16px; padding: 10px; background-color: #111827; border-radius: 8px; text-align: center; color: #10b981; font-size: 13px; font-weight: 600;">
              📍 Meeting Location: Gulshan HQ Office, Dhaka
            </div>
          `}
        </div>
      ` : ''}

      <p style="margin-top: 28px; color: #9ca3af; font-size: 14px;">
        If you have any questions, feel free to reply directly to this email or contact us at <a href="mailto:${senderEmail}" style="color: #06b6d4; text-decoration: none;">${senderEmail}</a>.
      </p>

      <!-- Signature -->
      ${signatureBlock}

    </div>

    <!-- Footer -->
    <div style="background-color: #030712; padding: 18px 32px; border-top: 1px solid #1f2937; text-align: center; font-size: 11px; color: #6b7280;">
      ${footerText}
    </div>

  </div>
</body>
</html>
  `;

  return { subject, html };
}
