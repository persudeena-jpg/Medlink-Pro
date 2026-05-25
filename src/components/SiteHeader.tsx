import { Link, useNavigate } from "@tanstack/react-router";
import { Stethoscope, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { BRAND_NAME } from "@/lib/brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function SiteHeader() {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-2">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "var(--gradient-primary)" }}>
            <Stethoscope className="h-5 w-5 text-primary-foreground" />
          </div>
          <span>{BRAND_NAME}</span>
        </Link>
        <nav className="flex items-center gap-1 flex-wrap">
          <LanguageSwitcher />
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard">{t("nav.dashboard")}</Link>
              </Button>
              {role === "patient" && (
                <>
                  <Button asChild variant="ghost" size="sm"><Link to="/find-doctor">{t("nav.doctors")}</Link></Button>
                  <Button asChild variant="ghost" size="sm"><Link to="/clinics">{t("nav.clinics")}</Link></Button>
                  <Button asChild variant="ghost" size="sm"><Link to="/pharmacy" search={{ from_rx: undefined }}>{t("nav.pharmacy")}</Link></Button>
                  <Button asChild variant="ghost" size="sm"><Link to="/health-records">{t("nav.healthRecords")}</Link></Button>
                </>
              )}
              {role === "hospital" && (
                <Button asChild variant="ghost" size="sm"><Link to="/clinic">{t("nav.myClinic")}</Link></Button>
              )}
              {(role === "doctor" || role === "admin") && (
                <Button asChild variant="ghost" size="sm"><Link to="/medicines">{t("nav.medikart")}</Link></Button>
              )}
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1" /> {t("nav.signOut")}
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/auth">{t("nav.signIn")}</Link></Button>
              <Button asChild size="sm"><Link to="/auth">{t("nav.getStarted")}</Link></Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
