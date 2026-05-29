import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="mb-2 text-4xl font-bold">404</h2>
      <p className="mb-6 text-muted-foreground">
        Page not found
      </p>
      <Link
        href="/"
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
      >
        Return Home
      </Link>
    </div>
  );
}
