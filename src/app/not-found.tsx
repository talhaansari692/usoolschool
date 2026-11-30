import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--primary)]">
        404
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        The page you are looking for does not exist or is scheduled for an
        upcoming phase.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </Button>
    </div>
  );
}
