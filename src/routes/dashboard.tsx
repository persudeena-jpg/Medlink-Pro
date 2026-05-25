import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Calendar, FileText, Search, Users, Video, Printer, ShoppingCart, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";

const JOIN_WINDOW_MIN = 30; // minutes before AND after scheduled_time

export function getJoinWindow(scheduled: string | null) {
  if (!scheduled) return { canJoin: true, status: "open" as const, msg: "" };
  const t = new Date(scheduled).getTime();
  const now = Date.now();
  const opensAt = t - JOIN_WINDOW_MIN * 60_000;
  const closesAt = t + JOIN_WINDOW_MIN * 60_000;
  if (now < opensAt) {
    const mins = Math.ceil((opensAt - now) / 60_000);
    const hrs = Math.floor(mins / 60);
    const wait = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
    return { canJoin: false, status: "early" as const, msg: `Opens in ${wait}` };
  }
  if (now > closesAt) return { canJoin: false, status: "ended" as const, msg: "Session window ended" };
  return { canJoin: true, status: "open" as const, msg: "Live now" };
}

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Elaathi" }] }),
  component: () => <RequireAuth><DashboardInner /></RequireAuth>,
});

interface ConsultRow {
  id: string;
  status: "pending" | "active" | "completed" | "rejected";
  scheduled_time: string | null;
  reason: string | null;
  doctor_id: string;
  patient_id: string;
  room_id: string;
  created_at: string;
  doctor_name?: string;
  patient_name?: string;
}

interface RxRow {
  id: string;
  created_at: string;
  doctor_id: string;
  patient_id: string;
  items: any[];
  doctor_name?: string;
  patient_name?: string;
}

function DashboardInner() {
  const { user, role } = useAuth();
  const [items, setItems] = useState<ConsultRow[]>([]);
  const [rxs, setRxs] = useState<RxRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const { data: consults, error } = await supabase
      .from("consultations")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    // hydrate names
    const ids = Array.from(new Set((consults ?? []).flatMap((c) => [c.doctor_id, c.patient_id])));
    const nameMap = new Map<string, string>();
    if (ids.length) {
      const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
      profiles?.forEach((p) => nameMap.set(p.id, p.full_name || "Unnamed"));
    }
    setItems(
      (consults ?? []).map((c) => ({
        ...c,
        doctor_name: nameMap.get(c.doctor_id),
        patient_name: nameMap.get(c.patient_id),
      })) as ConsultRow[]
    );

    // Load prescriptions (RLS already restricts to participants)
    const { data: prescriptions } = await supabase
      .from("prescriptions")
      .select("id, created_at, doctor_id, patient_id, items")
      .order("created_at", { ascending: false });
    const rxIds = Array.from(new Set((prescriptions ?? []).flatMap((r) => [r.doctor_id, r.patient_id])));
    const rxNameMap = new Map(nameMap);
    const missing = rxIds.filter((id) => !rxNameMap.has(id));
    if (missing.length) {
      const { data: extra } = await supabase.from("profiles").select("id, full_name").in("id", missing);
      extra?.forEach((p) => rxNameMap.set(p.id, p.full_name || "Unnamed"));
    }
    setRxs(
      (prescriptions ?? []).map((r) => ({
        ...r,
        items: (r.items as any[]) ?? [],
        doctor_name: rxNameMap.get(r.doctor_id),
        patient_name: rxNameMap.get(r.patient_id),
      })) as RxRow[]
    );

    setLoading(false);
  };

  useEffect(() => {
    load();
    if (!user) return;
    const channel = supabase
      .channel("consultations-watch")
      .on("postgres_changes", { event: "*", schema: "public", table: "consultations" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "prescriptions" }, () => {
        load();
        toast.success("New prescription available!");
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateStatus = async (id: string, status: ConsultRow["status"]) => {
    const { error } = await supabase.from("consultations").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else toast.success(`Consultation ${status}`);
  };

  const [acceptTarget, setAcceptTarget] = useState<ConsultRow | null>(null);
  const [acceptTime, setAcceptTime] = useState("");
  const [accepting, setAccepting] = useState(false);

  const openAccept = (c: ConsultRow) => {
    setAcceptTarget(c);
    const init = c.scheduled_time
      ? new Date(c.scheduled_time)
      : new Date(Date.now() + 30 * 60_000);
    // toLocaleString tweak: get YYYY-MM-DDTHH:mm in local TZ for datetime-local input
    const tzOffset = init.getTimezoneOffset() * 60_000;
    setAcceptTime(new Date(init.getTime() - tzOffset).toISOString().slice(0, 16));
  };

  const confirmAccept = async () => {
    if (!acceptTarget || !acceptTime) return;
    const when = new Date(acceptTime);
    if (when.getTime() < Date.now() - 60_000) { toast.error("Time must be in the future"); return; }
    setAccepting(true);
    const { error } = await supabase
      .from("consultations")
      .update({ status: "active", scheduled_time: when.toISOString() })
      .eq("id", acceptTarget.id);
    setAccepting(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Consultation accepted & scheduled");
    setAcceptTarget(null);
  };

  const pending = items.filter((c) => c.status === "pending");
  const active = items.filter((c) => c.status === "active");
  const past = items.filter((c) => c.status === "completed" || c.status === "rejected");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Welcome back</h1>
            <p className="text-muted-foreground">Signed in as <span className="capitalize font-medium text-foreground">{role}</span></p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {role === "patient" && (
              <>
                <Button asChild><Link to="/find-doctor"><Search className="h-4 w-4 mr-2" />Find Doctor</Link></Button>
                <Button asChild variant="outline"><Link to="/clinics">Clinics</Link></Button>
                <Button asChild variant="outline"><Link to="/pharmacy" search={{ from_rx: undefined }}>Pharmacy</Link></Button>
                <Button asChild variant="outline"><Link to="/orders">My Orders</Link></Button>
              </>
            )}
            {role === "hospital" && (
              <Button asChild><Link to="/clinic">Manage Clinic</Link></Button>
            )}
            {(role === "doctor" || role === "admin") && (
              <>
                <Button asChild variant="outline"><Link to="/medicines">Medi-Kart</Link></Button>
                <Button asChild variant="outline"><Link to="/orders">Orders</Link></Button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <StatCard icon={Calendar} label="Pending" value={pending.length} />
          <StatCard icon={Video} label="Active" value={active.length} />
          <StatCard icon={FileText} label="Past" value={past.length} />
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="space-y-8">
            <Section title="Pending requests" empty="No pending requests." items={pending} role={role} userId={user!.id} onAccept={openAccept} onReject={(id) => updateStatus(id, "rejected")} />
            <Section title="Active consultations" empty="No active consultations." items={active} role={role} userId={user!.id} active />
            <PrescriptionsSection rxs={rxs} role={role} />
            <Section title="History" empty="No past consultations." items={past} role={role} userId={user!.id} />
          </div>
        )}
      </main>

      <Dialog open={!!acceptTarget} onOpenChange={(o) => !o && setAcceptTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept consultation</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Patient: <span className="font-medium text-foreground">{acceptTarget?.patient_name}</span>
            </p>
            {acceptTarget?.reason && <p className="text-sm">{acceptTarget.reason}</p>}
            {acceptTarget?.scheduled_time && (
              <p className="text-xs text-muted-foreground">
                Patient requested: {new Date(acceptTarget.scheduled_time).toLocaleString()}
              </p>
            )}
            <div>
              <Label>Confirm or change scheduled time</Label>
              <Input type="datetime-local" value={acceptTime} onChange={(e) => setAcceptTime(e.target.value)} />
              <p className="text-xs text-muted-foreground mt-1">
                Video link will open 30 minutes before and stay live for 30 minutes after this time.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAcceptTarget(null)}>Cancel</Button>
            <Button onClick={confirmAccept} disabled={accepting}>{accepting ? "Saving…" : "Accept & Schedule"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PrescriptionsSection({ rxs, role }: { rxs: RxRow[]; role: string | null }) {
  if (rxs.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <FileText className="h-5 w-5 text-primary" /> Prescriptions
      </h2>
      <div className="grid gap-3">
        {rxs.map((rx) => {
          const otherName = role === "doctor" ? rx.patient_name : `Dr. ${rx.doctor_name ?? ""}`;
          return (
            <div key={rx.id} className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0">
                <div className="font-medium">{otherName}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {rx.items.length} medicine{rx.items.length === 1 ? "" : "s"} · {new Date(rx.created_at).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-1">
                  {rx.items.map((it: any) => it.name).join(", ")}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" asChild>
                  <Link to="/prescription/$id" params={{ id: rx.id }} target="_blank">
                    <Printer className="h-4 w-4 mr-1" /> View / Print
                  </Link>
                </Button>
                {role === "patient" && (
                  <Button size="sm" asChild>
                    <Link to="/pharmacy" search={{ from_rx: rx.id }}>
                      <ShoppingCart className="h-4 w-4 mr-1" /> Buy on Medi-Kart
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4" style={{ boxShadow: "var(--shadow-card)" }}>
      <div className="h-11 w-11 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
        <Icon className="h-5 w-5 text-primary-foreground" />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function Section({
  title, empty, items, role, userId, active, onAccept, onReject,
}: {
  title: string; empty: string; items: ConsultRow[]; role: string | null; userId: string;
  active?: boolean; onAccept?: (c: ConsultRow) => void; onReject?: (id: string) => void;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="grid gap-3">
          {items.map((c) => {
            const otherName = role === "doctor" ? c.patient_name : c.doctor_name;
            const isDoctor = role === "doctor" && c.doctor_id === userId;
            const win = getJoinWindow(c.scheduled_time);
            return (
              <div key={c.id} className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center gap-3 justify-between">
                <div>
                  <div className="font-medium">{role === "doctor" ? "Patient" : "Doctor"}: {otherName ?? "—"}</div>
                  {c.reason && <div className="text-sm text-muted-foreground mt-0.5">{c.reason}</div>}
                  {c.scheduled_time && (
                    <div className="text-xs text-primary mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(c.scheduled_time).toLocaleString()}
                      {(active || c.status === "active") && (
                        <span className={`ml-2 ${win.canJoin ? "text-success" : "text-muted-foreground"}`}>· {win.msg}</span>
                      )}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-1">Requested {new Date(c.created_at).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={c.status === "active" ? "default" : c.status === "completed" ? "secondary" : "outline"}>{c.status}</Badge>
                  {c.status === "pending" && isDoctor && (
                    <>
                      <Button size="sm" onClick={() => onAccept?.(c)}>Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => onReject?.(c.id)}>Decline</Button>
                    </>
                  )}
                  {(active || c.status === "active") && (
                    win.canJoin ? (
                      <Button size="sm" asChild>
                        <Link to="/consultation/$id" params={{ id: c.id }}><Video className="h-4 w-4 mr-1" />Join</Link>
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" disabled title={win.msg}>
                        <Clock className="h-4 w-4 mr-1" />{win.status === "early" ? win.msg : "Window closed"}
                      </Button>
                    )
                  )}
                  {c.status === "completed" && (
                    <Button size="sm" variant="outline" asChild>
                      <Link to="/consultation/$id" params={{ id: c.id }}>View</Link>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
