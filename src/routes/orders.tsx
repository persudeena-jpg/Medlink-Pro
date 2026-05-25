import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Package, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — Elaathi" }] }),
  component: () => <RequireAuth><OrdersInner /></RequireAuth>,
});

interface Order {
  id: string; patient_id: string; pharmacy_id: string; status: string;
  delivery_address: string; total_amount: number; created_at: string;
  pharmacy_name?: string;
  items?: { name: string; quantity: number; unit_price: number; strength: string | null }[];
}

function OrdersInner() {
  const { user, role } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase.from("medicine_orders").select("*").order("created_at", { ascending: false });
    if (error) { toast.error(error.message); setLoading(false); return; }
    const ordersData = (data ?? []) as Order[];
    const pIds = Array.from(new Set(ordersData.map((o) => o.pharmacy_id)));
    if (pIds.length) {
      const { data: pharms } = await supabase.from("pharmacies").select("id, name").in("id", pIds);
      const m = new Map((pharms ?? []).map((p) => [p.id, p.name]));
      ordersData.forEach((o) => (o.pharmacy_name = m.get(o.pharmacy_id) ?? "Pharmacy"));
    }
    const ids = ordersData.map((o) => o.id);
    if (ids.length) {
      const { data: itemsData } = await supabase.from("order_items").select("order_id, name, quantity, unit_price, strength").in("order_id", ids);
      const grouped = new Map<string, Order["items"]>();
      (itemsData ?? []).forEach((it: any) => {
        const list = grouped.get(it.order_id) ?? [];
        list.push({ name: it.name, quantity: it.quantity, unit_price: Number(it.unit_price), strength: it.strength });
        grouped.set(it.order_id, list);
      });
      ordersData.forEach((o) => (o.items = grouped.get(o.id) ?? []));
    }
    setOrders(ordersData);
    setLoading(false);
  };

  useEffect(() => {
    load();
    if (!user) return;
    const ch = supabase.channel("orders-watch")
      .on("postgres_changes", { event: "*", schema: "public", table: "medicine_orders" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("medicine_orders").update({ status: status as any }).eq("id", id);
    if (error) toast.error(error.message); else toast.success(`Order ${status}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold flex items-center gap-2 mb-1"><ShoppingBag className="h-7 w-7 text-primary" />Medicine Orders</h1>
        <p className="text-muted-foreground mb-6">{role === "patient" ? "Your pharmacy orders" : "Orders sent to your pharmacy"}</p>

        {loading ? <p className="text-muted-foreground">Loading…</p> : orders.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl">
            <Package className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No orders yet.</p>
            {role === "patient" && (
              <Button asChild className="mt-4"><Link to="/pharmacy" search={{ from_rx: undefined }}>Browse Pharmacy</Link></Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap justify-between gap-3 items-start">
                  <div>
                    <div className="font-semibold">{o.pharmacy_name}</div>
                    <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground mt-1">Deliver to: {o.delivery_address}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={o.status === "delivered" ? "secondary" : o.status === "cancelled" ? "outline" : "default"}>{o.status}</Badge>
                    <span className="font-semibold">₹{Number(o.total_amount).toFixed(2)}</span>
                  </div>
                </div>
                <ul className="mt-3 text-sm space-y-1">
                  {(o.items ?? []).map((it, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{it.name} {it.strength && <span className="text-xs text-muted-foreground">({it.strength})</span>} × {it.quantity}</span>
                      <span className="text-muted-foreground">₹{(it.unit_price * it.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
                {role !== "patient" && o.status === "pending" && (
                  <div className="flex gap-2 mt-3 justify-end">
                    <Button size="sm" variant="outline" onClick={() => updateStatus(o.id, "cancelled")}>Cancel</Button>
                    <Button size="sm" onClick={() => updateStatus(o.id, "confirmed")}>Confirm</Button>
                  </div>
                )}
                {role !== "patient" && o.status === "confirmed" && (
                  <div className="flex gap-2 mt-3 justify-end">
                    <Button size="sm" onClick={() => updateStatus(o.id, "dispatched")}>Mark Dispatched</Button>
                  </div>
                )}
                {role !== "patient" && o.status === "dispatched" && (
                  <div className="flex gap-2 mt-3 justify-end">
                    <Button size="sm" onClick={() => updateStatus(o.id, "delivered")}>Mark Delivered</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
