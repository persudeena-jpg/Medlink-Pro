import { useEffect } from "react";
import { createFileRoute, useNavigate, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Stethoscope, User, Building2, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Choose your portal — Elaathi" },
      {
        name: "description",
        content: "Sign in to Elaathi as a Patient, Doctor, or Hospital / Clinic.",
      },
    ],
  }),
  component: AuthRoute,
});

function AuthRoute() {
  const location = useLocation();
  if (location.pathname !== "/auth") return <Outlet />;
  return <AuthChooser />;
}

const portals = [
  {
    to: "/auth/patient" as const,
    title: "Patient",
    desc: "Find doctors, book consultations, order medicines.",
    icon: User,
  },
  {
    to: "/auth/doctor" as const,
    title: "Doctor",
    desc: "Consult patients, write digital prescriptions.",
    icon: Stethoscope,
  },
  {
    to: "/auth/hospital" as const,
    title: "Hospital / Clinic",
    desc: "Manage your clinic, accept patient bookings.",
    icon: Building2,
  },
];

function AuthChooser() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard", replace: true });
  }, [user, loading, navigate]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
      style={{ background: "var(--gradient-hero)" }}
    >
      <Link to="/" className="flex items-center justify-center gap-2 mb-8 text-primary-foreground">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-card">
          <Stethoscope className="h-5 w-5 text-primary" />
        </div>
        <span className="text-xl font-bold">Elaathi</span>
      </Link>
      <div className="w-full max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground text-center mb-2">
          Choose your portal
        </h1>
        <p className="text-primary-foreground/80 text-center mb-8">
          Each role has a dedicated sign-in for the right experience.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {portals.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              className="group bg-card rounded-2xl p-6 border border-border hover:border-primary transition-all hover:-translate-y-1"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div
                className="h-12 w-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: "var(--gradient-primary)" }}
              >
                <p.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-lg">{p.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{p.desc}</p>
              <div className="mt-4 text-sm text-primary font-medium flex items-center gap-1">
                Continue <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
