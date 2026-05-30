"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, KeyRound } from "lucide-react";

import { registerSchema, organizationSchema, type RegisterInput, type OrganizationInput } from "@/lib/validations/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORGANIZATION_TYPES } from "@/lib/constants/organization";

type Step = "account" | "organization" | "verify";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("account");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailChecking, setEmailChecking] = useState(false);
  const [panChecking, setPanChecking] = useState(false);
  const [regNoChecking, setRegNoChecking] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [registeredUserId, setRegisteredUserId] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const codeInputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === "verify" && !verified) {
      codeInputs.current[0]?.focus();
    }
  }, [step, verified]);

  const handleCodeChange = useCallback((index: number, value: string) => {
    if (value.length > 1) return;
    const next = [...code];
    next[index] = value;
    setCode(next);
    if (value && index < 5) {
      codeInputs.current[index + 1]?.focus();
    }
  }, [code]);

  const handleCodeKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      codeInputs.current[index - 1]?.focus();
    }
  }, [code]);

  const accountForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    mode: "onChange",
  });

  const orgForm = useForm<OrganizationInput>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { orgName: "", pan: "", registrationNo: "", orgType: "proprietorship", phone: "", address: "" },
    mode: "onChange",
  });

  const checkEmailExists = useCallback(async (email: string) => {
    setEmailChecking(true);
    try {
      const res = await fetch("/api/validation/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.exists) {
        accountForm.setError("email", { message: "Email is already registered" });
      }
    } catch {
      // ignore
    } finally {
      setEmailChecking(false);
    }
  }, [accountForm]);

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

  const checkRegistrationNoExists = useCallback(async (regNo: string) => {
    if (regNo.length < 7) return;
    setRegNoChecking(true);
    try {
      const res = await fetch("/api/validation/registration-no", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationNo: regNo }),
      });
      const data = await res.json();
      if (data.exists) {
        orgForm.setError("registrationNo", { message: "This registration number is already in use" });
      }
    } catch {
      // ignore
    } finally {
      setRegNoChecking(false);
    }
  }, [orgForm]);

  const handleAccountSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      accountForm.handleSubmit(
        () => setStep("organization"),
        (errors) => {
          const first = Object.values(errors).find(Boolean);
          if (first?.message) setError(first.message as string);
        },
      )(e);
    },
    [accountForm],
  );

  const handleFinalSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      const valid = await orgForm.trigger();
      if (!valid) {
        const first = Object.values(orgForm.formState.errors).find(Boolean);
        if (first?.message) setError(first.message as string);
        return;
      }

      setLoading(true);

      try {
        const account = accountForm.getValues();
        const org = orgForm.getValues();

        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: account.email,
            password: account.password,
            name: account.name,
            orgName: org.orgName,
            orgType: org.orgType || "proprietorship",
            pan: org.pan || undefined,
            registrationNo: org.registrationNo || undefined,
            phone: org.phone || undefined,
          }),
        });

        let data: Record<string, unknown>;
        try {
          data = await res.json();
        } catch {
          const text = await res.text();
          console.error("Register failed — not JSON:", text);
          setError(`Server error (${res.status})`);
          setLoading(false);
          return;
        }

        if (!res.ok) {
          console.error("Register failed:", data, "status:", res.status);
          setError((data?.error as string) ?? `Server error (${res.status})`);
          setLoading(false);
          return;
        }

        setRegisteredEmail(account.email);
        setRegisteredUserId((data as { user?: { id: string } }).user?.id ?? "");
        setStep("verify");
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [accountForm, orgForm],
  );

  return (
    <AuthCard
      title={
        step === "account" ? "Create your account" :
        step === "organization" ? "Set up your organization" :
        "Verify your email"
      }
      description={
        step === "account" ? "Get started with Khata Pro" :
        step === "organization" ? "Tell us about your business" :
        "Almost there! Check your inbox"
      }
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Already have an account? Sign in
        </Link>
      }
    >
      {/* Step indicator */}
      <div className="mb-6 flex items-center gap-2">
        {(["account", "organization", "verify"] as const).map((s, i) => {
          const stepIndex = ["account", "organization", "verify"].indexOf(step);
          const stepNum = ["account", "organization", "verify"].indexOf(s);
          const isCompleted = stepIndex > stepNum;
          const isActive = step === s;

          return (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : isCompleted
                    ? "bg-primary/20 text-primary"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  i + 1
                )}
              </div>
              <span className={`text-xs ${isActive ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                {s === "account" ? "Account" : s === "organization" ? "Organization" : "Verify"}
              </span>
              {i < 2 && <div className={`h-px w-6 ${isCompleted ? "bg-primary/30" : "bg-border"}`} />}
            </div>
          );
        })}
      </div>

      {/* Step 1 — Account */}
      {step === "account" && (
        <form onSubmit={handleAccountSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name <span className="text-destructive">*</span></Label>
            <Input
              id="name" placeholder="Ram Sharma" autoComplete="name"
              {...accountForm.register("name")}
              aria-invalid={!!accountForm.formState.errors.name}
            />
            {accountForm.formState.errors.name && (
              <p className="text-xs text-destructive">{accountForm.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
            <Input
              id="email" type="email" placeholder="name@example.com" autoComplete="email"
              {...accountForm.register("email", {
                onBlur: (e) => {
                  if (e.target.value && !accountForm.formState.errors.email) {
                    checkEmailExists(e.target.value);
                  }
                },
              })}
              aria-invalid={!!accountForm.formState.errors.email}
            />
            {emailChecking && <p className="text-xs text-muted-foreground">Checking...</p>}
            {accountForm.formState.errors.email && (
              <p className="text-xs text-destructive">{accountForm.formState.errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password <span className="text-destructive">*</span></Label>
            <PasswordInput
              id="password" autoComplete="new-password" showStrengthMeter
              {...accountForm.register("password")}
              aria-invalid={!!accountForm.formState.errors.password}
            />
            {accountForm.formState.errors.password && (
              <p className="text-xs text-destructive">{accountForm.formState.errors.password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password <span className="text-destructive">*</span></Label>
            <PasswordInput
              id="confirmPassword" autoComplete="new-password"
              {...accountForm.register("confirmPassword")}
              aria-invalid={!!accountForm.formState.errors.confirmPassword}
            />
            {accountForm.formState.errors.confirmPassword && (
              <p className="text-xs text-destructive">{accountForm.formState.errors.confirmPassword.message}</p>
            )}
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={emailChecking}>
            Continue
          </Button>
        </form>
      )}

      {/* Step 2 — Organization */}
      {step === "organization" && (
        <form onSubmit={handleFinalSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orgName">Organization Name <span className="text-destructive">*</span></Label>
            <Input
              id="orgName" placeholder="Sharma Traders"
              {...orgForm.register("orgName")}
              aria-invalid={!!orgForm.formState.errors.orgName}
            />
            {orgForm.formState.errors.orgName && (
              <p className="text-xs text-destructive">{orgForm.formState.errors.orgName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgType">Organization Type <span className="text-destructive">*</span></Label>
            <Select
              onValueChange={(value) => orgForm.setValue("orgType", value, { shouldValidate: true })}
              defaultValue={orgForm.getValues("orgType") || "proprietorship"}
            >
              <SelectTrigger id="orgType" aria-invalid={!!orgForm.formState.errors.orgType}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {ORGANIZATION_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {orgForm.formState.errors.orgType && (
              <p className="text-xs text-destructive">{orgForm.formState.errors.orgType.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pan">
              PAN Number <span className="text-xs text-muted-foreground">(required for IRD)</span>
            </Label>
            <Input
              id="pan" placeholder="123456789" maxLength={9}
              {...orgForm.register("pan", {
                onBlur: (e) => {
                  if (e.target.value && !orgForm.formState.errors.pan) {
                    checkPanExists(e.target.value);
                  }
                },
              })}
              aria-invalid={!!orgForm.formState.errors.pan}
            />
            {panChecking && <p className="text-xs text-muted-foreground">Checking...</p>}
            {orgForm.formState.errors.pan && (
              <p className="text-xs text-destructive">{orgForm.formState.errors.pan.message}</p>
            )}
            {!orgForm.formState.errors.pan && !panChecking && (
              <p className="text-xs text-muted-foreground">Nepal IRD Permanent Account Number (9 digits)</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationNo">
              Registration Number <span className="text-xs text-muted-foreground">(company/coop registration)</span>
            </Label>
            <Input
              id="registrationNo" placeholder="1234567" maxLength={15}
              {...orgForm.register("registrationNo", {
                onBlur: (e) => {
                  if (e.target.value && !orgForm.formState.errors.registrationNo) {
                    checkRegistrationNoExists(e.target.value);
                  }
                },
              })}
              aria-invalid={!!orgForm.formState.errors.registrationNo}
            />
            {regNoChecking && <p className="text-xs text-muted-foreground">Checking...</p>}
            {orgForm.formState.errors.registrationNo && (
              <p className="text-xs text-destructive">{orgForm.formState.errors.registrationNo.message}</p>
            )}
            {!orgForm.formState.errors.registrationNo && !regNoChecking && (
              <p className="text-xs text-muted-foreground">Company or cooperative registration number (7-15 digits)</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number</Label>
            <Input
              id="phone" type="tel" placeholder="98XXXXXXXX" autoComplete="tel"
              {...orgForm.register("phone")}
              aria-invalid={!!orgForm.formState.errors.phone}
            />
            {orgForm.formState.errors.phone && (
              <p className="text-xs text-destructive">{orgForm.formState.errors.phone.message}</p>
            )}
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => { setStep("account"); setError(null); }} className="flex-1">
              Back
            </Button>
            <Button type="submit" disabled={loading || panChecking} className="flex-1">
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</>
              ) : (
                "Create Account"
              )}
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-primary">Terms of Service</Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-primary">Privacy Policy</Link>
          </p>
        </form>
      )}

      {/* Step 3 — Verify Code */}
      {step === "verify" && !verified && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <KeyRound className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-4 space-y-1">
              <p className="text-sm text-muted-foreground">
                Enter the 6-digit code sent to{" "}
                <strong className="text-foreground">{registeredEmail}</strong>
              </p>
              <p className="text-xs text-muted-foreground">Code expires in 30 minutes</p>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {code.map((digit, i) => (
              <Input
                key={i}
                ref={(el) => { codeInputs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeChange(i, e.target.value)}
                onKeyDown={(e) => handleCodeKeyDown(i, e)}
                className="h-14 w-12 text-center text-lg font-bold tabular-nums"
                aria-label={`Digit ${i + 1}`}
              />
            ))}
          </div>

          <Button
            className="w-full"
            disabled={code.some((d) => !d) || verifying}
            onClick={async () => {
              setError(null);
              setVerifying(true);
              const fullCode = code.join("");
              try {
                const res = await fetch("/api/auth/verify-code", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email: registeredEmail, code: fullCode }),
                });
                const data = await res.json();
                if (!res.ok) {
                  setError(data.error || "Invalid code");
                  setCode(["", "", "", "", "", ""]);
                  codeInputs.current[0]?.focus();
                } else {
                  setVerified(true);
                }
              } catch {
                setError("Network error. Please try again.");
              } finally {
                setVerifying(false);
              }
            }}
          >
            {verifying ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</>
            ) : (
              "Verify Email"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Didn&apos;t receive the code?{" "}
            <button
              type="button"
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  const res = await fetch("/api/auth/resend-code", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: registeredEmail }),
                  });
                  const data = await res.json();
                  if (data.error) setError(data.error);
                  else setCode(["", "", "", "", "", ""]);
                } catch {
                  setError("Failed to resend. Please try again.");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="font-medium text-primary hover:underline"
            >
              {loading ? "Sending..." : "Resend code"}
            </button>
          </p>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step 3b — Verified Success */}
      {step === "verify" && verified && (
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Email verified!</h3>
            <p className="text-sm text-muted-foreground">
              Your account is ready. You can now sign in.
            </p>
          </div>

          <Button className="w-full" onClick={() => router.push("/login")}>
            Go to Sign In
          </Button>
        </div>
      )}
    </AuthCard>
  );
}
