import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth, type AppRole } from "@/lib/auth-context";

export function RequireAuth({ children, allowRoles }: { children: ReactNode; allowRoles?: AppRole[] }) {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/auth", replace: true });
      return;
    }
    if (allowRoles && role && !allowRoles.includes(role)) {
      navigate({ to: "/dashboard", replace: true });
    }
  }, [user, role, loading, allowRoles, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );
  }
  return <>{children}</>;
}
