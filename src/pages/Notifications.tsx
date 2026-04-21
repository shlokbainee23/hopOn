import { Bell } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { getDb } from "@/services/firebase";
import { subscribeMyNotifications } from "@/services/firestore/notifications";
import type { AppNotification } from "@/types";
import { getFirebaseMessage } from "@/utils/errors";

export default function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const unsub = subscribeMyNotifications(
      user.id,
      (list) => {
        setItems(list);
        setLoading(false);
      },
      (e) => {
        toast.error(getFirebaseMessage(e));
        setLoading(false);
      },
    );
    return () => unsub();
  }, [user?.id]);

  async function handleNotificationClick(n: AppNotification) {
    try {
      await updateDoc(doc(getDb(), "notifications", n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    }

    if (n.conversationId) {
      navigate(`/messages/${n.conversationId}`);
      return;
    }
    if (n.relatedRideId) {
      navigate(`/ride/${n.relatedRideId}`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="hopon-glass overflow-hidden rounded-3xl">
        {loading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-16 rounded-xl bg-zinc-800" />
            <Skeleton className="h-16 rounded-xl bg-zinc-800" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Bell className="mb-3 h-12 w-12 text-zinc-600" />
            <p className="font-semibold text-zinc-200">No notifications yet</p>
            <p className="mt-1 text-sm text-zinc-500">We&apos;ll notify you about bookings here.</p>
            <Link to="/find" className="mt-4 text-sm font-semibold text-brand-400 transition hover:text-brand-300 hover:underline">
              Browse rides
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => void handleNotificationClick(n)}
                  className={`w-full px-6 py-4 text-left transition-colors hover:bg-white/[0.04] ${
                    !n.isRead ? "bg-brand-500/[0.07]" : ""
                  }`}
                >
                  <p className="font-medium text-white">{n.title}</p>
                  <p className="mt-1 text-sm text-zinc-400">{n.message}</p>
                  <p className="mt-2 text-xs text-zinc-600">{new Date(n.createdAt).toLocaleString()}</p>
                  {(n.relatedRideId || n.conversationId) && (
                    <span className="mt-2 inline-block text-xs font-semibold text-brand-400">
                      {n.conversationId ? "Open chat →" : "View ride →"}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
