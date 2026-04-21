import type { Timestamp } from "firebase/firestore";

/** Stored on ride documents — lifecycle ends in `completed` (driver PATCH /api/rides/:id/complete or scheduled expiry). */
export type FirestoreRideStatus = "active" | "full" | "cancelled" | "completed";

/** Stored on booking documents */
export type FirestoreBookingStatus = "pending" | "confirmed" | "rejected" | "cancelled";

export type NotificationType =
  | "booking_request"
  | "booking_confirmed"
  | "booking_rejected"
  | "ride_cancelled";

export type UserRole = "passenger" | "driver" | "both";

export interface FirestoreUser {
  userId: string;
  /** Display name for UI; optional in schema until set at signup or via name gate */
  name?: string;
  email: string;
  role: UserRole;
  avatar?: string;
  walletBalance: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FirestoreRide {
  rideId: string;
  driverId: string;
  driverName: string;
  from: string;
  to: string;
  departureTime: Timestamp;
  seats: number;
  seatsAvailable: number;
  price: number;
  status: FirestoreRideStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FirestoreBooking {
  bookingId: string;
  rideId: string;
  passengerId: string;
  passengerName: string;
  driverId: string;
  seats: number;
  status: FirestoreBookingStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FirestoreNotification {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  relatedRideId?: string;
  relatedBookingId?: string;
  /** Same as bookingId — opens chat at `/messages/:conversationId` */
  conversationId?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

/** 1:1 chat thread per confirmed booking; document id === bookingId */
export interface FirestoreConversation {
  conversationId: string;
  bookingId: string;
  rideId: string;
  driverId: string;
  driverName: string;
  passengerId: string;
  passengerName: string;
  lastMessage: string;
  lastMessageAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FirestoreMessage {
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Timestamp;
}

/** UI ride list / detail (includes optional display fields not always on older docs) */
export interface Ride {
  id: string;
  rideId: string;
  driverId: string;
  driverName: string;
  from: string;
  to: string;
  departureTime: string;
  seats: number;
  seatsLeft: number;
  price: number;
  status: FirestoreRideStatus;
  vehicle: string;
  vehicleType?: string;
  vehicleName?: string;
  vehicleModel?: string;
  vehicleNumber?: string;
  isAC?: boolean;
  pickupPoints?: string[];
  notes?: string;
}

export interface Booking {
  id: string;
  rideId: string;
  ride?: Ride | null;
  passengerId: string;
  passengerName: string;
  driverId: string;
  status: FirestoreBookingStatus;
  seats: number;
  createdAt?: string;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedRideId?: string;
  relatedBookingId?: string;
  conversationId?: string;
  createdAt: string;
}
