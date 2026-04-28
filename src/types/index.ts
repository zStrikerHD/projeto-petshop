export interface Package {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  description: string;
  features: string[];
  icon: string;
  popular?: boolean;
}

export interface TimeSlot {
  time: string;        // "HH:MM"
  available: boolean;
}

export interface BookingFormData {
  ownerName: string;
  phone: string;
  email: string;
  petName: string;
  petBreed: string;
  petSize: 'pequeno' | 'medio' | 'grande';
  observations: string;
}

export interface BookingData extends BookingFormData {
  packageId: string;
  packageName: string;
  date: string;       // "YYYY-MM-DD"
  time: string;       // "HH:MM"
  price: number;
  duration: number;
}

export type BookingStep = 'package' | 'date' | 'time' | 'form' | 'confirmation';
