import type { TimeSlot, BookingData } from '../types';
import { APPS_SCRIPT_URL } from '../config';

const BUSINESS_HOURS = {
  0: null,
  1: { start: 8, end: 18 },
  2: { start: 8, end: 18 },
  3: { start: 8, end: 18 },
  4: { start: 8, end: 18 },
  5: { start: 8, end: 18 },
  6: { start: 8, end: 14 },
};

function buildSlots(dateStr: string, bookedTimes: string[]): TimeSlot[] {
  const date = new Date(dateStr + 'T12:00:00');
  const dayOfWeek = date.getDay() as keyof typeof BUSINESS_HOURS;
  const hours = BUSINESS_HOURS[dayOfWeek];
  if (!hours) return [];

  const slots: TimeSlot[] = [];
  for (let h = hours.start; h < hours.end; h++) {
    const time = `${String(h).padStart(2, '0')}:00`;
    slots.push({ time, available: !bookedTimes.includes(time) });
  }
  return slots;
}

function mockSlots(dateStr: string): TimeSlot[] {
  const hash = dateStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const date = new Date(dateStr + 'T12:00:00');
  const dayOfWeek = date.getDay() as keyof typeof BUSINESS_HOURS;
  const hours = BUSINESS_HOURS[dayOfWeek];
  if (!hours) return [];
  const slots: TimeSlot[] = [];
  for (let h = hours.start; h < hours.end; h++) {
    slots.push({
      time: `${String(h).padStart(2, '0')}:00`,
      available: (hash + h) % 4 !== 0,
    });
  }
  return slots;
}

export async function getAvailableSlots(date: string): Promise<TimeSlot[]> {
  if (!APPS_SCRIPT_URL) return mockSlots(date);

  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?date=${date}`, { redirect: 'follow' });
    const data = await res.json();
    return buildSlots(date, data.bookedTimes ?? []);
  } catch {
    return mockSlots(date);
  }
}

export async function createBooking(booking: BookingData): Promise<void> {
  if (!APPS_SCRIPT_URL) return;

  fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(booking),
  }).catch(console.error);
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
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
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
