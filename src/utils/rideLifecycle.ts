import type { Ride } from "@/types";

export function isActiveListingRide(ride: Ride): boolean {
  return ride.status === "active" && ride.seatsLeft > 0;
}

export function isExpired(ride: Ride): boolean {
  return new Date(ride.departureTime).getTime() < Date.now();
}
