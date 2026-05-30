"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Mail className="h-8 w-8 text-primary" />
      </div>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          We sent a verification email to{" "}
          <strong className="text-foreground">{email || "your email address"}</strong>
        </p>
        <p className="text-xs text-muted-foreground">
          Click the link in the email to verify your account, then sign in.
        </p>
      </div>

      <div className="space-y-3">
        <Button className="w-full" onClick={() => router.push("/login")}>
          Go to Sign In
        </Button>
        {email && (
          <p className="text-xs text-muted-foreground">
            Didn&apos;t receive the email?{" "}
            <button
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                fetch("/api/auth/resend-verification", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email }),
                })
                  .then((res) => res.json())
                  .then((data) => {
                    if (data.error) setError(data.error);
                  })
                  .catch(() => setError("Failed to resend. Please try again."))
                  .finally(() => setLoading(false));
              }}
              disabled={loading}
              className="font-medium text-primary hover:underline"
            >
              {loading ? "Sending..." : "Resend email"}
            </button>
          </p>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Verify your email"
      description="Almost there! Check your inbox"
    >
      <Suspense fallback={<div className="text-center text-sm text-muted-foreground">Loading...</div>}>
        <VerifyEmailContent />
      </Suspense>
    </AuthCard>
  );
}
