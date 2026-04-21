import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUserProfile } from "@/context/UserProfileContext";
import { supabase } from "@/lib/supabaseClient";
import { updateUserName } from "@/services/api/updateUserName";
import { getFirebaseMessage } from "@/utils/errors";

/**
 * Blocks the app until the user submits a non-empty display name (Firestore + Supabase metadata).
 */
export function NameRequiredModal() {
  const { needsDisplayName } = useUserProfile();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }
    setSaving(true);
    try {
      await updateUserName(trimmed);
      await supabase.auth.updateUser({ data: { full_name: trimmed } });
      setName("");
    } catch (err) {
      toast.error(getFirebaseMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={needsDisplayName} onOpenChange={() => {}}>
      <DialogContent
        hideClose
        className="max-w-sm border-[rgba(255,255,255,0.08)] bg-[rgba(15,15,15,0.98)] p-6"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogTitle className="hopon-section-title text-center !text-xl">Welcome 👋</DialogTitle>
        <p className="hopon-body-sm mt-1 text-center">
          Enter your name to continue
        </p>
        <form onSubmit={(e) => void handleContinue(e)} className="mt-5 space-y-4">
          <div>
            <Label htmlFor="gate-name">
              Full name
            </Label>
            <Input
              id="gate-name"
              autoComplete="name"
              placeholder="e.g. Shlok Bhatt"
              className="hopon-combobox-input mt-1.5 h-11 border-white/15 bg-zinc-950/90 font-medium focus-visible:ring-0 focus-visible:ring-offset-0"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              disabled={saving}
            />
          </div>
          <Button type="submit" className="h-11 w-full shadow-glow-brand" disabled={saving}>
            {saving ? "Saving…" : "Continue"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
