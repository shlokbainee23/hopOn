import { create } from "zustand";
import type { AppNotification, Booking, Ride } from "@/types";

interface RideStore {
  rides: Ride[];
  bookings: Booking[];
  notifications: AppNotification[];
  unreadCount: number;
  setRides: (rides: Ride[]) => void;
  updateRideSeat: (rideId: string, seatsLeft: number) => void;
  updateRideStatus: (rideId: string, status: Ride["status"]) => void;
  setBookings: (bookings: Booking[]) => void;
  updateBookingStatus: (rideId: string, status: Booking["status"]) => void;
  setNotifications: (n: AppNotification[]) => void;
  addNotification: (n: AppNotification) => void;
  markAllRead: () => void;
  resetStore: () => void;
}

const initialState = {
  rides: [] as Ride[],
  bookings: [] as Booking[],
  notifications: [] as AppNotification[],
  unreadCount: 0,
};

export const useRideStore = create<RideStore>((set) => ({
  ...initialState,
  rides: [],
  bookings: [],
  notifications: [],
  unreadCount: 0,

  setRides: (rides) => set({ rides }),

  updateRideSeat: (rideId, seatsLeft) =>
    set((s) => ({
      rides: s.rides.map((r) => {
        if (r.id !== rideId) return r;
        let status = r.status;
        if (seatsLeft === 0) status = "full";
        else if (r.status === "full" && seatsLeft > 0) status = "active";
        return { ...r, seatsLeft, status };
      }),
    })),

  updateRideStatus: (rideId, status) =>
    set((s) => ({
      rides: s.rides.map((r) => (r.id === rideId ? { ...r, status } : r)),
    })),

  setBookings: (bookings) => set({ bookings }),

  updateBookingStatus: (rideId, status) =>
    set((s) => ({
      bookings: s.bookings.map((b) => (b.rideId === rideId ? { ...b, status } : b)),
    })),

  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    }),

  addNotification: (n) =>
    set((s) => ({
      notifications: [n, ...s.notifications.filter((x) => x.id !== n.id)],
      unreadCount: s.unreadCount + (n.isRead ? 0 : 1),
    })),

  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),

  resetStore: () => set(initialState),
}));
