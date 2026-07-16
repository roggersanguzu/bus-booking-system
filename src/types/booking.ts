export type PassengerDetails = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  idType: "national_id" | "passport" | "other";
  idNumber: string;
  emergencyName: string;
  emergencyPhone: string;
  specialRequests?: string;
};

export type BookingTrip = {
  scheduleId: string;
  routeSlug: string;
  from: string;
  to: string;
  fromTerminal: string;
  toTerminal: string;
  departureTime: string;
  busClass: "Classic" | "Premium";
  busPlate: string;
  totalSeats: number;
  fare: number;
  travelDate: string;
};

export type PublicBooking = {
  id: string;
  reference: string;
  status: "pending_payment" | "confirmed" | "cancelled" | "expired";
  paymentStatus: "unpaid" | "pending" | "paid" | "failed";
  trip: BookingTrip;
  seats: string[];
  passengers: PassengerDetails[];
  subtotal: number;
  serviceFee: number;
  total: number;
  expiresAt: string;
  ticketId?: string;
  trackingCode?: string;
};

export type PublicTicket = {
  id: string;
  ticketNumber: string;
  verificationCode: string;
  status: "valid" | "used" | "cancelled";
  issuedAt: string;
  booking: PublicBooking;
};
