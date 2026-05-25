import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Building2, MapPin, Phone, Clock, Video, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/clinics")({
  head: () => ({ meta: [{ title: "Find a Clinic — Elaathi" }] }),
  component: () => <RequireAuth allowRoles={["patient"]}><ClinicsInner /></RequireAuth>,
});

interface Clinic {
  id: string; owner_id: string; name: string; address: string; city: string;
  phone: string | null; email: string | null; services: string | null; opening_hours: string | null;
}

function ClinicsInner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState<Clinic | null>(null);
  const [type, setType] = useState<"in_person" | "video">("in_person");
  const [reason, setReason] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from("clinics").select("*").order("name");
      if (error) toast.error(error.message);
      setClinics((data ?? []) as Clinic[]);
      setLoading(false);
    })();
  }, []);

  const filtered = clinics.filter((c) => {
    const s = q.toLowerCase().trim();
    if (!s) return true;
    return c.name.toLowerCase().includes(s) || c.city.toLowerCase().includes(s) || (c.services ?? "").toLowerCase().includes(s);
  });

  const book = async () => {
    if (!picked || !user) return;
    if (!preferredTime) { toast.error("Pick a preferred date & time"); return; }
    const when = new Date(preferredTime);
    if (when.getTime() < Date.now()) { toast.error("Time must be in the future"); return; }
    setBusy(true);
    const { error } = await supabase
      .from("consultations")
      .insert({
        doctor_id: picked.owner_id,
        patient_id: user.id,
        reason,
        appointment_type: type,
        clinic_id: picked.id,
        scheduled_time: when.toISOString(),
      } as any);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(type === "in_person" ? "Face-to-face appointment requested!" : "Video consultation requested!");
    setPicked(null);
    setReason("");
    setPreferredTime("");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Preferred Clinics & Hospitals</h1>
        <p className="text-muted-foreground mb-6">Book a real-time face-to-face consultation at the clinic of your choice.</p>
        <div className="relative max-w-xl mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10 h-11" placeholder="Search by name, city, or service…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl">
            <Building2 className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No clinics yet. Hospitals can sign up to list theirs.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <div key={c.id} className="rounded-2xl border border-border bg-card p-5 flex flex-col" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{c.name}</h3>
                    {c.city && <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{c.city}</p>}
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground flex-1">
                  {c.address && <p className="line-clamp-2">{c.address}</p>}
                  {c.phone && <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{c.phone}</p>}
                  {c.opening_hours && <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{c.opening_hours}</p>}
                  {c.services && <p className="text-xs italic mt-2">{c.services}</p>}
                </div>
                <Button className="w-full mt-4" onClick={() => setPicked(c)}>
                  <Users className="h-4 w-4 mr-2" />Book Consultation
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!picked} onOpenChange={(o) => !o && setPicked(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book at {picked?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">Consultation type</Label>
              <RadioGroup value={type} onValueChange={(v) => setType(v as typeof type)} className="grid grid-cols-2 gap-2">
                {([
                  { v: "in_person", label: "Face-to-Face", icon: Users, desc: "Visit the clinic" },
                  { v: "video", label: "Video Call", icon: Video, desc: "Online consult" },
                ] as const).map((o) => (
                  <label key={o.v} className={`flex flex-col items-start gap-1 rounded-lg border p-3 cursor-pointer transition ${type === o.v ? "border-primary bg-accent" : "border-border"}`}>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value={o.v} id={o.v} />
                      <o.icon className="h-4 w-4" />
                      <span className="font-medium text-sm">{o.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground ml-6">{o.desc}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <div>
              <Label>Preferred date & time</Label>
              <Input
                type="datetime-local"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                min={new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">Video link opens 30 min before and stays live for 30 min after the scheduled time.</p>
            </div>
            <div>
              <Label>Reason (optional)</Label>
              <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Briefly describe your concern…" maxLength={500} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPicked(null)}>Cancel</Button>
            <Button onClick={book} disabled={busy}>{busy ? "Sending…" : "Send Request"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
