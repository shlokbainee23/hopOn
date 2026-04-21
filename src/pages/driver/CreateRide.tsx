import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAccessToken } from "@/lib/supabase";
import { UX_MSG } from "@/constants/uxMessages";
import { createRide } from "@/services/firestore/rides";
import { pusherBroadcast } from "@/utils/errors";
export default function CreateRidePage() {
  const { user } = useAuth();
  const { rawName } = useUserProfile();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    from: "",
    to: "",
    departureTime: "",
    seats: 3,
    price: 0,
    vehicle: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!user) return;
    if (!form.from || !form.to || !form.departureTime) {
      toast.error("Please fill all required fields.");
      return;
    }
    const dep = new Date(form.departureTime);
    if (Number.isNaN(dep.getTime()) || dep.getTime() <= Date.now()) {
      toast.error("Departure must be in the future.");
      return;
    }
    setLoading(true);
    try {
      const driverName = rawName.trim();
      if (!driverName) {
        toast.error("Please set your name before posting a ride.");
        setLoading(false);
        return;
      }
      const id = await createRide({
        from: form.from,
        to: form.to,
        departureTime: form.departureTime,
        seats: form.seats,
        price: form.price,
        vehicle: form.vehicle,
        notes: form.notes,
        driverId: user.id,
        driverName,
      });
      try {
        await pusherBroadcast(() => getAccessToken(), {
          channel: "public-rides",
          event: "new-ride",
          data: { rideId: id, from: form.from, to: form.to },
        });
      } catch (e) {
        console.error("Pusher broadcast:", e);
      }
      toast.success(UX_MSG.ridePostedSuccess);
      navigate("/driver");
    } catch (e) {
      console.error(e);
      toast.error(UX_MSG.genericError);
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { label: "From *", key: "from" as const, type: "text", placeholder: "e.g. Mumbai" },
    { label: "To *", key: "to" as const, type: "text", placeholder: "e.g. Pune" },
    { label: "Departure Time *", key: "departureTime" as const, type: "datetime-local", placeholder: "" },
    { label: "Seats Available", key: "seats" as const, type: "number", placeholder: "3" },
    { label: "Price per Seat (₹)", key: "price" as const, type: "number", placeholder: "200" },
    { label: "Vehicle (optional)", key: "vehicle" as const, type: "text", placeholder: "e.g. Swift Dzire" },
  ];

  return (
    <div className="w-full space-y-6">
      <h1 className="hopon-page-title mb-2">Post a Ride</h1>
      <p className="hopon-body-sm mb-8 hopon-text-muted">Legacy form — prefer Offer Ride from the sidebar for full options.</p>

      <div className="hopon-glass space-y-5 rounded-3xl p-8">
        {fields.map(({ label, key, type, placeholder }) => (
          <div key={key}>
            <Label className="mb-2 block">{label}</Label>
            <Input
              type={type}
              placeholder={placeholder}
              value={String(form[key])}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  [key]: type === "number" ? Number(e.target.value) : e.target.value,
                }))
              }
            />
          </div>
        ))}

        <div>
          <Label className="mb-2 block">Notes (optional)</Label>
          <textarea
            placeholder="e.g. No smoking, AC on"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={3}
            className="hopon-textarea resize-none"
          />
        </div>

        <Button type="button" className="h-12 w-full text-base font-bold shadow-glow-brand" disabled={loading} onClick={() => void handleSubmit()}>
          {loading ? "Posting…" : "Post Ride"}
        </Button>
      </div>
    </div>
  );
}
