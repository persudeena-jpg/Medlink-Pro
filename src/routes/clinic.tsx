import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, Users, Calendar, Video, CheckCircle2, XCircle, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/clinic")({
  head: () => ({ meta: [{ title: "My Clinic — Elaathi" }] }),
  component: () => <RequireAuth allowRoles={["hospital", "admin"]}><ClinicInner /></RequireAuth>,
});

interface Clinic {
  id: string; owner_id: string; name: string; address: string; city: string;
  phone: string | null; email: string | null; services: string | null; opening_hours: string | null;
}

interface ConsultRow {
  id: string;
  status: "pending" | "active" | "completed" | "rejected";
  appointment_type: string;
  reason: string | null;
  patient_id: string;
  doctor_id: string;
  clinic_id: string | null;
  created_at: string;
  patient_name?: string;
}

function ClinicInner() {
  const { user } = useAuth();
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Clinic>>({});
  const [bookings, setBookings] = useState<ConsultRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const { data: c } = await supabase.from("clinics").select("*").eq("owner_id", user.id).maybeSingle();
    if (c) {
      setClinic(c as Clinic);
      setForm(c);
    }
    // Load bookings (consultations where doctor_id = me OR clinic_id = my clinic)
    const consultsQuery = c
      ? await supabase.from("consultations").select("*")
          .or(`doctor_id.eq.${user.id},clinic_id.eq.${c.id}`)
          .order("created_at", { ascending: false })
      : { data: [], error: null };
    if (consultsQuery.error) toast.error(consultsQuery.error.message);
    const consults = (consultsQuery.data ?? []) as ConsultRow[];
    const ids = Array.from(new Set(consults.map((x) => x.patient_id)));
    if (ids.length) {
      const { data: profs } = await supabase.from("profiles").select("id, full_name").in("id", ids);
      const m = new Map((profs ?? []).map((p) => [p.id, p.full_name]));
      consults.forEach((x) => (x.patient_name = m.get(x.patient_id) ?? "Patient"));
    }
    setBookings(consults);
    setLoading(false);
  };

  useEffect(() => {
    load();
    if (!user) return;
    const channel = supabase
      .channel("clinic-consults")
      .on("postgres_changes", { event: "*", schema: "public", table: "consultations" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const saveProfile = async () => {
    if (!clinic) return;
    const { error } = await supabase.from("clinics").update({
      name: form.name, address: form.address, city: form.city,
      phone: form.phone, email: form.email, services: form.services, opening_hours: form.opening_hours,
    }).eq("id", clinic.id);
    if (error) return toast.error(error.message);
    toast.success("Clinic profile updated");
    setEditing(false);
    load();
  };

  const updateBooking = async (id: string, status: ConsultRow["status"]) => {
    const { error } = await supabase.from("consultations").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else toast.success(`Booking ${status}`);
  };

  const pending = bookings.filter((b) => b.status === "pending");
  const active = bookings.filter((b) => b.status === "active");
  const past = bookings.filter((b) => b.status === "completed" || b.status === "rejected");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Building2 className="h-7 w-7 text-primary" />Hospital Portal</h1>
          <p className="text-muted-foreground">Manage your clinic profile and incoming patient bookings.</p>
        </div>

        {/* Clinic profile */}
        <section className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Clinic Profile</h2>
            {clinic && !editing && (
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil className="h-4 w-4 mr-1" />Edit</Button>
            )}
          </div>
          {!clinic ? (
            <p className="text-muted-foreground">No clinic record found. Contact support.</p>
          ) : editing ? (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2"><Label>Name</Label><Input value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>City</Label><Input value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
              <div><Label>Phone</Label><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Address</Label><Input value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div><Label>Email (display)</Label><Input value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div><Label>Opening hours</Label><Input value={form.opening_hours ?? ""} onChange={(e) => setForm({ ...form, opening_hours: e.target.value })} placeholder="Mon–Sat 9am–6pm" /></div>
              <div className="md:col-span-2"><Label>Services</Label><Textarea value={form.services ?? ""} onChange={(e) => setForm({ ...form, services: e.target.value })} placeholder="Cardiology, Pediatrics, Diagnostics…" /></div>
              <div className="md:col-span-2 flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { setEditing(false); setForm(clinic); }}>Cancel</Button>
                <Button onClick={saveProfile}><Save className="h-4 w-4 mr-1" />Save</Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-2 md:grid-cols-2 text-sm">
              <div><span className="text-muted-foreground">Name: </span><span className="font-medium">{clinic.name}</span></div>
              <div><span className="text-muted-foreground">City: </span>{clinic.city || "—"}</div>
              <div className="md:col-span-2"><span className="text-muted-foreground">Address: </span>{clinic.address || "—"}</div>
              <div><span className="text-muted-foreground">Phone: </span>{clinic.phone || "—"}</div>
              <div><span className="text-muted-foreground">Hours: </span>{clinic.opening_hours || "—"}</div>
              <div className="md:col-span-2"><span className="text-muted-foreground">Services: </span>{clinic.services || "—"}</div>
            </div>
          )}
        </section>

        {/* Bookings */}
        <section>
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Calendar className="h-5 w-5" />Real-time Bookings</h2>
          {loading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm">No bookings yet. Patients can find your clinic at <Link to="/clinics" className="text-primary underline">/clinics</Link>.</p>
          ) : (
            <div className="space-y-6">
              <BookingGroup title="Pending" items={pending} onAccept={(id) => updateBooking(id, "active")} onReject={(id) => updateBooking(id, "rejected")} />
              <BookingGroup title="Active / Confirmed" items={active} showJoin />
              <BookingGroup title="Past" items={past} />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function BookingGroup({ title, items, onAccept, onReject, showJoin }: {
  title: string; items: ConsultRow[]; onAccept?: (id: string) => void; onReject?: (id: string) => void; showJoin?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">{title}</h3>
      <div className="grid gap-3">
        {items.map((b) => (
          <div key={b.id} className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-medium flex items-center gap-2 flex-wrap">
                <Users className="h-4 w-4 text-primary" />
                {b.patient_name ?? "Patient"}
                <Badge variant={b.appointment_type === "in_person" ? "default" : "secondary"} className="text-xs">
                  {b.appointment_type === "in_person" ? "Face-to-Face" : "Video"}
                </Badge>
              </div>
              {b.reason && <p className="text-sm text-muted-foreground mt-0.5">{b.reason}</p>}
              <p className="text-xs text-muted-foreground mt-1">{new Date(b.created_at).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={b.status === "active" ? "default" : b.status === "completed" ? "secondary" : "outline"}>{b.status}</Badge>
              {onAccept && (
                <>
                  <Button size="sm" onClick={() => onAccept(b.id)}><CheckCircle2 className="h-4 w-4 mr-1" />Accept</Button>
                  <Button size="sm" variant="outline" onClick={() => onReject?.(b.id)}><XCircle className="h-4 w-4 mr-1" />Decline</Button>
                </>
              )}
              {showJoin && b.appointment_type === "video" && (
                <Button size="sm" asChild><Link to="/consultation/$id" params={{ id: b.id }}><Video className="h-4 w-4 mr-1" />Join</Link></Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
