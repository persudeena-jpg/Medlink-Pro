import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Papa from "papaparse";
import { Upload, Trash2, Download, Pill } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

export const Route = createFileRoute("/medicines")({
  head: () => ({ meta: [{ title: "Medi-Kart — Elaathi" }] }),
  component: () => <RequireAuth allowRoles={["doctor", "admin"]}><MedicinesInner /></RequireAuth>,
});

interface Medicine {
  id: string; name: string; generic_name: string | null; description: string | null;
  dosage_form: string | null; strength: string | null; manufacturer: string | null;
}

const REQUIRED = ["name"] as const;
const OPTIONAL = ["generic_name", "description", "dosage_form", "strength", "manufacturer"] as const;

function MedicinesInner() {
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [previewRows, setPreviewRows] = useState<Record<string, string>[] | null>(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("medicines").select("*").order("name").limit(1000);
    if (error) toast.error(error.message);
    setMeds((data ?? []) as Medicine[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = meds.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
      complete: (res) => {
        const rows = (res.data ?? []).filter((r) => Object.values(r).some((v) => v?.trim()));
        if (rows.length === 0) { toast.error("CSV is empty"); return; }
        const headers = Object.keys(rows[0]);
        const missing = REQUIRED.filter((c) => !headers.includes(c));
        if (missing.length) {
          toast.error(`Missing required columns: ${missing.join(", ")}`);
          return;
        }
        setPreviewRows(rows);
      },
      error: (err) => toast.error(`CSV parse error: ${err.message}`),
    });
    if (fileRef.current) fileRef.current.value = "";
  };

  const confirmImport = async () => {
    if (!previewRows) return;
    setImporting(true);
    // 1. Delete all existing
    const { error: delErr } = await supabase.from("medicines").delete().not("id", "is", null);
    if (delErr) { toast.error(`Delete failed: ${delErr.message}`); setImporting(false); return; }
    // 2. Insert in chunks
    const allCols = ["name", ...OPTIONAL] as const;
    const cleaned = previewRows.map((r) => {
      const obj: Record<string, string | null> = {};
      for (const c of allCols) obj[c] = (r[c] ?? "").trim() || null;
      obj.name = obj.name ?? "";
      return obj;
    }).filter((r) => r.name);
    const chunkSize = 500;
    for (let i = 0; i < cleaned.length; i += chunkSize) {
      const chunk = cleaned.slice(i, i + chunkSize);
      const { error } = await supabase.from("medicines").insert(chunk as any);
      if (error) { toast.error(`Insert failed at row ${i}: ${error.message}`); setImporting(false); return; }
    }
    setImporting(false);
    setPreviewRows(null);
    toast.success(`Imported ${cleaned.length} medicines`);
    load();
  };

  const downloadTemplate = () => {
    const csv = "name,generic_name,description,dosage_form,strength,manufacturer\nParacetamol,Acetaminophen,Pain reliever,Tablet,500mg,Acme Pharma\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "medicines-template.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const deleteMed = async (id: string) => {
    const { error } = await supabase.from("medicines").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { setMeds((p) => p.filter((m) => m.id !== id)); toast.success("Deleted"); }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2"><Pill className="h-7 w-7 text-primary" />Medi-Kart</h1>
            <p className="text-muted-foreground">Master medicine catalog. Imports replace the existing list.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate}><Download className="h-4 w-4 mr-2" />Template</Button>
            <Button onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4 mr-2" />Import CSV</Button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-accent/30 p-4 mb-6 text-sm">
          <p><span className="font-semibold">Required column:</span> <code className="bg-muted px-1.5 py-0.5 rounded">name</code></p>
          <p className="mt-1"><span className="font-semibold">Optional:</span> <code className="bg-muted px-1.5 py-0.5 rounded">{OPTIONAL.join(", ")}</code></p>
          <p className="text-muted-foreground mt-1 text-xs">Headers are case-insensitive and spaces are converted to underscores.</p>
        </div>

        <Input className="max-w-md mb-4" placeholder="Search medicines…" value={q} onChange={(e) => setQ(e.target.value)} />

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="px-4 py-2 text-xs text-muted-foreground border-b border-border">{filtered.length} of {meds.length} medicines</div>
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No medicines yet. Upload a CSV to populate Medi-Kart.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-2">Name</th><th className="px-4 py-2">Generic</th>
                    <th className="px-4 py-2">Strength</th><th className="px-4 py-2">Form</th>
                    <th className="px-4 py-2">Manufacturer</th><th className="px-4 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 200).map((m) => (
                    <tr key={m.id} className="border-t border-border">
                      <td className="px-4 py-2 font-medium">{m.name}</td>
                      <td className="px-4 py-2 text-muted-foreground">{m.generic_name}</td>
                      <td className="px-4 py-2">{m.strength}</td>
                      <td className="px-4 py-2">{m.dosage_form}</td>
                      <td className="px-4 py-2 text-muted-foreground">{m.manufacturer}</td>
                      <td className="px-4 py-2"><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteMed(m.id)}><Trash2 className="h-3.5 w-3.5" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length > 200 && <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border">Showing first 200 rows. Use search to filter.</div>}
            </div>
          )}
        </div>
      </main>

      <Dialog open={!!previewRows} onOpenChange={(o) => !o && setPreviewRows(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Confirm import</DialogTitle>
            <DialogDescription>
              This will <span className="font-semibold text-destructive">replace all existing medicines</span> with {previewRows?.length} rows from your CSV. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {previewRows && (
            <div className="max-h-64 overflow-y-auto border border-border rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-muted sticky top-0"><tr>{Object.keys(previewRows[0]).map((h) => <th key={h} className="px-2 py-1.5 text-left">{h}</th>)}</tr></thead>
                <tbody>
                  {previewRows.slice(0, 10).map((r, i) => (
                    <tr key={i} className="border-t border-border">
                      {Object.keys(previewRows[0]).map((h) => <td key={h} className="px-2 py-1">{r[h]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              {previewRows.length > 10 && <div className="px-2 py-1.5 text-xs text-muted-foreground bg-muted/30">…and {previewRows.length - 10} more rows</div>}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewRows(null)}>Cancel</Button>
            <Button onClick={confirmImport} disabled={importing}>{importing ? "Importing…" : "Replace & Import"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
