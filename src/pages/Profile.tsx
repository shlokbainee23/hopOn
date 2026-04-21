import { doc, getDoc } from "firebase/firestore";
import { Car, Phone, ShieldCheck, Star, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { getDb } from "@/services/firebase";
import { updateUserProfileFields } from "@/services/firestore/users";
import type { UserRole } from "@/types";
import { getFirebaseMessage } from "@/utils/errors";

function displayNameFromSupabase(meta: Record<string, unknown>): string {
  const full = typeof meta.full_name === "string" ? meta.full_name.trim() : "";
  const name = typeof meta.name === "string" ? meta.name.trim() : "";
  return full || name || "";
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("both");
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    const ref = doc(getDb(), "users", user.id);
    getDoc(ref)
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (typeof d.phone === "string") setPhone(d.phone);
          if (d.role === "passenger" || d.role === "driver" || d.role === "both") setRole(d.role);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingDoc(false));
  }, [user?.id]);

  async function handleSave() {
    if (!user?.id) return;
    setSaving(true);
    try {
      await updateUserProfileFields(user.id, { phone, role });
      toast.success("Profile saved.");
    } catch (e) {
      toast.error(getFirebaseMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const displayNameRaw = displayNameFromSupabase(meta);
  const email = user?.email ?? "";
  const initial =
    (displayNameRaw[0] || email[0] || "?").toUpperCase();

  const displayName = displayNameRaw || email.split("@")[0] || "Student";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-white">Profile</h1>
        <p className="text-sm text-white/60">Manage your HOP ON account</p>
      </div>

      {/* Profile header */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur md:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_20%_0%,rgba(249,115,22,0.22),transparent_55%),radial-gradient(ellipse_40%_30%_at_100%_30%,rgba(255,122,47,0.14),transparent_55%)]"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-[1px]">
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_180deg,rgba(249,115,22,0.55),rgba(255,122,47,0.15),rgba(249,115,22,0.55))] opacity-80 blur-[0.5px]" />
            <div className="relative flex h-full w-full items-center justify-center rounded-full bg-white/[0.04] ring-1 ring-white/10">
              <span className="text-3xl font-bold text-white">{initial}</span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-2xl font-extrabold text-white">{displayName}</p>
            <p className="mt-1 text-sm text-white/60">{email}</p>

            <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white/75">
              <Star className="h-4 w-4 fill-brand-400 text-brand-400" />
              New rider — build your rating with trips
            </p>

            <div className="mt-4 rounded-xl border border-orange-500/25 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
              Upload your college ID card photo to complete your profile (coming soon).
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Rides given", value: "0", sub: "As driver", Icon: Car, accent: "from-orange-500/20 to-orange-600/10 text-orange-200" },
          { label: "Rides taken", value: "0", sub: "As passenger", Icon: Phone, accent: "from-sky-500/20 to-sky-600/10 text-sky-200" },
          { label: "Rating", value: "—", sub: "After first trip", Icon: Star, accent: "from-violet-500/20 to-violet-600/10 text-violet-200" },
          { label: "Balance", value: "₹0", sub: "Wallet", Icon: Wallet, accent: "from-emerald-500/20 to-emerald-600/10 text-emerald-200" },
        ].map(({ label, value, sub, Icon, accent }) => (
          <div
            key={label}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur transition hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(255,122,47,0.12)]"
          >
            <div
              aria-hidden
              className={`mb-3 inline-flex rounded-xl p-2 bg-gradient-to-br ${accent}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-extrabold text-white">{value}</p>
            <p className="mt-1 text-sm font-semibold text-white/80">{label}</p>
            <p className="mt-0.5 text-xs text-white/50">{sub}</p>
          </div>
        ))}
      </div>

      {/* Edit profile */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur md:p-8">
        <h2 className="mb-6 text-lg font-extrabold text-white">Edit profile</h2>

        {loadingDoc ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <div className="grid max-w-xl gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label className="text-sm font-semibold text-white/75">Phone number</Label>
              <Input
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/35"
                placeholder="Your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <Label className="text-sm font-semibold text-white/75">Preferred role</Label>
              <select
                className="mt-1.5 h-11 w-full max-w-xs rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white/90 shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/35"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option className="bg-[#0f0f0f] text-white" value="passenger">
                  Passenger
                </option>
                <option className="bg-[#0f0f0f] text-white" value="driver">
                  Driver
                </option>
                <option className="bg-[#0f0f0f] text-white" value="both">
                  Both
                </option>
              </select>
            </div>

            <div className="md:col-span-1">
              <Button type="button" disabled={saving} onClick={() => void handleSave()} className="w-full rounded-xl">
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* College ID card */}
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur">
        <ShieldCheck className="mx-auto mb-3 h-10 w-10 text-white/50" />
        <h2 className="text-lg font-extrabold text-white">College ID card</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/60">
          Upload your VNRVJIET college ID. This will be used as your profile photo on the platform.
        </p>
        <Button type="button" className="mt-4 rounded-xl" disabled>
          Choose file
        </Button>
        <p className="mt-2 text-xs text-white/45">File upload coming soon</p>
      </div>
    </div>
  );
}
