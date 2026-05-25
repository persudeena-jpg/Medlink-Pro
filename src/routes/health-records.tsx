import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ClipboardList, Plus, Trash2, FileText } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

type Category = "allergy" | "condition" | "medication" | "surgery" | "lab" | "vaccination" | "note";

interface Record {
  id: string;
  patient_id: string;
  title: string;
  category: Category;
  description: string | null;
  record_date: string | null;
  file_url: string | null;
  created_at: string;
}

export const Route = createFileRoute("/health-records")({
  head: () => ({ meta: [{ title: "Health Records — MediLink Pro" }] }),
  component: () => <RequireAuth allowRoles={["patient"]}><RecordsInner /></RequireAuth>,
});

function RecordsInner() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<{ title: string; category: Category; description: string; record_date: string; file_url: string }>({
    title: "", category: "note", description: "", record_date: "", file_url: "",
  });

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("health_records")
      .select("*")
      .eq("patient_id", user.id)
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRecords((data ?? []) as Record[]);
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user]);

  const save = async () => {
    if (!user) return;
    if (!form.title.trim()) return toast.error("Title is required");
    setBusy(true);
    const { error } = await supabase.from("health_records").insert({
      patient_id: user.id,
      title: form.title.trim(),
      category: form.category,
      description: form.description || null,
      record_date: form.record_date || null,
      file_url: form.file_url || null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(t("records.saved"));
    setOpen(false);
    setForm({ title: "", category: "note", description: "", record_date: "", file_url: "" });
    load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("health_records").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(t("records.deleted"));
    load();
  };

  const categories: Category[] = ["allergy", "condition", "medication", "surgery", "lab", "vaccination", "note"];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ClipboardList className="h-7 w-7 text-primary" />
              {t("records.title")}
            </h1>
            <p className="text-muted-foreground max-w-2xl mt-1">{t("records.sub")}</p>
          </div>
          <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" />{t("records.add")}</Button>
        </div>

        {loading ? (
          <p className="text-muted-foreground">{t("common.loading")}</p>
        ) : records.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl">
            <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">{t("records.empty")}</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {records.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-card p-4 flex justify-between gap-3" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold">{r.title}</h3>
                    <Badge variant="secondary" className="text-xs capitalize">{t(`records.categories.${r.category}`)}</Badge>
                  </div>
                  {r.record_date && <p className="text-xs text-muted-foreground mt-0.5">{new Date(r.record_date).toLocaleDateString()}</p>}
                  {r.description && <p className="text-sm mt-2 whitespace-pre-wrap">{r.description}</p>}
                  {r.file_url && <a href={r.file_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline mt-1 inline-block">Open file</a>}
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("records.add")}</DialogTitle>
            <DialogDescription>{t("records.sub")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label>{t("records.recordTitle")}</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div>
              <Label>{t("records.category")}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as Category })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c} value={c}>{t(`records.categories.${c}`)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t("records.date")}</Label><Input type="date" value={form.record_date} onChange={(e) => setForm({ ...form, record_date: e.target.value })} /></div>
            <div><Label>{t("records.description")}</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div><Label>{t("records.fileUrl")}</Label><Input value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="https://…" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={save} disabled={busy}>{busy ? t("common.loading") : t("common.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
