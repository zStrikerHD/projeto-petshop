import type { TimeSlot, BookingData } from '../types';

const BUSINESS_HOURS = {
  0: null,                          // Domingo - fechado
  1: { start: 8, end: 18 },        // Segunda
  2: { start: 8, end: 18 },        // Terça
  3: { start: 8, end: 18 },        // Quarta
  4: { start: 8, end: 18 },        // Quinta
  5: { start: 8, end: 18 },        // Sexta
  6: { start: 8, end: 14 },        // Sábado
};

function generateMockSlots(dateStr: string): TimeSlot[] {
  const date = new Date(dateStr + 'T12:00:00');
  const dayOfWeek = date.getDay() as keyof typeof BUSINESS_HOURS;
  const hours = BUSINESS_HOURS[dayOfWeek];

  if (!hours) return [];

  const slots: TimeSlot[] = [];
  // Use the date string to generate deterministic "booked" slots
  const hash = dateStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

  for (let h = hours.start; h < hours.end; h++) {
    const isBooked = (hash + h) % 4 === 0; // ~25% slots booked
    slots.push({
      time: `${String(h).padStart(2, '0')}:00`,
      available: !isBooked,
    });
  }

  return slots;
}

export async function getAvailableSlots(date: string): Promise<TimeSlot[]> {
  try {
    const response = await fetch(`/api/available-slots?date=${date}`);
    if (!response.ok) throw new Error('API error');
    const data = await response.json();
    return data.slots;
  } catch {
    // Fallback to mock data in development or if API not configured
    console.info('Using mock data for available slots');
    return generateMockSlots(date);
  }
}

export async function createBooking(booking: BookingData): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    if (!response.ok) throw new Error('API error');
    return await response.json();
  } catch {
    // Mock success in development
    console.info('Using mock booking confirmation');
    return {
      success: true,
      message: 'Agendamento realizado com sucesso! (Modo demonstração)',
    };
  }
}

export function isDateAvailable(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) return false;

  const dayOfWeek = date.getDay() as keyof typeof BUSINESS_HOURS;
  return BUSINESS_HOURS[dayOfWeek] !== null;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatPrice(price: number): string {
  return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
