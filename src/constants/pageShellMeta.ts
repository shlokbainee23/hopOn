/** Top bar copy + optional primary CTA (layout only). */

export type PageShellPrimaryAction =
  | { type: "link"; label: string; to: string }
  | { type: "markAllRead"; label: string }
  | { type: "editProfile"; label: string }
  | { type: "withdraw"; label: string }
  | null;

export type PageShellMeta = {
  title: string;
  tagline: string;
  primaryAction: PageShellPrimaryAction;
};

const DEFAULT_META: PageShellMeta = {
  title: "HopOn",
  tagline: "Campus rides, verified.",
  primaryAction: null,
};

export function getPageShellMeta(pathname: string): PageShellMeta {
  if (pathname === "/dashboard") {
    return {
      title: "Dashboard",
      tagline: "Your ride activity at a glance.",
      primaryAction: null,
    };
  }
  if (pathname === "/find") {
    return {
      title: "Find a Ride",
      tagline: "Browse live listings — tags update with your filters.",
      primaryAction: null,
    };
  }
  if (pathname.startsWith("/ride/")) {
    return {
      title: "Ride details",
      tagline: "View route, seats, and booking options.",
      primaryAction: null,
    };
  }
  if (pathname === "/offer") {
    return {
      title: "Offer a Ride",
      tagline: "Post your route and pick up verified students.",
      primaryAction: null,
    };
  }
  if (pathname === "/driver/requests") {
    return {
      title: "Ride Requests",
      tagline: "Review and manage incoming bookings.",
      primaryAction: null,
    };
  }
  if (pathname === "/driver") {
    return {
      title: "Driver",
      tagline: "Your posted rides.",
      primaryAction: null,
    };
  }
  if (pathname === "/wallet") {
    return {
      title: "Wallet",
      tagline: "Balance, earnings, and payments.",
      primaryAction: { type: "withdraw", label: "Withdraw" },
    };
  }
  if (pathname === "/messages" || pathname.startsWith("/messages/")) {
    return {
      title: "Messages",
      tagline: "Chat with your riders & drivers.",
      primaryAction: null,
    };
  }
  if (pathname === "/notifications") {
    return {
      title: "Notifications",
      tagline: "Matches, bookings, and alerts.",
      primaryAction: { type: "markAllRead", label: "Mark all read" },
    };
  }
  if (pathname === "/profile") {
    return {
      title: "Profile",
      tagline: "Your account and preferences.",
      primaryAction: { type: "editProfile", label: "Edit profile" },
    };
  }
  if (pathname === "/bookings") {
    return {
      title: "My Bookings",
      tagline: "Trips you've booked.",
      primaryAction: null,
    };
  }
  return DEFAULT_META;
}
