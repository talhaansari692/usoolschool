import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div data-tone="blue" className="editorial-panel mx-4 my-10 flex max-w-xl flex-col items-center justify-center rounded-2xl px-5 py-16 text-center sm:mx-auto">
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
