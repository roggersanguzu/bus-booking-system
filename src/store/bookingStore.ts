"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BookingTrip, PassengerDetails, PublicBooking } from "@/types/booking";

type BookingState = {
  hydrated: boolean;
  trip: BookingTrip | null;
  seats: string[];
  passengers: PassengerDetails[];
  booking: PublicBooking | null;
  setHydrated: (value: boolean) => void;
  setTrip: (trip: BookingTrip) => void;
  setSeats: (seats: string[]) => void;
  setPassengers: (passengers: PassengerDetails[]) => void;
  setBooking: (booking: PublicBooking) => void;
  reset: () => void;
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      hydrated: false,
      trip: null,
      seats: [],
      passengers: [],
      booking: null,
      setHydrated: (hydrated) => set({ hydrated }),
      setTrip: (trip) => set({ trip, seats: [], passengers: [], booking: null }),
      setSeats: (seats) => set({ seats, passengers: [], booking: null }),
      setPassengers: (passengers) => set({ passengers, booking: null }),
      setBooking: (booking) => set({ booking }),
      reset: () => set({ trip: null, seats: [], passengers: [], booking: null }),
    }),
    {
      name: "nile-star-booking",
      partialize: ({ trip, seats, passengers, booking }) => ({ trip, seats, passengers, booking }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
