import { collection, onSnapshot, orderBy, query, where, type Timestamp } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { getDb } from "@/services/firebase";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";

interface ConversationRow {
  conversationId: string;
  driverId: string;
  driverName: string;
  passengerId: string;
  passengerName: string;
  lastMessage: string;
  lastMessageAt: Timestamp | null;
}

function convMillis(t: Timestamp | null | undefined): number {
  if (!t) return 0;
  if (typeof t.toMillis === "function") return t.toMillis();
  return 0;
}

export default function MessagesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [driverList, setDriverList] = useState<ConversationRow[]>([]);
  const [passengerList, setPassengerList] = useState<ConversationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const conversations = useMemo(() => {
    const m = new Map<string, ConversationRow>();
    [...driverList, ...passengerList].forEach((c) => {
      m.set(c.conversationId, c);
    });
    return [...m.values()].sort((a, b) => convMillis(b.lastMessageAt) - convMillis(a.lastMessageAt));
  }, [driverList, passengerList]);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const qDriver = query(
      collection(getDb(), "conversations"),
      where("driverId", "==", user.id),
      orderBy("lastMessageAt", "desc"),
    );
    const unsubDriver = onSnapshot(
      qDriver,
      (snap) => {
        setDriverList(
          snap.docs.map((d) => {
            const x = d.data() as Omit<ConversationRow, "conversationId">;
            return { conversationId: d.id, ...x };
          }),
        );
        setLoading(false);
      },
      (err) => {
        console.error(err);
        toast.error("Something went wrong. Please try again.");
        setLoading(false);
      },
    );

    const qPass = query(
      collection(getDb(), "conversations"),
      where("passengerId", "==", user.id),
      orderBy("lastMessageAt", "desc"),
    );
    const unsubPass = onSnapshot(
      qPass,
      (snap) => {
        setPassengerList(
          snap.docs.map((d) => {
            const x = d.data() as Omit<ConversationRow, "conversationId">;
            return { conversationId: d.id, ...x };
          }),
        );
        setLoading(false);
      },
      (err) => {
        console.error(err);
        toast.error("Something went wrong. Please try again.");
        setLoading(false);
      },
    );

    return () => {
      unsubDriver();
      unsubPass();
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-2">
      {conversations.length === 0 ? (
        <div className="hopon-glass rounded-3xl p-12 text-center text-zinc-400">
          <p className="hopon-card-heading !text-lg text-zinc-100">No messages yet</p>
          <p className="mt-1 hopon-body-sm">
            Conversations appear here after a driver accepts your booking.
          </p>
        </div>
      ) : (
        conversations.map((c) => {
          const rawOther = c.driverId === user?.id ? c.passengerName : c.driverName;
          const otherName = formatNameShort(rawOther);
          const otherRole = c.driverId === user?.id ? "Passenger" : "Driver";
          return (
            <button
              key={c.conversationId}
              type="button"
              onClick={() => navigate(`/messages/${c.conversationId}`)}
              className="flex w-full items-center gap-4 rounded-3xl border border-white/[0.08] bg-zinc-900/45 p-5 text-left shadow-glass backdrop-blur-sm transition-[transform,border-color,box-shadow] duration-200 hover:border-brand-500/35 hover:shadow-glow-brand"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white shadow-glow-brand">
                {initialFromName(rawOther)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white">{otherName}</p>
                  <span className="text-xs text-zinc-500">{otherRole}</span>
                </div>
                <p className="mt-0.5 truncate text-sm text-zinc-400">{c.lastMessage}</p>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
