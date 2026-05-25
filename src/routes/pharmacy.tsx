import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Pill, Search, ShoppingCart, Plus, Minus, Trash2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export const Route = createFileRoute("/pharmacy")({
  head: () => ({ meta: [{ title: "Pharmacy — Elaathi" }] }),
  validateSearch: (s: Record<string, unknown>): { from_rx?: string } => ({ from_rx: typeof s.from_rx === "string" ? s.from_rx : undefined }),
  component: () => <RequireAuth allowRoles={["patient"]}><PharmacyInner /></RequireAuth>,
});

interface Medicine {
  id: string; name: string; generic_name: string | null; strength: string | null;
  dosage_form: string | null; manufacturer: string | null;
}
interface Pharmacy { id: string; name: string; city: string; address: string; phone: string | null; delivery_available: boolean }
interface CartItem { medicine_id: string; name: string; strength: string | null; price: number; qty: number }

const DEFAULT_PRICE = 25; // local placeholder unit price

function PharmacyInner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { from_rx } = Route.useSearch();
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pickedPharmacy, setPickedPharmacy] = useState<string>("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    (async () => {
      const [{ data: m }, { data: p }] = await Promise.all([
        supabase.from("medicines").select("id, name, generic_name, strength, dosage_form, manufacturer").order("name").limit(500),
        supabase.from("pharmacies").select("id, name, city, address, phone, delivery_available").order("name"),
      ]);
      setMeds((m ?? []) as Medicine[]);
      setPharmacies((p ?? []) as Pharmacy[]);

      // Auto-fill cart from a saved prescription
      if (from_rx) {
        const { data: rx } = await supabase.from("prescriptions").select("items").eq("id", from_rx).maybeSingle();
        const rxItems = (rx?.items as any[]) ?? [];
        if (rxItems.length) {
          setCart(rxItems.map((it) => ({
            medicine_id: it.medicine_id,
            name: it.name,
            strength: it.strength ?? null,
            price: DEFAULT_PRICE,
            qty: 1,
          })));
          toast.success(`${rxItems.length} prescribed medicine(s) added to cart`);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from_rx]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    if (!s) return meds.slice(0, 60);
    return meds.filter((m) => m.name.toLowerCase().includes(s) || (m.generic_name ?? "").toLowerCase().includes(s)).slice(0, 100);
  }, [meds, q]);

  const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const addToCart = (m: Medicine) => {
    setCart((p) => {
      const found = p.find((x) => x.medicine_id === m.id);
      if (found) return p.map((x) => x.medicine_id === m.id ? { ...x, qty: x.qty + 1 } : x);
      return [...p, { medicine_id: m.id, name: m.name, strength: m.strength, price: DEFAULT_PRICE, qty: 1 }];
    });
    toast.success(`${m.name} added to cart`);
  };
  const setQty = (id: string, qty: number) =>
    setCart((p) => qty <= 0 ? p.filter((x) => x.medicine_id !== id) : p.map((x) => x.medicine_id === id ? { ...x, qty } : x));

  const placeOrder = async () => {
    if (!user || cart.length === 0 || !pickedPharmacy) { toast.error("Select a pharmacy and add items"); return; }
    if (!address.trim()) { toast.error("Delivery address required"); return; }
    setPlacing(true);
    const { data: order, error } = await supabase.from("medicine_orders").insert({
      patient_id: user.id, pharmacy_id: pickedPharmacy,
      delivery_address: address, contact_phone: phone, notes,
      total_amount: cartTotal,
    } as any).select().single();
    if (error || !order) { setPlacing(false); toast.error(error?.message ?? "Order failed"); return; }
    const items = cart.map((c) => ({
      order_id: order.id, medicine_id: c.medicine_id, name: c.name,
      strength: c.strength, unit_price: c.price, quantity: c.qty,
    }));
    const { error: itErr } = await supabase.from("order_items").insert(items as any);
    setPlacing(false);
    if (itErr) { toast.error(itErr.message); return; }
    toast.success("Order placed!");
    setCart([]); setCheckoutOpen(false); setAddress(""); setPhone(""); setNotes(""); setPickedPharmacy("");
    navigate({ to: "/orders" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2"><Pill className="h-7 w-7 text-primary" />Pharmacy</h1>
            <p className="text-muted-foreground">Order medicines from a preferred pharmacy and get them delivered.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate({ to: "/orders" })}>My Orders</Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button><ShoppingCart className="h-4 w-4 mr-2" />Cart {cart.length > 0 && <Badge variant="secondary" className="ml-2">{cart.length}</Badge>}</Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader><SheetTitle>Your cart</SheetTitle></SheetHeader>
                <div className="flex-1 overflow-y-auto py-4 space-y-2">
                  {cart.length === 0 ? <p className="text-sm text-muted-foreground text-center py-10">Cart is empty</p> :
                    cart.map((c) => (
                      <div key={c.medicine_id} className="border border-border rounded-lg p-3">
                        <div className="flex justify-between">
                          <div className="font-medium text-sm">{c.name} {c.strength && <span className="text-xs text-muted-foreground">· {c.strength}</span>}</div>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setQty(c.medicine_id, 0)}><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setQty(c.medicine_id, c.qty - 1)}><Minus className="h-3 w-3" /></Button>
                            <span className="text-sm w-6 text-center">{c.qty}</span>
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setQty(c.medicine_id, c.qty + 1)}><Plus className="h-3 w-3" /></Button>
                          </div>
                          <div className="text-sm font-semibold">₹{(c.price * c.qty).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex justify-between font-semibold"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div>
                  <Button className="w-full" disabled={cart.length === 0} onClick={() => setCheckoutOpen(true)}>Checkout</Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="relative max-w-xl mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10 h-11" placeholder="Search medicines…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {filtered.length === 0 ? (
          <p className="text-muted-foreground">No medicines match your search.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => (
              <div key={m.id} className="rounded-xl border border-border bg-card p-4 flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{m.name}</div>
                  {m.generic_name && <div className="text-xs text-muted-foreground truncate">{m.generic_name}</div>}
                  <div className="text-xs text-muted-foreground mt-1">{[m.strength, m.dosage_form].filter(Boolean).join(" · ")}</div>
                  <div className="text-sm font-semibold mt-2">₹{DEFAULT_PRICE}</div>
                </div>
                <Button size="sm" onClick={() => addToCart(m)}><Plus className="h-3.5 w-3.5" /></Button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Checkout</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Choose pharmacy</Label>
              {pharmacies.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No pharmacies available yet.</p>
              ) : (
                <div className="space-y-2 mt-1 max-h-48 overflow-y-auto">
                  {pharmacies.map((p) => (
                    <label key={p.id} className={`flex items-start gap-2 border rounded-lg p-3 cursor-pointer ${pickedPharmacy === p.id ? "border-primary bg-accent" : "border-border"}`}>
                      <input type="radio" className="mt-1" name="pharm" checked={pickedPharmacy === p.id} onChange={() => setPickedPharmacy(p.id)} />
                      <div className="flex-1">
                        <div className="font-medium text-sm flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.city} · {p.phone ?? "—"}</div>
                        {p.delivery_available && <Badge variant="secondary" className="text-xs mt-1">Delivery</Badge>}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div><Label>Delivery address</Label><Textarea value={address} onChange={(e) => setAddress(e.target.value)} required /></div>
            <div><Label>Contact phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div><Label>Notes (optional)</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} /></div>
            <div className="flex justify-between font-semibold pt-2 border-t border-border">
              <span>Total</span><span>₹{cartTotal.toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
            <Button onClick={placeOrder} disabled={placing || !pickedPharmacy}>{placing ? "Placing…" : "Place Order"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
