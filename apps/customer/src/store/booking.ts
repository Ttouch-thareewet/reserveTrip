import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PassengerCounts } from '../../../../packages/shared/src';
interface BookingState {
  passengers: PassengerCounts;
  setPassengers: (value: PassengerCounts) => void;
}
export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      passengers: { adults: 2, children: 0, infants: 0 },
      setPassengers: (passengers) => set({ passengers }),
    }),
    { name: 'yourboat.draft.v1', storage: createJSONStorage(() => sessionStorage) },
  ),
);
