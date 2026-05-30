"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";

import { organizationSchema, onboardingPreferencesSchema, type OrganizationInput, type OnboardingPreferencesInput } from "@/lib/validations/auth";
import { ORGANIZATION_TYPES } from "@/lib/constants/org";
import { NEPAL_PROVINCES, NEPAL_DISTRICTS } from "@/lib/constants/nepal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Step = "organization" | "preferences" | "creating";

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("organization");
  const [error, setError] = useState<string | null>(null);
  const [panChecking, setPanChecking] = useState(false);

  const orgForm = useForm<OrganizationInput>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { orgName: "", pan: "", orgType: "proprietorship", phone: "", address: "", province: "", district: "", municipality: "" },
    mode: "onChange",
  });

  const selectedProvince = orgForm.watch("province");
  const districts = selectedProvince ? NEPAL_DISTRICTS[selectedProvince] ?? [] : [];

  const prefForm = useForm<OnboardingPreferencesInput>({
    resolver: zodResolver(onboardingPreferencesSchema),
    defaultValues: { fiscalYearFormat: "BS", defaultCurrency: "NPR", taxSystem: "VAT", invoicePrefix: "INV-" },
    mode: "onChange",
  });

  const checkPanExists = useCallback(async (pan: string) => {
    if (pan.length !== 9) return;
    setPanChecking(true);
    try {
      const res = await fetch("/api/validation/pan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pan }),
      });
      const data = await res.json();
      if (data.exists) {
        orgForm.setError("pan", { message: "This PAN is already registered" });
      }
    } catch {
      // ignore
    } finally {
      setPanChecking(false);
    }
  }, [orgForm]);

  const handleOrgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    orgForm.handleSubmit(() => setStep("preferences"))(e);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const prefValid = await prefForm.trigger();
    if (!prefValid) return;

    setStep("creating");

    try {
      const orgValues = orgForm.getValues();
      const prefValues = prefForm.getValues();

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...orgValues,
          preferences: prefValues,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to complete onboarding");
      }

      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("preferences");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.08),transparent_50%)]" />
      <Card className="w-full max-w-xl border-0 shadow-lg sm:border">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">
            KP
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            {step === "organization" ? "Set up your organization" :
             step === "preferences" ? "Accounting Preferences" :
             "Creating your workspace..."}
          </CardTitle>
          <CardDescription>
            {step === "organization" ? "Tell us about your business" :
             step === "preferences" ? "Configure your accounting settings" :
             "Please wait while we set up your Khata Pro environment"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Step indicator */}
          {step !== "creating" && (
            <div className="mb-8 flex items-center justify-center gap-4">
              {[
                { num: 1, label: "Organization", key: "organization" as const },
                { num: 2, label: "Preferences", key: "preferences" as const },
              ].map((s, i) => (
                <div key={s.key} className="flex items-center gap-2">
                  <div className={`flex items-center gap-2 ${step === s.key ? "text-primary font-medium" : "text-muted-foreground"}`}>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                      step === s.key ? "bg-primary text-primary-foreground" :
                      step === "preferences" && s.key === "organization" ? "bg-primary/20 text-primary" :
                      "bg-secondary"
                    }`}>
                      {step === "preferences" && s.key === "organization" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        s.num
                      )}
                    </div>
                    <span className="hidden sm:inline">{s.label}</span>
                  </div>
                  {i === 0 && <div className="h-px w-12 bg-border" />}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Step 1: Organization Setup */}
          {step === "organization" && (
            <form onSubmit={handleOrgSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization Name <span className="text-destructive">*</span></Label>
                <Input
                  id="orgName"
                  placeholder="e.g. Sharma Traders"
                  {...orgForm.register("orgName")}
                />
                {orgForm.formState.errors.orgName && <p className="text-xs text-destructive">{orgForm.formState.errors.orgName.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="orgType">Organization Type <span className="text-destructive">*</span></Label>
                  <select
                    id="orgType"
                    {...orgForm.register("orgType")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {ORGANIZATION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pan">PAN / VAT Number</Label>
                  <Input
                    id="pan"
                    placeholder="9-digit PAN"
                    maxLength={9}
                    {...orgForm.register("pan", {
                      onBlur: (e) => {
                        if (e.target.value && !orgForm.formState.errors.pan) {
                          checkPanExists(e.target.value);
                        }
                      },
                    })}
                  />
                  {panChecking && <p className="text-xs text-muted-foreground">Checking...</p>}
                  {orgForm.formState.errors.pan && <p className="text-xs text-destructive">{orgForm.formState.errors.pan.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" placeholder="98XXXXXXXX" {...orgForm.register("phone")} />
                  {orgForm.formState.errors.phone && <p className="text-xs text-destructive">{orgForm.formState.errors.phone.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" placeholder="Street / Ward" {...orgForm.register("address")} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="province">Province</Label>
                  <select
                    id="province"
                    {...orgForm.register("province")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Select province</option>
                    {NEPAL_PROVINCES.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <select
                    id="district"
                    {...orgForm.register("district")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    disabled={!selectedProvince}
                  >
                    <option value="">Select district</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="municipality">Municipality</Label>
                  <Input id="municipality" placeholder="e.g. KMC" {...orgForm.register("municipality")} />
                </div>
              </div>

              <Button type="submit" className="w-full mt-6">
                Continue
              </Button>
            </form>
          )}

          {/* Step 2: Accounting Preferences */}
          {step === "preferences" && (
            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fiscal Year Format</Label>
                  <select
                    {...prefForm.register("fiscalYearFormat")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="BS">Bikram Sambat (BS)</option>
                    <option value="AD">Gregorian (AD)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Tax System</Label>
                  <select
                    {...prefForm.register("taxSystem")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="VAT">VAT Registered</option>
                    <option value="PAN">PAN Registered</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Currency</Label>
                  <select
                    {...prefForm.register("defaultCurrency")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="NPR">Nepalese Rupee (NPR)</option>
                    <option value="USD">US Dollar (USD)</option>
                    <option value="INR">Indian Rupee (INR)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
                  <Input id="invoicePrefix" placeholder="INV-" {...prefForm.register("invoicePrefix")} />
                  {prefForm.formState.errors.invoicePrefix && <p className="text-xs text-destructive">{prefForm.formState.errors.invoicePrefix.message}</p>}
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("organization")}>
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Complete Setup
                </Button>
              </div>
            </form>
          )}

          {/* Step 3: Creating Workspace */}
          {step === "creating" && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg font-medium">Initializing your workspace...</p>
              <p className="text-sm text-muted-foreground">Setting up chart of accounts and fiscal year</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
