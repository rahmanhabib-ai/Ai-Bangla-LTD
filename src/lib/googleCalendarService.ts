import { BookingItem } from '../types';

export interface CalendarEventResult {
  success: boolean;
  eventId?: string;
  meetLink?: string;
  htmlLink?: string;
  error?: string;
}

/**
 * Parses booking date and timeSlot into ISO 8601 strings with Asia/Dhaka (+06:00) timezone offset.
 */
export function parseBookingStartEndTimes(dateStr: string, timeSlotStr: string, durationMinutes = 30): { startIso: string; endIso: string } {
  try {
    // Expected format: YYYY-MM-DD
    const [year, month, day] = dateStr.split('-').map(n => parseInt(n, 10));

    // Time slot e.g. "10:00 AM - 10:30 AM" or "02:30 PM"
    const startPart = timeSlotStr.split('-')[0].trim().toUpperCase();
    const isPm = startPart.includes('PM');
    const isAm = startPart.includes('AM');

    const cleanTime = startPart.replace(/(AM|PM)/g, '').trim();
    const timeComponents = cleanTime.split(':');
    let hours = parseInt(timeComponents[0], 10) || 10;
    const minutes = parseInt(timeComponents[1], 10) || 0;

    if (isPm && hours < 12) {
      hours += 12;
    } else if (isAm && hours === 12) {
      hours = 0;
    }

    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

    const startIso = `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00+06:00`;

    // Calculate end time
    let totalMinutes = hours * 60 + minutes + durationMinutes;
    let endHours = Math.floor(totalMinutes / 60);
    let endMins = totalMinutes % 60;
    let endDay = day;

    if (endHours >= 24) {
      endHours = endHours % 24;
      endDay += 1;
    }

    const endIso = `${year}-${pad(month)}-${pad(endDay)}T${pad(endHours)}:${pad(endMins)}:00+06:00`;

    return { startIso, endIso };
  } catch (err) {
    console.error('Error parsing booking times:', err);
    // Fallback
    return {
      startIso: `${dateStr}T10:00:00+06:00`,
      endIso: `${dateStr}T10:30:00+06:00`
    };
  }
}

/**
 * Automates Google Calendar Event creation with a Google Meet video conference link
 * and syncs directly to the client's Google Calendar.
 */
export async function createGoogleCalendarEvent(
  booking: BookingItem,
  accessToken: string
): Promise<CalendarEventResult> {
  if (!accessToken) {
    return { success: false, error: 'Google OAuth Access Token is required to sync calendar.' };
  }

  const { startIso, endIso } = parseBookingStartEndTimes(
    booking.date,
    booking.timeSlot,
    booking.durationMinutes || 30
  );

  const eventPayload = {
    summary: `Ai Bangla Consultation: ${booking.topic || 'Custom AI Software Development'}`,
    description: `🚀 Enterprise AI Consultation Session\n\n` +
      `📌 Client Name: ${booking.clientName}\n` +
      `🏢 Company: ${booking.companyName || 'N/A'}\n` +
      `💬 WhatsApp / Contact: ${booking.whatsapp || booking.phone || 'N/A'}\n` +
      `📧 Email: ${booking.email}\n` +
      `📋 Requirements: ${booking.customRequirements || booking.notes || 'N/A'}\n\n` +
      `Organized by Ai Bangla - Sovereign AI & Web Automation Platform`,
    start: {
      dateTime: startIso,
      timeZone: 'Asia/Dhaka',
    },
    end: {
      dateTime: endIso,
      timeZone: 'Asia/Dhaka',
    },
    attendees: [
      { email: booking.email, displayName: booking.clientName },
      { email: 'contact@aibangla.com.bd', displayName: 'Ai Bangla Team' },
    ],
    conferenceData: {
      createRequest: {
        requestId: `meet-aibangla-${booking.id}-${Date.now()}`,
        conferenceSolutionKey: {
          type: 'hangoutsMeet',
        },
      },
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 30 },
      ],
    },
  };

  try {
    // Query parameter conferenceDataVersion=1 is MANDATORY for Google Meet link generation
    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      }
    );

    if (!response.ok) {
      const errData = await response.json();
      console.error('Google Calendar API Error:', errData);
      return {
        success: false,
        error: errData?.error?.message || `Google Calendar API returned status ${response.status}`,
      };
    }

    const data = await response.json();

    // Extract Google Meet Link
    let meetLink = data.hangoutLink;
    if (!meetLink && data.conferenceData?.entryPoints) {
      const videoEntryPoint = data.conferenceData.entryPoints.find((ep: any) => ep.entryPointType === 'video');
      if (videoEntryPoint) {
        meetLink = videoEntryPoint.uri;
      }
    }

    return {
      success: true,
      eventId: data.id,
      meetLink: meetLink || 'https://meet.google.com/aibangla-consultation',
      htmlLink: data.htmlLink,
    };
  } catch (err: any) {
    console.error('Failed to create Google Calendar Event:', err);
    return {
      success: false,
      error: err.message || 'Network error connecting to Google Calendar API',
    };
  }
}
