import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Onboarding - Khata Pro",
  description: "Complete your Khata Pro setup",
};

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl space-y-8">
        {children}
      </div>
    </div>
  );
}
