import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";

const SLIDE = { duration: 0.72, ease: [0.4, 0, 0.2, 1] as const };

/**
 * Unified auth UI: sliding dual-panel experience (Framer Motion).
 * Business logic matches legacy Login + Register handlers exactly.
 */
export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, loading } = useAuth();

  const isRegister = searchParams.get("mode") === "register";

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerFullName, setRegisterFullName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);

  const setPanel = (register: boolean) => {
    if (register) setSearchParams({ mode: "register" }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/find", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = loginEmail.trim();
    if (!trimmed.endsWith("@vnrvjiet.in")) {
      toast.error("Only @vnrvjiet.in email addresses are allowed");
      return;
    }
    setLoginSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email: trimmed, password: loginPassword });
    setLoginSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    navigate("/find", { replace: true });
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = registerEmail.trim();
    if (!trimmed.endsWith("@vnrvjiet.in")) {
      toast.error("Only @vnrvjiet.in email addresses are allowed");
      return;
    }
    if (registerPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    const fullName = registerFullName.trim();
    if (fullName.length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }
    setRegisterSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: trimmed,
      password: registerPassword,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: fullName },
      },
    });
    setRegisterSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Check your email to confirm, or sign in if already confirmed.");
    navigate("/login", { replace: true });
  }

  const slideX = useMemo(() => (isRegister ? "-50%" : "0%"), [isRegister]);

  return (
    <div className="relative flex h-[100dvh] max-h-[100dvh] min-h-0 flex-col overflow-x-hidden overflow-y-hidden bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-15%,rgba(255,122,26,0.22),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_100%,rgba(59,130,246,0.07),transparent_45%)]" />
      <div className="pointer-events-none fixed -left-32 top-1/4 h-72 w-72 rounded-full bg-brand-500/25 blur-[100px]" />
      <div className="pointer-events-none fixed -right-24 bottom-0 h-64 w-64 rounded-full bg-brand-600/20 blur-[90px]" />

      <header className="relative z-20 mx-auto flex w-full max-w-[1600px] shrink-0 items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-500/50"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white shadow-glow-brand">
            <Car className="h-5 w-5" />
          </span>
          <span className="font-sans text-lg font-semibold tracking-tight text-white md:text-xl">HopOn</span>
        </Link>
        <button
          type="button"
          onClick={() => setPanel(!isRegister)}
          className="text-xs font-semibold text-brand-400 transition-colors hover:text-brand-300 md:text-sm"
        >
          {isRegister ? "Have an account? Log in" : "New here? Create account"}
        </button>
      </header>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col justify-center px-4 pb-3 pt-1 sm:px-6 lg:px-8">
        <div
          className={cn(
            "relative max-h-[min(calc(100dvh-5rem),640px)] w-full overflow-hidden rounded-2xl border border-white/[0.09]",
            "bg-zinc-900/40 shadow-2xl shadow-black/50 backdrop-blur-xl",
          )}
        >
          <div className="flex min-h-0 max-h-[min(calc(100dvh-5rem),640px)] flex-col md:flex-row md:min-h-[min(calc(100dvh-5.5rem),560px)]">
            {/* Left — gradient visual (slides with mode) */}
            <div className="relative hidden min-h-0 overflow-hidden md:block md:w-[44%]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,0.12),transparent_55%)]" />
              <motion.div
                className="relative flex h-full min-h-[min(calc(100dvh-5.5rem),560px)] w-[200%] will-change-transform"
                animate={{ x: slideX }}
                transition={SLIDE}
              >
                <div className="relative flex w-1/2 flex-col justify-center bg-gradient-to-br from-brand-600 via-brand-700 to-zinc-950 px-6 py-6 md:px-8 md:py-8">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,200,150,0.25),transparent_50%)]" />
                  <motion.p
                    className="hopon-label relative !tracking-[0.35em] text-white/75"
                    animate={{ opacity: isRegister ? 0.85 : 1, scale: isRegister ? 0.98 : 1 }}
                    transition={{ duration: 0.45 }}
                  >
                    Welcome
                  </motion.p>
                  <h2 className="hopon-page-title-sub relative mt-1.5">
                    Back to the ride
                  </h2>
                  <p className="relative mt-2 max-w-sm hopon-body-sm text-white/85 md:text-[15px]">
                    Sign in with your campus email and pick up where you left off.
                  </p>
                </div>
                <div className="relative flex w-1/2 flex-col justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-brand-950/50 px-6 py-6 md:px-8 md:py-8">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(255,122,26,0.2),transparent_55%)]" />
                  <motion.p
                    className="hopon-label relative !tracking-[0.35em] text-brand-300/95"
                    animate={{ opacity: isRegister ? 1 : 0.85, scale: isRegister ? 1 : 0.98 }}
                    transition={{ duration: 0.45 }}
                  >
                    Join HopOn
                  </motion.p>
                  <h2 className="hopon-page-title-sub relative mt-1.5">
                    Ride together
                  </h2>
                  <p className="relative mt-2 max-w-sm hopon-body-sm text-[rgba(255,255,255,0.75)] md:text-[15px]">
                    One account for matches, chat, and trips — @vnrvjiet.in only.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Right — forms */}
            <div className="relative flex min-h-[380px] flex-1 flex-col overflow-y-auto overflow-x-hidden md:min-h-0 md:overflow-hidden">
              <motion.div
                className="flex w-[200%] flex-1 will-change-transform"
                animate={{ x: slideX }}
                transition={SLIDE}
              >
                <div className="flex w-1/2 shrink-0 flex-col justify-center px-5 py-6 md:px-8 md:py-8">
                  <div className="mx-auto w-full max-w-[380px] space-y-0.5">
                    <p className="hopon-label text-zinc-500 md:hidden">Log in</p>
                    <h1 className="hopon-page-title-sub">Log in</h1>
                    <p className="hopon-body-sm hopon-text-muted md:text-[15px]">Only @vnrvjiet.in accounts allowed</p>
                  </div>
                  <form
                    onSubmit={(e) => void handleLoginSubmit(e)}
                    className="mx-auto mt-4 w-full max-w-[380px] space-y-3"
                  >
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@vnrvjiet.in"
                        className="mt-1.5 h-10"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        className="mt-1.5 h-10"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full pt-1">
                      <Button type="submit" className="h-10 w-full text-sm shadow-glow-brand" disabled={loginSubmitting || loading}>
                        {loginSubmitting ? "Signing in…" : "Log in"}
                      </Button>
                    </motion.div>
                  </form>
                  <p className="mx-auto mt-5 text-center text-xs text-zinc-500 md:hidden">
                    <button type="button" className="font-semibold text-brand-400" onClick={() => setPanel(true)}>
                      Create account
                    </button>
                  </p>
                </div>

                <div className="flex w-1/2 shrink-0 flex-col justify-center px-5 py-6 md:px-8 md:py-8">
                  <div className="mx-auto w-full max-w-[380px] space-y-0.5">
                    <p className="hopon-label text-zinc-500 md:hidden">Sign up</p>
                    <h1 className="hopon-page-title-sub">Create account</h1>
                    <p className="hopon-body-sm hopon-text-muted md:text-[15px]">Only @vnrvjiet.in accounts allowed</p>
                  </div>
                  <form
                    onSubmit={(e) => void handleRegisterSubmit(e)}
                    className="mx-auto mt-4 w-full max-w-[380px] space-y-3"
                  >
                    <div>
                      <Label htmlFor="reg-fullname">Full name</Label>
                      <Input
                        id="reg-fullname"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name as it appears on campus ID"
                        className="mt-1.5 h-10"
                        value={registerFullName}
                        onChange={(e) => setRegisterFullName(e.target.value)}
                        required
                        minLength={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="reg-email">Email</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@vnrvjiet.in"
                        className="mt-1.5 h-10"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="reg-password">Password</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        autoComplete="new-password"
                        className="mt-1.5 h-10"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full pt-1">
                      <Button type="submit" className="h-10 w-full text-sm shadow-glow-brand" disabled={registerSubmitting || loading}>
                        {registerSubmitting ? "Creating…" : "Sign up"}
                      </Button>
                    </motion.div>
                  </form>
                  <p className="mx-auto mt-5 text-center text-xs text-zinc-500 md:hidden">
                    <button type="button" className="font-semibold text-brand-400" onClick={() => setPanel(false)}>
                      Log in instead
                    </button>
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
