import { Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function WalletPage() {
  return (
    <div className="space-y-6">
      <div className="hopon-glass rounded-3xl p-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
          <Wallet className="h-8 w-8" />
        </div>
        <p className="hopon-label !normal-case !tracking-normal text-[rgba(255,255,255,0.55)]">Available balance</p>
        <p className="hopon-value mt-1 !text-4xl">₹0</p>
        <p className="mt-4 w-full hopon-body-sm">
          Wallet top-ups and ride payouts will appear here once connected to your backend.
        </p>
        <Button asChild className="mt-6">
          <Link to="/find">Find rides</Link>
        </Button>
      </div>
    </div>
  );
}
