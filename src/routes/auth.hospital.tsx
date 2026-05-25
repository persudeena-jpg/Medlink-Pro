import { useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Stethoscope } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { AuthCard } from "@/components/AuthForms";

export const Route = createFileRoute("/auth/hospital")({
  head: () => ({ meta: [{ title: "Hospital sign in — Elaathi" }] }),
  component: HospitalAuth,
});

function HospitalAuth() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!loading && user) navigate({ to: "/dashboard", replace: true }); }, [user, loading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: "var(--gradient-hero)" }}>
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-6 text-primary-foreground">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-card"><Stethoscope className="h-5 w-5 text-primary" /></div>
          <span className="text-xl font-bold">Elaathi</span>
        </Link>
        <AuthCard role="hospital" title="Hospital / Clinic portal" subtitle="Manage your clinic and bookings." />
      </div>
    </div>
  );
}
