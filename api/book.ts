import type { VercelRequest, VercelResponse } from '@vercel/node';
import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

function getAuth() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}');
  return new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    ownerName, phone, email, petName, petBreed, petSize,
    observations, packageName, date, time, price, duration,
  } = req.body;

  if (!ownerName || !phone || !petName || !date || !time || !packageName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const auth = getAuth();
    const calendar = google.calendar({ version: 'v3', auth });
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

    const [hour, minute] = time.split(':').map(Number);
    const startDate = new Date(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00-03:00`);
    const endDate = new Date(startDate.getTime() + (duration || 60) * 60000);

    const description = [
      `📦 Pacote: ${packageName}`,
      `💰 Valor: R$ ${price}`,
      `👤 Tutor: ${ownerName}`,
      `📞 Telefone: ${phone}`,
      email ? `📧 Email: ${email}` : '',
      `🐾 Pet: ${petName}`,
      petBreed ? `🏷️ Raça: ${petBreed}` : '',
      `📏 Porte: ${petSize}`,
      observations ? `📝 Obs: ${observations}` : '',
    ].filter(Boolean).join('\n');

    await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: `🐾 ${packageName} - ${petName} (${ownerName})`,
        description,
        start: { dateTime: startDate.toISOString(), timeZone: 'America/Sao_Paulo' },
        end: { dateTime: endDate.toISOString(), timeZone: 'America/Sao_Paulo' },
        colorId: '6', // orange
      },
    });

    res.status(200).json({
      success: true,
      message: 'Agendamento realizado com sucesso!',
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
}
