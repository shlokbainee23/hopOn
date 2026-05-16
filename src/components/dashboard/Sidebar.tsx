import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PlusSquare,
  Search,
  User,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { subscribeMyNotifications } from "@/services/firestore/notifications";
import { useUserProfile } from "@/context/UserProfileContext";
import { cn } from "@/utils/cn";
import { useRideStore } from "@/store/useRideStore";
import { type LucideIcon } from "lucide-react";
import { SidebarHeader } from "@/components/dashboard/SidebarHeader";
import { SidebarItem } from "@/components/dashboard/SidebarItem";

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

const items: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/find", label: "Find Rides", icon: Search },
  { to: "/offer", label: "Offer Ride", icon: PlusSquare },
  { to: "/driver/requests", label: "Requests", icon: ClipboardList },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/other-apps", label: "Other Apps", icon: Package },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile", label: "Profile", icon: User },
];

export function Sidebar({
  collapsed = false,
  isMobileDrawer = false,
  mobileOpen = false,
  onMobileClose,
}: {
  collapsed?: boolean;
  isMobileDrawer?: boolean;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}) {
  const loc = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { displayNameShort, avatarLetter } = useUserProfile();
  const resetStore = useRideStore((s) => s.resetStore);
  const [msgUnread, setMsgUnread] = useState(0);
  const email = user?.email ?? "";

  useEffect(() => {
    if (!user?.id) {
      setMsgUnread(0);
      return;
    }
    const unsub = subscribeMyNotifications(user.id, (list) => {
      setMsgUnread(list.filter((n) => !n.isRead && Boolean(n.conversationId)).length);
    });
    return () => unsub();
  }, [user?.id]);

  async function handleLogout() {
    await logout();
    resetStore();
    navigate("/", { replace: true });
    toast.success("Logged out successfully");
  }

  const drawerWidth = "w-[min(280px,88vw)]";

  return (
    <>
      {isMobileDrawer && mobileOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onMobileClose}
        />
      ) : null}
      <aside
        className={cn(
          "left-sidebar flex h-screen min-h-0 flex-col border-r border-white/[0.06] bg-[rgba(10,10,14,0.65)] backdrop-blur transition-[width,transform] duration-300 ease-in-out",
          isMobileDrawer
            ? cn(
                "fixed inset-y-0 left-0 z-50 shadow-2xl",
                drawerWidth,
                mobileOpen ? "translate-x-0" : "-translate-x-full pointer-events-none",
              )
            : cn("relative z-10", collapsed ? "w-[78px]" : "w-[220px]"),
        )}
        aria-hidden={isMobileDrawer && !mobileOpen}
      >
      <SidebarHeader collapsed={collapsed} />

      <nav
        className={cn(
          "min-h-0 flex-1 overflow-y-auto pb-3",
          collapsed ? "px-0" : "px-2",
        )}
      >
        {items.map(({ to, label, icon: Icon }) => {
          const active = loc.pathname === to || (to !== "/dashboard" && loc.pathname.startsWith(to + "/"));
          const isFind = to === "/find" && (loc.pathname === "/find" || loc.pathname.startsWith("/ride/"));
          const isMessages =
            to === "/messages" && (loc.pathname === "/messages" || loc.pathname.startsWith("/messages/"));
          const on = active || isFind || isMessages;

          const unread = to === "/messages" && msgUnread > 0 ? msgUnread : 0;

          return (
            <SidebarItem
              key={to}
              to={to}
              label={label}
              icon={Icon}
              active={on}
              collapsed={isMobileDrawer ? false : collapsed}
              unreadCount={unread}
              onNavigate={isMobileDrawer ? onMobileClose : undefined}
            />
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/[0.06] p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f97316] text-sm font-bold text-white shadow-[0_0_35px_rgba(249,115,22,0.25)]">
            {avatarLetter}
          </div>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{displayNameShort || "…"}</p>
              <p className="truncate text-xs text-white/40">{email}</p>
            </div>
          ) : null}
        </div>

        <div className={cn("mt-3", collapsed && "flex justify-center")}>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className={cn(
              "flex w-full items-center justify-center gap-2 py-2 text-[13px] font-medium text-white/55 transition hover:text-white",
              collapsed && "w-10",
            )}
          >
            <LogOut className={cn("h-4 w-4", collapsed && "mx-auto")} />
            {!collapsed ? "Log Out" : null}
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}

