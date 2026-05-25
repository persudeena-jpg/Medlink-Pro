import { useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";

export type SignupRole = "patient" | "doctor" | "hospital";

type PortalRpcParams = {
  _role: SignupRole;
  _full_name: string;
  _hospital_name: string;
  _specialization: string;
  _license_no: string;
  _clinic_name: string;
  _address: string;
  _city: string;
  _phone: string;
};

type PortalRpcClient = {
  rpc: (
    fn: "ensure_user_portal",
    params: PortalRpcParams,
  ) => Promise<{ data: SignupRole | null; error: { message: string } | null }>;
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

async function ensurePortal(role: SignupRole, form?: Record<string, string>) {
  const portalClient = supabase as unknown as PortalRpcClient;
  const { data, error } = await portalClient.rpc("ensure_user_portal", {
    _role: role,
    _full_name: form?.full_name ?? "",
    _hospital_name: form?.hospital_name ?? "",
    _specialization: form?.specialization ?? "",
    _license_no: form?.license_no ?? "",
    _clinic_name: form?.clinic_name ?? "",
    _address: form?.address ?? "",
    _city: form?.city ?? "",
    _phone: form?.phone ?? "",
  });
  if (error) throw error;
  return data as SignupRole;
}

const baseSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "At least 6 characters"),
  full_name: z.string().trim().min(2, "Full name required").max(100),
});

export function SignInForm({ role }: { role: SignupRole }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { refreshRole } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { data: signInData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) {
      try {
        const { data: userData } = await supabase.auth.getUser();
        const metadataRole = userData.user?.user_metadata?.role;
        const intendedRole: SignupRole =
          metadataRole === "patient" || metadataRole === "doctor" || metadataRole === "hospital"
            ? metadataRole
            : role;
        const actualRole = await ensurePortal(intendedRole);
        if (actualRole !== role) {
          await supabase.auth.signOut();
          setBusy(false);
          return toast.error(
            `This account belongs to the ${actualRole} portal. Please use the correct sign-in.`,
          );
        }
      } catch (portalError: unknown) {
        await supabase.auth.signOut();
        setBusy(false);
        return toast.error(getErrorMessage(portalError, "Could not prepare your portal."));
      }
    }
    setBusy(false);
    if (error) return toast.error(error.message);
    await refreshRole(signInData.user?.id);
    toast.success("Welcome back!");
    navigate({ to: "/dashboard", replace: true });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </div>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export function SignUpForm({ role }: { role: SignupRole }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    hospital_name: "",
    specialization: "",
    license_no: "",
    clinic_name: "",
    address: "",
    city: "",
    phone: "",
  });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { refreshRole } = useAuth();

  const update = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = baseSchema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (role === "hospital" && !form.clinic_name.trim()) return toast.error("Clinic name required");

    setBusy(true);
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          full_name: form.full_name,
          role,
          hospital_name: form.hospital_name,
          specialization: form.specialization,
          license_no: form.license_no,
          clinic_name: form.clinic_name,
          address: form.address,
          city: form.city,
          phone: form.phone,
        },
      },
    });
    if (!error) {
      try {
        await ensurePortal(role, form);
      } catch (portalError: unknown) {
        setBusy(false);
        return toast.error(
          getErrorMessage(
            portalError,
            "Account created, but portal setup failed. Please sign in again.",
          ),
        );
      }
    }
    setBusy(false);
    if (error) return toast.error(error.message);
    await refreshRole(signUpData.user?.id);
    toast.success("Account created — welcome!");
    navigate({ to: "/dashboard", replace: true });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="full_name">
          {role === "hospital" ? "Contact person name" : "Full name"}
        </Label>
        <Input
          id="full_name"
          value={form.full_name}
          onChange={(e) => update("full_name", e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="su-email">Email</Label>
        <Input
          id="su-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="su-password">Password</Label>
        <Input
          id="su-password"
          type="password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          required
          minLength={6}
        />
      </div>
      {role === "doctor" && (
        <div className="space-y-3 rounded-lg bg-muted/50 p-3">
          <div>
            <Label htmlFor="hospital_name">Hospital / Clinic</Label>
            <Input
              id="hospital_name"
              value={form.hospital_name}
              onChange={(e) => update("hospital_name", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="specialization">Specialization</Label>
            <Input
              id="specialization"
              value={form.specialization}
              onChange={(e) => update("specialization", e.target.value)}
              placeholder="e.g. Cardiology"
            />
          </div>
          <div>
            <Label htmlFor="license_no">License Number</Label>
            <Input
              id="license_no"
              value={form.license_no}
              onChange={(e) => update("license_no", e.target.value)}
            />
          </div>
        </div>
      )}
      {role === "hospital" && (
        <div className="space-y-3 rounded-lg bg-muted/50 p-3">
          <div>
            <Label htmlFor="clinic_name">Clinic / Hospital name</Label>
            <Input
              id="clinic_name"
              value={form.clinic_name}
              onChange={(e) => update("clinic_name", e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </div>
        </div>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}

export function AuthCard({
  role,
  title,
  subtitle,
}: {
  role: SignupRole;
  title: string;
  subtitle: string;
}) {
  return (
    <div
      className="bg-card rounded-2xl p-6 border border-border"
      style={{ boxShadow: "var(--shadow-elegant)" }}
    >
      <div className="mb-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <Tabs defaultValue="signin">
        <TabsList className="grid grid-cols-2 w-full mb-4">
          <TabsTrigger value="signin">Sign in</TabsTrigger>
          <TabsTrigger value="signup">Create account</TabsTrigger>
        </TabsList>
        <TabsContent value="signin">
          <SignInForm role={role} />
        </TabsContent>
        <TabsContent value="signup">
          <SignUpForm role={role} />
        </TabsContent>
      </Tabs>
      <div className="mt-4 text-center text-xs text-muted-foreground">
        Wrong portal?{" "}
        <Link to="/auth" className="text-primary underline">
          Choose another role
        </Link>
      </div>
    </div>
  );
}
