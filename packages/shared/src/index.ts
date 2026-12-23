export type Locale = 'th' | 'en';
export type LocalizedText = Record<Locale, string>;
export type CruiseCategory = 'dinner' | 'sunset' | 'private';
export interface Boat {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  active: boolean;
  category: CruiseCategory;
  images: string[];
  imageAlt: string;
  pier: string;
  boardingInstructions: string;
  durationMinutes: number;
  capacity: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  amenities: string[];
  menu: string[];
  inclusions: string[];
  bookingTerms: string[];
  cancellationTerms: string[];
  packageIds: string[];
}
export interface CruisePackage {
  id: string;
  boatId: string;
  name: string;
  adultPrice: number;
  childPrice: number;
  infantPrice: number;
  cakeEnabled: boolean;
  cakePrice: number;
  active: boolean;
}
export interface ScheduleTemplate {
  id: string;
  boatId: string;
  packageId: string;
  label: string;
  departure: string;
  arrival: string;
  capacity: number;
  weekdays: number[];
}
export interface PriceOverride {
  id: string;
  scheduleId: string;
  date: string;
  adultPrice: number;
  childPrice: number;
  infantPrice: number;
  capacity?: number;
  closed?: boolean;
}
export interface Sailing {
  id: string;
  boatId: string;
  scheduleId: string;
  packageId: string;
  date: string;
  label: string;
  departure: string;
  arrival: string;
  capacity: number;
  availableSeats: number;
  adultPrice: number;
  childPrice: number;
  infantPrice: number;
  cakeEnabled: boolean;
  cakePrice: number;
  status: 'available' | 'limited' | 'sold_out' | 'closed';
}
export interface Promotion {
  id: string;
  title: string;
  description: string;
  eyebrow: string;
  active: boolean;
  startsOn: string;
  endsOn: string;
  boatIds: string[];
  image: string;
  cta: string;
}
export interface SiteContent {
  brand: string;
  hero: { eyebrow: string; title: string[]; description: string; image: string; imageAlt: string };
  featuredBoatIds: string[];
  contact: { phone: string; email: string; line: string; hours: string };
  faqs: { id: string; question: string; answer: string }[];
  terms: string[];
  bookingHorizonDays: number;
}
export interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
}
export interface BookingContact {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  lineId?: string;
}
export interface BookingRequest {
  sailingId: string;
  passengers: PassengerCounts;
  contact: BookingContact;
  cakeCount: number;
  cakeMessage: string;
  specialRequests: string;
}
export interface PriceQuote {
  adultSubtotal: number;
  childSubtotal: number;
  infantSubtotal: number;
  cakeSubtotal: number;
  total: number;
  currency: 'THB';
}
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired';
export interface Booking {
  id: string;
  reference: string;
  request: BookingRequest;
  boat: Boat;
  sailing: Sailing;
  quote: PriceQuote;
  paymentStatus: PaymentStatus;
  status: 'held' | 'confirmed' | 'cancelled';
  createdAt: string;
  holdExpiresAt: string;
  paymentMethod?: 'promptpay' | 'card';
}
export interface CatalogBoat extends Boat {
  startingPrice: number;
  departureTimes: string[];
}
export interface BookingService {
  getContent(): Promise<SiteContent>;
  getPromotions(): Promise<Promotion[]>;
  getBoats(): Promise<CatalogBoat[]>;
  getBoat(id: string): Promise<CatalogBoat>;
  getSailings(boatId: string, date: string): Promise<Sailing[]>;
  createBooking(request: BookingRequest): Promise<Booking>;
  getBooking(id: string): Promise<Booking>;
  findBooking(reference: string, email: string): Promise<Booking>;
  payBooking(
    id: string,
    method: 'promptpay' | 'card',
    result: 'pending' | 'success' | 'failed',
  ): Promise<Booking>;
  cancelHold(id: string): Promise<void>;
}
export type {
  AdminBooking,
  AdminSailing,
  AdminSnapshot,
  AdminFilters,
  AdminService,
  AdminPaymentStatus,
} from './admin';
