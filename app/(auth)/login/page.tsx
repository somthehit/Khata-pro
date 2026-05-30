"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

import { loginSchema } from "@/lib/validations/auth";

import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  // Track login attempts for rate-limit awareness
  const [attempts, setAttempts] = useState(0);
  const RATE_LIMIT = 5;

  const isRateLimited = attempts >= RATE_LIMIT;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setFieldErrors({});

      if (isRateLimited) {
        setError("Too many attempts. Please try again later.");
        return;
      }

      const parsed = loginSchema.safeParse({ email, password });
      if (!parsed.success) {
        const fields: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          if (issue.path[0]) {
            fields[String(issue.path[0])] = issue.message;
          }
        }
        setFieldErrors(fields);
        return;
      }

      setLoading(true);

      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          setAttempts((prev) => prev + 1);
          setError(data.error ?? "Incorrect email or password");
          return;
        }

        if (!data.user?.email_confirmed_at) {
          setError("Please verify your email before signing in.");
          return;
        }

        if (data.mfaRequired) {
          router.push(`/mfa/challenge?userId=${data.user.id}&rememberMe=${rememberMe}`);
          return;
        }

        localStorage.setItem("remember_me", JSON.stringify(rememberMe));

        if (!rememberMe) {
          const onUnload = () => navigator.sendBeacon("/api/auth/logout");
          window.addEventListener("beforeunload", onUnload);
          setTimeout(() => window.removeEventListener("beforeunload", onUnload), 1000);
        }

        setAttempts(0);

        if (data.primaryOrg?.slug) {
          router.push(`/${data.primaryOrg.slug}/overview`);
        } else {
          router.push("/overview");
        }
        router.refresh();
      } catch {
        setError("Something went wrong. Please try again");
      } finally {
        setLoading(false);
      }
    },
    [email, password, rememberMe, router, isRateLimited],
  );

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your Khata Pro workspace"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            autoFocus
            disabled={loading || isRateLimited}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            required
          />
          {fieldErrors.email && (
            <p id="email-error" className="text-xs text-destructive">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground hover:text-primary"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              disabled={loading || isRateLimited}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
              required
              className="pr-10"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="password-error" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              id="remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
              disabled={loading || isRateLimited}
            />
            <Label
              htmlFor="remember"
              className="text-sm font-normal leading-none"
            >
              Remember me
            </Label>
          </div>
          {attempts > 0 && !error && (
            <span className="text-xs text-muted-foreground">
              {RATE_LIMIT - attempts} attempt{RATE_LIMIT - attempts !== 1 ? "s" : ""} remaining
            </span>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive animate-in fade-in slide-in-from-top-1 duration-200"
          >
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading || isRateLimited}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : isRateLimited ? (
            "Too many attempts"
          ) : (
            "Sign In"
          )}
        </Button>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3 w-3" />
          <span>Protected with 256-bit encryption</span>
        </div>
      </form>
    </AuthCard>
  );
}
