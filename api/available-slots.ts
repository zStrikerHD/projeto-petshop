import type { VercelRequest, VercelResponse } from '@vercel/node';
import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/calendar.readonly'];

function getAuth() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}');
  return new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { date } = req.query;
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ error: 'Date parameter required (YYYY-MM-DD)' });
  }

  try {
    const auth = getAuth();
    const calendar = google.calendar({ version: 'v3', auth });
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

    const dayStart = new Date(`${date}T00:00:00-03:00`);
    const dayEnd = new Date(`${date}T23:59:59-03:00`);

    const eventsRes = await calendar.events.list({
      calendarId,
      timeMin: dayStart.toISOString(),
      timeMax: dayEnd.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = eventsRes.data.items || [];
    const bookedTimes = new Set<string>();

    events.forEach(event => {
      if (event.start?.dateTime) {
        const startHour = new Date(event.start.dateTime).getHours();
        bookedTimes.add(`${String(startHour).padStart(2, '0')}:00`);
      }
    });

    // Business hours
    const dayOfWeek = dayStart.getDay();
    const hours: Record<number, { start: number; end: number } | null> = {
      0: null, 1: { start: 8, end: 18 }, 2: { start: 8, end: 18 },
      3: { start: 8, end: 18 }, 4: { start: 8, end: 18 },
      5: { start: 8, end: 18 }, 6: { start: 8, end: 14 },
    };

    const dayHours = hours[dayOfWeek];
    if (!dayHours) {
      return res.status(200).json({ slots: [] });
    }

    const slots = [];
    for (let h = dayHours.start; h < dayHours.end; h++) {
      const time = `${String(h).padStart(2, '0')}:00`;
      slots.push({ time, available: !bookedTimes.has(time) });
    }

    res.status(200).json({ slots });
  } catch (error) {
    console.error('Calendar API error:', error);
    res.status(500).json({ error: 'Failed to fetch available slots' });
  }
}
