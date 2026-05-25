import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, FileText, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getJoinWindow } from "@/routes/dashboard";

export const Route = createFileRoute("/consultation/$id")({
  head: () => ({ meta: [{ title: "Consultation — Elaathi" }] }),
  component: () => <RequireAuth><ConsultationInner /></RequireAuth>,
});

interface Medicine { id: string; name: string; generic_name: string | null; strength: string | null; dosage_form: string | null }
interface RxItem { medicine_id: string; name: string; strength?: string | null; dosage: string; frequency: string; duration: string; instructions: string }

function ConsultationInner() {
  const { id } = Route.useParams();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [consult, setConsult] = useState<any>(null);
  const [otherName, setOtherName] = useState<string>("");
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<RxItem[]>([]);
  const [notes, setNotes] = useState("");
  const [existingRx, setExistingRx] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [, forceTick] = useState(0);

  // Re-evaluate the join window every 30s so the video unlocks/locks automatically.
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: c, error } = await supabase.from("consultations").select("*").eq("id", id).maybeSingle();
      if (error || !c) { toast.error("Consultation not found"); navigate({ to: "/dashboard" }); return; }
      setConsult(c);
      const otherId = user?.id === c.doctor_id ? c.patient_id : c.doctor_id;
      const { data: p } = await supabase.from("profiles").select("full_name").eq("id", otherId).maybeSingle();
      setOtherName(p?.full_name ?? "—");

      const { data: rx } = await supabase.from("prescriptions").select("*").eq("consultation_id", id).maybeSingle();
      if (rx) { setExistingRx(rx); setItems((rx.items as unknown as RxItem[]) ?? []); setNotes(rx.notes ?? ""); }

      const { data: m } = await supabase.from("medicines").select("id, name, generic_name, strength, dosage_form").order("name").limit(500);
      setMeds(m ?? []);
    })();
  }, [id, user, navigate]);

  const filteredMeds = useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return meds.slice(0, 20);
    return meds.filter((m) => m.name.toLowerCase().includes(s) || (m.generic_name ?? "").toLowerCase().includes(s)).slice(0, 20);
  }, [meds, search]);

  const addMed = (m: Medicine) => {
    if (items.find((it) => it.medicine_id === m.id)) return;
    setItems((p) => [...p, { medicine_id: m.id, name: m.name, strength: m.strength, dosage: "", frequency: "1-0-1", duration: "5 days", instructions: "After meals" }]);
    setSearch("");
  };
  const updateItem = (idx: number, patch: Partial<RxItem>) => setItems((p) => p.map((it, i) => i === idx ? { ...it, ...patch } : it));
  const removeItem = (idx: number) => setItems((p) => p.filter((_, i) => i !== idx));

  const savePrescription = async () => {
    if (!user || !consult) return;
    if (items.length === 0) { toast.error("Add at least one medicine"); return; }
    setSaving(true);
    if (existingRx) {
      const { error } = await supabase.from("prescriptions").update({ items: items as any, notes }).eq("id", existingRx.id);
      setSaving(false);
      if (error) return toast.error(error.message);
      toast.success("Prescription updated");
    } else {
      const { data, error } = await supabase.from("prescriptions").insert({
        consultation_id: consult.id, doctor_id: consult.doctor_id, patient_id: consult.patient_id, items: items as any, notes,
      } as any).select().single();
      setSaving(false);
      if (error) return toast.error(error.message);
      setExistingRx(data);
      toast.success("Prescription saved");
    }
  };

  const completeConsult = async () => {
    const { error } = await supabase.from("consultations").update({ status: "completed" }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Consultation completed"); navigate({ to: "/dashboard" }); }
  };

  if (!consult) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;

  const isDoctor = role === "doctor" && user?.id === consult.doctor_id;
  const jitsiSrc = `https://meet.jit.si/elaathi-${consult.room_id}#userInfo.displayName=%22${encodeURIComponent((isDoctor ? "Dr. " : "") + (otherName || "User"))}%22&config.prejoinPageEnabled=false`;
  const win = getJoinWindow(consult.scheduled_time);
  const showVideo = consult.status === "active" && win.canJoin;

  return (
    <div className="h-screen flex flex-col bg-background">
      <header className="border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild><Link to="/dashboard"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <div className="font-semibold">Consultation with {otherName}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant={consult.status === "active" ? "default" : "secondary"}>{consult.status}</Badge>
              {consult.scheduled_time && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(consult.scheduled_time).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {existingRx && (
            <Button variant="outline" size="sm" asChild>
              <Link to="/prescription/$id" params={{ id: existingRx.id }} target="_blank"><FileText className="h-4 w-4 mr-1" />View / Print Rx</Link>
            </Button>
          )}
          {isDoctor && consult.status === "active" && (
            <Button variant="default" size="sm" onClick={completeConsult}><CheckCircle2 className="h-4 w-4 mr-1" />Complete</Button>
          )}
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-2 overflow-hidden">
        <div className="bg-black relative flex items-center justify-center">
          {showVideo ? (
            <iframe
              title="Video call"
              src={jitsiSrc}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="w-full h-full border-0"
            />
          ) : (
            <div className="text-center text-white p-8 max-w-md">
              <Clock className="h-14 w-14 mx-auto mb-4 opacity-70" />
              {consult.status === "pending" && (
                <>
                  <h2 className="text-2xl font-bold mb-2">Awaiting doctor confirmation</h2>
                  <p className="opacity-80">The doctor hasn't accepted this request yet. You'll get a notification once it's confirmed.</p>
                </>
              )}
              {consult.status === "rejected" && (
                <>
                  <h2 className="text-2xl font-bold mb-2">Request declined</h2>
                  <p className="opacity-80">This consultation request was declined.</p>
                </>
              )}
              {consult.status === "completed" && (
                <>
                  <h2 className="text-2xl font-bold mb-2">Consultation completed</h2>
                  <p className="opacity-80">Review the prescription on the right.</p>
                </>
              )}
              {consult.status === "active" && win.status === "early" && (
                <>
                  <h2 className="text-2xl font-bold mb-2">Video opens soon</h2>
                  <p className="opacity-80">{win.msg} — the call link unlocks 30 minutes before your scheduled time.</p>
                  {consult.scheduled_time && (
                    <p className="mt-3 text-sm opacity-70">Scheduled for {new Date(consult.scheduled_time).toLocaleString()}</p>
                  )}
                </>
              )}
              {consult.status === "active" && win.status === "ended" && (
                <>
                  <h2 className="text-2xl font-bold mb-2">Session window ended</h2>
                  <p className="opacity-80">The 30-minute window after the scheduled time has passed. Please book a new consultation if you still need one.</p>
                </>
              )}
            </div>
          )}
        </div>


        <aside className="overflow-y-auto p-4 border-l border-border bg-card">
          <h2 className="font-semibold text-lg mb-1">Prescription</h2>
          <p className="text-xs text-muted-foreground mb-4">{isDoctor ? "Search Medi-Kart and add medicines." : "Read-only view for patient."}</p>

          {isDoctor && (
            <div className="relative mb-4">
              <Input placeholder="Search medicines…" value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && (
                <div className="absolute z-10 mt-1 w-full bg-popover border border-border rounded-lg max-h-64 overflow-y-auto shadow-lg">
                  {filteredMeds.length === 0 ? (
                    <div className="p-3 text-sm text-muted-foreground">No matches. Import medicines from Medi-Kart.</div>
                  ) : filteredMeds.map((m) => (
                    <button key={m.id} type="button" onClick={() => addMed(m)} className="w-full text-left px-3 py-2 hover:bg-accent flex justify-between items-center">
                      <span><span className="font-medium">{m.name}</span> {m.strength && <span className="text-xs text-muted-foreground">· {m.strength}</span>}</span>
                      <Plus className="h-4 w-4 text-primary" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {items.length === 0 && <p className="text-sm text-muted-foreground italic">No medicines added yet.</p>}
            {items.map((it, idx) => (
              <div key={idx} className="rounded-lg border border-border p-3 bg-background">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="font-medium text-sm">{it.name} {it.strength && <span className="text-xs text-muted-foreground">({it.strength})</span>}</div>
                  {isDoctor && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeItem(idx)}><Trash2 className="h-3.5 w-3.5" /></Button>}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Input className="h-8 text-xs" placeholder="Dosage (e.g. 500mg)" value={it.dosage} onChange={(e) => updateItem(idx, { dosage: e.target.value })} disabled={!isDoctor} />
                  <Input className="h-8 text-xs" placeholder="Frequency (1-0-1)" value={it.frequency} onChange={(e) => updateItem(idx, { frequency: e.target.value })} disabled={!isDoctor} />
                  <Input className="h-8 text-xs" placeholder="Duration" value={it.duration} onChange={(e) => updateItem(idx, { duration: e.target.value })} disabled={!isDoctor} />
                  <Input className="h-8 text-xs" placeholder="Instructions" value={it.instructions} onChange={(e) => updateItem(idx, { instructions: e.target.value })} disabled={!isDoctor} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="text-sm font-medium">Notes</label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!isDoctor} placeholder="Additional advice, follow-up notes…" rows={3} />
          </div>

          {isDoctor && (
            <Button className="w-full mt-4" onClick={savePrescription} disabled={saving}>
              {saving ? "Saving…" : existingRx ? "Update Prescription" : "Save Prescription"}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
