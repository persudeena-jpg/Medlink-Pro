import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/prescription/$id")({
  head: () => ({ meta: [{ title: "Prescription — Elaathi" }] }),
  component: () => <RequireAuth><PrescriptionView /></RequireAuth>,
});

interface RxItem { name: string; strength?: string | null; dosage: string; frequency: string; duration: string; instructions: string }

function PrescriptionView() {
  const { id } = Route.useParams();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data: rx } = await supabase.from("prescriptions").select("*").eq("id", id).maybeSingle();
      if (!rx) return;
      const { data: doctor } = await supabase.from("profiles").select("full_name").eq("id", rx.doctor_id).maybeSingle();
      const { data: docProfile } = await supabase.from("doctor_profiles").select("*").eq("user_id", rx.doctor_id).maybeSingle();
      const { data: patient } = await supabase.from("profiles").select("full_name").eq("id", rx.patient_id).maybeSingle();
      setData({ rx, doctor, docProfile, patient });
    })();
  }, [id]);

  if (!data) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  const items = (data.rx.items as unknown as RxItem[]) ?? [];

  return (
    <div className="min-h-screen bg-muted/30 py-8 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto px-4 print:px-0">
        <div className="flex justify-end mb-4 print:hidden">
          <Button onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" />Print</Button>
        </div>

        <div className="bg-card border border-border rounded-2xl p-10 print:border-0 print:rounded-none print:p-12 print:shadow-none" style={{ boxShadow: "var(--shadow-card)" }}>
          <header className="border-b border-border pb-6 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-primary">Dr. {data.doctor?.full_name}</h1>
              <p className="text-sm text-foreground mt-1">{data.docProfile?.specialization}</p>
              <p className="text-sm text-muted-foreground">{data.docProfile?.hospital_name}</p>
              {data.docProfile?.license_no && <p className="text-xs text-muted-foreground mt-2">License No: {data.docProfile.license_no}</p>}
              {data.docProfile?.contact_details && <p className="text-xs text-muted-foreground">{data.docProfile.contact_details}</p>}
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary">℞</div>
              <p className="text-xs text-muted-foreground mt-2">Date: {new Date(data.rx.created_at).toLocaleDateString()}</p>
            </div>
          </header>

          <section className="py-4 border-b border-border">
            <p className="text-sm"><span className="text-muted-foreground">Patient:</span> <span className="font-medium">{data.patient?.full_name}</span></p>
          </section>

          <section className="py-6">
            <h2 className="font-semibold mb-3">Medications</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="py-2">#</th>
                  <th className="py-2">Medicine</th>
                  <th className="py-2">Dosage</th>
                  <th className="py-2">Freq</th>
                  <th className="py-2">Duration</th>
                  <th className="py-2">Instructions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2">{i + 1}</td>
                    <td className="py-2 font-medium">{it.name}{it.strength ? ` (${it.strength})` : ""}</td>
                    <td className="py-2">{it.dosage}</td>
                    <td className="py-2">{it.frequency}</td>
                    <td className="py-2">{it.duration}</td>
                    <td className="py-2">{it.instructions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {data.rx.notes && (
            <section className="py-4 border-t border-border">
              <h3 className="font-semibold mb-2">Notes</h3>
              <p className="text-sm whitespace-pre-wrap">{data.rx.notes}</p>
            </section>
          )}

          <footer className="pt-10 mt-6 border-t border-border flex justify-end">
            <div className="text-right">
              <div className="border-b border-foreground w-48 mb-1" />
              <p className="text-xs text-muted-foreground">Doctor's Signature</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
