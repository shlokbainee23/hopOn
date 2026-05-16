import { Bell, ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { getPageShellMeta } from "@/constants/pageShellMeta";
import { useAuth } from "@/context/AuthContext";
import { MiniProfileProvider } from "@/context/MiniProfileContext";
import { UserProfileProvider } from "@/context/UserProfileContext";
import { NameRequiredModal } from "@/components/profile/NameRequiredModal";
import { useFirebaseAuthSync } from "@/hooks/useFirebaseAuthSync";
import { markNotificationsRead, subscribeMyNotifications } from "@/services/firestore/notifications";
import { ensureUserProfile } from "@/services/firestore/users";
import { useRideStore } from "@/store/useRideStore";
import { cn } from "@/utils/cn";

const primaryBtnStackClass =
  "shell-primary-btn-stack mt-0 inline-flex max-w-[min(100%,10rem)] items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#f97316] px-3 py-1.5 text-xs font-bold text-white shadow-none transition-all duration-200 ease-out hover:-translate-y-px hover:bg-[#ea6c0a] sm:mt-1 sm:max-w-full sm:px-4 sm:py-[7px] sm:text-[13px]";

export default function AppLayout() {
  const { user } = useAuth();
  const { firebaseReady, firebaseError, retryFirebaseSync } = useFirebaseAuthSync();
  const { notifications, unreadCount, setNotifications, markAllRead } = useRideStore();
  const [bellOpen, setBellOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const location = useLocation();
  const seenNotifIds = useRef<Set<string>>(new Set());
  const notifInit = useRef(false);

  const shell = getPageShellMeta(location.pathname);
  const isFindPage = location.pathname === "/find";

  const pagePadding = "px-4 sm:px-6 lg:px-8";

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isDesktop) setMobileNavOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    if (!user || !firebaseReady) return;
    void ensureUserProfile(user).catch((e) => toast.error(e instanceof Error ? e.message : "Profile sync failed"));
  }, [user, firebaseReady]);

  useEffect(() => {
    if (!user?.id || !firebaseReady) return;
    const unsub = subscribeMyNotifications(
      user.id,
      (list) => {
        setNotifications(list);
        if (!notifInit.current) {
          list.forEach((n) => seenNotifIds.current.add(n.id));
          notifInit.current = true;
          return;
        }
        const fresh = list.filter((n) => !seenNotifIds.current.has(n.id));
        fresh.forEach((n) => seenNotifIds.current.add(n.id));
        const brandNew = fresh.filter((n) => !n.isRead);
        if (brandNew.length > 0) {
          toast(brandNew[0].title, { icon: "🔔" });
        }
      },
      (err) => toast.error(err.message),
    );
    return () => {
      unsub();
      notifInit.current = false;
      seenNotifIds.current.clear();
    };
  }, [user?.id, firebaseReady, setNotifications]);

  async function markNotificationsAsReadAndSync() {
    if (!user?.id) return;
    const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length) {
      try {
        await markNotificationsRead(unreadIds);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not mark read");
        return;
      }
    }
    markAllRead();
  }

  async function handleBellToggle(open: boolean) {
    setBellOpen(open);
    if (open && user?.id) {
      await markNotificationsAsReadAndSync();
    }
  }

  async function handleMarkAllReadClick() {
    const hadUnread = notifications.some((n) => !n.isRead);
    await markNotificationsAsReadAndSync();
    if (hadUnread) {
      toast.success("All notifications marked as read.");
    }
  }

  function renderPrimaryStackAction() {
    const pa = shell.primaryAction;
    if (!pa) return null;
    if (pa.type === "link") {
      return (
        <Link to={pa.to} className={primaryBtnStackClass}>
          {pa.label}
        </Link>
      );
    }
    if (pa.type === "markAllRead") {
      return (
        <button type="button" className={primaryBtnStackClass} onClick={() => void handleMarkAllReadClick()}>
          {pa.label}
        </button>
      );
    }
    if (pa.type === "editProfile") {
      return (
        <button
          type="button"
          className={primaryBtnStackClass}
          onClick={() => document.getElementById("profile-edit-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          {pa.label}
        </button>
      );
    }
    if (pa.type === "withdraw") {
      return (
        <button type="button" className={primaryBtnStackClass} onClick={() => toast("Withdrawals will be available soon.")}>
          {pa.label}
        </button>
      );
    }
    return null;
  }

  return (
    <MiniProfileProvider>
      <UserProfileProvider>
        <div className="hopon-app app-shell flex h-screen overflow-hidden bg-[#0f0f0f] text-[var(--text-primary)]">
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-18%,rgba(255,122,26,0.12),transparent_50%)]" />
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_45%_at_100%_0%,rgba(255,122,26,0.06),transparent_45%)]" />
          <AppSidebar
            collapsed={isDesktop ? sidebarCollapsed : false}
            isMobileDrawer={!isDesktop}
            mobileOpen={mobileNavOpen}
            onMobileClose={() => setMobileNavOpen(false)}
          />

          {isDesktop ? (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "group relative h-full shrink-0",
              "w-[3px] bg-gradient-to-b from-white/[0.06] via-[#f97316]/[0.08] to-white/[0.04] opacity-70",
              "transition-[width,opacity,box-shadow] duration-200 ease-out",
              "hover:w-[7px] hover:opacity-100 hover:shadow-[0_0_0_1px_rgba(249,115,22,0.14),0_0_18px_rgba(249,115,22,0.10)]",
              "focus-visible:w-[7px] focus-visible:opacity-100 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_rgba(249,115,22,0.30)]",
            )}
            style={{ cursor: "col-resize" }}
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
                "flex h-7 w-7 items-center justify-center rounded-full",
                "bg-[rgba(10,10,14,0.72)] ring-1 ring-white/10",
                "opacity-0 transition-[opacity,transform] duration-200 ease-out",
                "group-hover:opacity-100 group-hover:scale-[1.02] group-focus-visible:opacity-100",
              )}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4 text-white/80" />
              ) : (
                <ChevronLeft className="h-4 w-4 text-white/80" />
              )}
            </span>
          </button>
          ) : null}

          <div className="main-area relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pb-[calc(3.75rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
            {user && !firebaseReady && (
              <div className="border-b border-white/10 bg-[rgba(255,255,255,0.04)] px-4 py-3 text-sm backdrop-blur-sm">
                <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-white">
                      {!firebaseError && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                      )}
                      {firebaseError ? "Could not connect to Firebase" : "Syncing your session..."}
                    </p>
                    {firebaseError ? (
                      <p className="mt-0.5 break-words text-xs text-red-300">{firebaseError}</p>
                    ) : (
                      <p className="mt-0.5 text-xs text-[rgba(255,255,255,0.65)]">
                        Restoring Firebase auth so notifications and profile sync come online automatically.
                      </p>
                    )}
                  </div>
                  {firebaseError && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => retryFirebaseSync()}
                        className="rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-zinc-100 transition hover:border-white/20 hover:bg-white/10"
                      >
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            <header className={cn("top-bar", isFindPage && "!pb-3")}>
              <div className="top-bar-inner">
                <div className="top-bar-left flex min-w-0 items-start gap-3">
                  {!isDesktop ? (
                    <button
                      type="button"
                      onClick={() => setMobileNavOpen(true)}
                      className="mt-0.5 shrink-0 rounded-lg p-2 text-white/70 transition hover:bg-white/[0.06] hover:text-white"
                      aria-label="Open menu"
                    >
                      <Menu className="h-5 w-5" />
                    </button>
                  ) : null}
                  <div className="min-w-0">
                    <h1 className="shell-top-title m-0 text-xl font-semibold sm:text-2xl lg:text-[26.5px] leading-[1.2] text-white">{shell.title}</h1>
                    <p className="shell-top-tagline m-0 mt-0.5 line-clamp-2 text-xs sm:mt-1 sm:text-[13px] leading-snug text-[rgba(255,255,255,0.45)]">
                      {shell.tagline}
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "top-bar-right flex shrink-0 flex-row justify-end gap-3",
                    isFindPage ? "items-start pt-0.5" : "items-center",
                  )}
                >
                  {!isFindPage && (
                    <Link
                      to="/notifications"
                      className="text-sm font-medium text-zinc-400 transition-colors hover:text-[#f97316] md:hidden"
                    >
                      Alerts
                    </Link>
                  )}
                  <div className={cn("relative", bellOpen && "z-[1000]")}>
                    <button
                      type="button"
                      onClick={() => void handleBellToggle(!bellOpen)}
                      className="top-bar-bell relative rounded-full p-1.5 text-[rgba(255,255,255,0.7)] transition-colors hover:bg-white/[0.06] hover:text-white"
                      aria-label="Notifications"
                    >
                      <motion.div
                        animate={unreadCount > 0 ? { scale: [1, 1.12, 1], filter: ["drop-shadow(0px 0px 0px rgba(249,115,22,0)","drop-shadow(0px 0px 14px rgba(249,115,22,0.45))","drop-shadow(0px 0px 0px rgba(249,115,22,0)"] } : undefined}
                        transition={unreadCount > 0 ? { duration: 1.25, repeat: Infinity, ease: "easeInOut" } : undefined}
                        className="flex h-5 w-5 items-center justify-center"
                      >
                        <Bell className="h-5 w-5" strokeWidth={2} />
                      </motion.div>
                      {unreadCount > 0 && (
                        <span className="absolute right-0 top-0 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#f97316] px-0.5 text-[10px] font-bold text-white shadow-glow-brand">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                    </button>
                    {bellOpen && (
                      <div className="hopon-dropdown-panel hopon-dropdown-panel--animate absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl">
                        <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] px-4 py-3">
                          <span className="text-sm font-semibold text-white">Notifications</span>
                          <button
                            type="button"
                            onClick={() => setBellOpen(false)}
                            className="rounded-md px-2 py-1 text-xs font-medium text-[rgba(255,255,255,0.65)] transition hover:bg-[rgba(255,120,0,0.12)] hover:text-white"
                          >
                            Close
                          </button>
                        </div>
                        <div className="max-h-72 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <p className="px-4 py-10 text-center text-sm font-medium text-[rgba(255,255,255,0.55)]">
                              No notifications yet
                            </p>
                          ) : (
                            notifications.slice(0, 10).map((n) => (
                              <div
                                key={n.id}
                                className={cn(
                                  "hopon-dropdown-row border-b border-[rgba(255,255,255,0.06)]",
                                  !n.isRead && "bg-[rgba(255,120,0,0.08)]",
                                )}
                              >
                                <p className="text-sm font-semibold text-white">{n.title}</p>
                                <p className="mt-1 text-xs font-medium leading-relaxed text-[rgba(255,255,255,0.72)]">
                                  {n.message}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                        <Link
                          to="/notifications"
                          className="block border-t border-[rgba(255,255,255,0.08)] px-4 py-3 text-center text-xs font-semibold text-[#ff9a40] transition hover:bg-[rgba(255,120,0,0.12)] hover:text-white"
                          onClick={() => setBellOpen(false)}
                        >
                          View all
                        </Link>
                      </div>
                    )}
                  </div>
                  {renderPrimaryStackAction()}
                </div>
              </div>
            </header>

            <div
              className={cn(
                "page-body flex min-h-0 flex-1 overflow-hidden",
                !isFindPage && "overflow-y-auto",
              )}
            >
              <div
                className={cn(
                  "mx-auto flex min-h-0 w-full flex-1 flex-col",
                  isFindPage
                    ? cn("w-full min-w-0 max-w-[1600px] overflow-x-hidden overflow-y-hidden", pagePadding)
                    : cn("max-w-[1600px] content-scroll overflow-y-auto", pagePadding),
                )}
                key={location.pathname}
              >
                <Outlet />
              </div>
            </div>
          </div>
          {!isDesktop ? <MobileBottomNav /> : null}
        </div>
        <NameRequiredModal />
      </UserProfileProvider>
    </MiniProfileProvider>
  );
}
