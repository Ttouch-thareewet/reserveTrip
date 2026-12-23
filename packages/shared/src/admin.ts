import type { Boat, BookingContact, PassengerCounts } from './index';
export type AdminPaymentStatus = 'paid' | 'pending' | 'failed' | 'expired' | 'cancelled';
export interface AdminBooking {
  id: string;
  reference: string;
  boatId: string;
  sailingId: string;
  date: string;
  contact: BookingContact;
  passengers: PassengerCounts;
  cakeCount: number;
  cakeMessage: string;
  specialRequests: string;
  amount: number;
  paymentStatus: AdminPaymentStatus;
  paymentMethod: 'promptpay' | 'card' | 'bank_transfer';
  source: 'website' | 'line' | 'phone';
  createdAt: string;
  holdExpiresAt: string | null;
  paidAt: string | null;
}
export interface AdminSailing {
  id: string;
  boatId: string;
  date: string;
  label: string;
  departure: string;
  arrival: string;
  capacity: number;
  closed: boolean;
  adultPrice: number;
  childPrice: number;
  infantPrice: number;
  cakePrice: number;
  cakeEnabled: boolean;
}
export interface AdminSnapshot {
  boats: Boat[];
  sailings: AdminSailing[];
  bookings: AdminBooking[];
}
export interface AdminFilters {
  date: string;
  boatId: string;
  sailingId: string;
}
export interface AdminService {
  getDay(date: string): Promise<AdminSnapshot>;
  markPaid(id: string): Promise<void>;
  resetDemo(): Promise<void>;
}
