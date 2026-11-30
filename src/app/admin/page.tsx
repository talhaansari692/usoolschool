import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <Badge>Role: ADMIN</Badge>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
        Admin Console
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Platform Governance &amp; Audit</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[var(--ink-secondary)]">
          Admin role verified for {user.email}. User management, course
          approvals, coupons, refunds, and CSV exports arrive in Phases 5 and 8.
        </CardContent>
      </Card>
    </div>
  );
}
