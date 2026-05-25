import { createFileRoute, Link } from "@tanstack/react-router";
import { Stethoscope, Video, FileText, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elaathi — Telemedicine Made Simple" },
      { name: "description", content: "Book a doctor, attend video consultations, and receive instant digital prescriptions on Elaathi." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 opacity-30" style={{ background: "var(--gradient-hero)" }} />
          <div className="container mx-auto px-4 py-24 md:py-32 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-sm text-muted-foreground mb-6">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" /> Doctors online now
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground max-w-4xl mx-auto leading-[1.05]">
              Healthcare that moves <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>at your speed</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Find verified doctors, book a video consultation, and get a digital prescription you can print — all in one place.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="h-12 px-7 text-base">
                <Link to="/auth/patient">I'm a Patient <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-7 text-base">
                <Link to="/auth/doctor">I'm a Doctor</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-7 text-base">
                <Link to="/auth/hospital">I'm a Hospital / Clinic</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Stethoscope, title: "Search & Book", desc: "Find verified doctors and request a consultation in one tap." },
            { icon: Video, title: "Video or Face-to-Face", desc: "Choose a real-time video call or visit your preferred clinic in person." },
            { icon: FileText, title: "Digital Prescriptions", desc: "Doctors prescribe from a master Medi-Kart catalog. Patients print a clean PDF." },
            { icon: ShieldCheck, title: "Pharmacy Delivery", desc: "Order medicines from a preferred pharmacy and track your order until delivery." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="h-11 w-11 rounded-xl flex items-center justify-center mb-4" style={{ background: "var(--gradient-primary)" }}>
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-muted-foreground text-sm mt-2">{f.desc}</p>
            </div>
          ))}
        </section>

        <section className="container mx-auto px-4 pb-24">
          <div className="rounded-3xl p-10 md:p-16 text-center text-primary-foreground" style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-elegant)" }}>
            <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-3xl md:text-4xl font-bold">Multi-tenant by design</h2>
            <p className="mt-3 opacity-90 max-w-xl mx-auto">Doctors only see their own patients. Patients only see their own records. Strict data isolation enforced at the database layer.</p>
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Elaathi. Care, connected.
      </footer>
    </div>
  );
}
