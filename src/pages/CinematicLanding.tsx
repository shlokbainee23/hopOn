import { LandingExperience } from "@/components/landing/LandingExperience";
import { useAuth } from "@/context/AuthContext";

/**
 * Public premium landing — full-viewport scroll narrative at `/`.
 */
export default function CinematicLandingPage() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen min-h-[100dvh] items-center justify-center bg-[#0F0C0A]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#FF6A1A] border-t-transparent" />
      </div>
    );
  }

  return <LandingExperience />;
}
