export interface PackageVariant {
  label: string;
  price: number;
}

export interface Package {
  id: string;
  name: string;
  price: number;         // preço base / a partir de
  priceLabel?: string;   // ex: "/mês", "a partir de" — padrão: "/sessão"
  duration: number;      // em minutos
  description: string;
  features: string[];
  icon: string;
  popular?: boolean;
  variants?: PackageVariant[];
  color?: string;        // cor do cabeçalho na página de preços
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface BookingFormData {
  ownerName: string;
  phone: string;
  email: string;
  petName: string;
  petBreed: string;
  observations: string;
}

export interface BookingData extends BookingFormData {
  packageId: string;
  packageName: string;
  variantLabel?: string;
  date: string;
  time: string;
  price: number;
  duration: number;
}

export type BookingStep = 'variant' | 'date' | 'time' | 'form' | 'confirmation';
