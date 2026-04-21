import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { getDb } from "@/services/firebase";
import type { FirestoreConversation } from "@/types";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";
import type { Timestamp } from "firebase/firestore";

interface ChatMessage {
  messageId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: Timestamp;
}

export default function ChatPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const { rawName } = useUserProfile();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversation, setConversation] = useState<FirestoreConversation | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) return;
    const cref = doc(getDb(), "conversations", conversationId);
    const unsub = onSnapshot(
      cref,
      (snap) => {
        if (snap.exists()) setConversation(snap.data() as FirestoreConversation);
      },
      (err) => {
        console.error(err);
        toast.error("Something went wrong. Please try again.");
      },
    );
    return () => unsub();
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    const q = query(
      collection(getDb(), "messages"),
      where("conversationId", "==", conversationId),
      orderBy("createdAt", "asc"),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({ messageId: d.id, ...(d.data() as Omit<ChatMessage, "messageId">) })),
        );
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      },
      (err) => {
        console.error(err);
        toast.error("Something went wrong. Please try again.");
      },
    );
    return () => unsub();
  }, [conversationId]);

  async function sendMessage() {
    if (!text.trim() || !user || !conversationId) return;
    setSending(true);
    const msgText = text.trim();
    setText("");
    try {
      await addDoc(collection(getDb(), "messages"), {
        conversationId,
        senderId: user.id,
        senderName: rawName.trim() || "Student",
        text: msgText,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(getDb(), "conversations", conversationId), {
        lastMessage: msgText,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
      setText(msgText);
    } finally {
      setSending(false);
    }
  }

  const rawOtherName = conversation
    ? conversation.driverId === user?.id
      ? conversation.passengerName
      : conversation.driverName
    : "";
  const otherName = rawOtherName ? formatNameShort(rawOtherName) : "Chat";

  return (
    <div className="hopon-glass flex min-h-[calc(100vh-6rem)] max-h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-3xl">
      <div className="flex shrink-0 items-center gap-3 border-b border-white/[0.06] bg-zinc-950/50 px-4 py-4 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => navigate("/messages")}
          className="text-zinc-400 transition-colors hover:text-white"
          aria-label="Back"
        >
          ←
        </button>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white shadow-glow-brand">
          {rawOtherName ? initialFromName(rawOtherName) : "?"}
        </div>
        <div>
          <p className="hopon-card-heading !text-[15px]">{otherName}</p>
          <p className="hopon-body-sm hopon-text-muted !text-xs">Ride chat</p>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-zinc-950/30 px-4 py-4">
        {messages.map((m) => {
          const isMe = m.senderId === user?.id;
          const isSystem = m.senderId === "system";
          if (isSystem)
            return (
              <div key={m.messageId} className="text-center">
                <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-500">{m.text}</span>
              </div>
            );
          return (
            <div key={m.messageId} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                  isMe
                    ? "rounded-br-sm bg-brand-500 text-white shadow-glow-brand"
                    : "rounded-bl-sm border border-white/[0.06] bg-zinc-900/90 text-zinc-100"
                }`}
              >
                {!isMe && (
                  <p className="mb-1 text-xs font-semibold text-zinc-400">{formatNameShort(m.senderName)}</p>
                )}
                <p className="text-[15px] leading-relaxed">{m.text}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex shrink-0 items-center gap-3 border-t border-white/[0.06] bg-zinc-950/50 px-4 py-3 backdrop-blur-sm">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void sendMessage();
            }
          }}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-[15px] font-normal leading-normal text-white placeholder:text-[rgba(255,255,255,0.45)] transition-[border-color,box-shadow] focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
        />
        <button
          type="button"
          onClick={() => void sendMessage()}
          disabled={sending || !text.trim()}
          className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-brand transition hover:scale-[1.03] hover:bg-brand-600 disabled:opacity-40 disabled:hover:scale-100"
        >
          Send
        </button>
      </div>
    </div>
  );
}
