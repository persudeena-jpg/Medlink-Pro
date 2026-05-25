import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Stethoscope, Building2, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export const Route = createFileRoute("/find-doctor")({
  head: () => ({ meta: [{ title: "Find a Doctor — Elaathi" }] }),
  component: () => <RequireAuth allowRoles={["patient"]}><FindDoctorInner /></RequireAuth>,
});

interface DoctorRow {
  user_id: string;
  hospital_name: string;
  specialization: string;
  license_no: string;
  bio: string | null;
  full_name: string;
}

function FindDoctorInner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState<DoctorRow | null>(null);
  const [reason, setReason] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: dps, error } = await supabase.from("doctor_profiles").select("user_id, hospital_name, specialization, license_no, bio");
      if (error) { toast.error(error.message); setLoading(false); return; }
      const ids = (dps ?? []).map((d) => d.user_id);
      const { data: profs } = ids.length
        ? await supabase.from("profiles").select("id, full_name").in("id", ids)
        : { data: [] as { id: string; full_name: string }[] };
      const nameMap = new Map((profs ?? []).map((p) => [p.id, p.full_name]));
      setDocs((dps ?? []).map((d) => ({ ...d, full_name: nameMap.get(d.user_id) ?? "Doctor" })) as DoctorRow[]);
      setLoading(false);
    })();
  }, []);

  const filtered = docs.filter((d) => {
    const s = q.toLowerCase().trim();
    if (!s) return true;
    return d.full_name.toLowerCase().includes(s) || d.hospital_name.toLowerCase().includes(s) || d.specialization.toLowerCase().includes(s);
  });

  const book = async () => {
    if (!picked || !user) return;
    if (!preferredTime) { toast.error("Pick a preferred date & time"); return; }
    const when = new Date(preferredTime);
    if (when.getTime() < Date.now()) { toast.error("Time must be in the future"); return; }
    setBusy(true);
    const { data, error } = await supabase
      .from("consultations")
      .insert({ doctor_id: picked.user_id, patient_id: user.id, reason, scheduled_time: when.toISOString() })
      .select("id")
      .single();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Consultation requested! Doctor will confirm the time.");
    setPicked(null);
    setReason("");
    setPreferredTime("");
    if (data) navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Find a Doctor</h1>
        <p className="text-muted-foreground mb-6">Search by name, hospital, or specialization.</p>
        <div className="relative max-w-xl mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10 h-11" placeholder="e.g. Cardiology, Dr. Mehta, Apollo…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl">
            <Stethoscope className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No doctors found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d) => (
              <div key={d.user_id} className="rounded-2xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center text-primary-foreground font-bold" style={{ background: "var(--gradient-primary)" }}>
                    {d.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{d.full_name}</h3>
                    <p className="text-sm text-primary">{d.specialization || "General Practice"}</p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  {d.hospital_name && <p className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{d.hospital_name}</p>}
                  {d.license_no && <p className="flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5" />License {d.license_no}</p>}
                </div>
                <Button className="w-full mt-4" onClick={() => setPicked(d)}>Book Consultation</Button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!picked} onOpenChange={(o) => !o && setPicked(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request consultation with {picked?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{picked?.specialization} · {picked?.hospital_name}</p>
            <div>
              <label className="text-sm font-medium">Preferred date & time</label>
              <Input
                type="datetime-local"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                min={new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">The doctor can confirm or propose a different time. Video link opens 30 min before and stays live for 30 min after the scheduled time.</p>
            </div>
            <div>
              <label className="text-sm font-medium">Reason (optional)</label>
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
