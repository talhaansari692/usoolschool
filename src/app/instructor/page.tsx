import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Instructor Workspace",
};

export default async function InstructorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <Badge>Role: {user.role}</Badge>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
        Instructor Workspace
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Course Builder &amp; Live Class Controls</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[var(--ink-secondary)]">
          Role-verified access granted for {user.email}. Drag-and-drop course
          builder, video uploads, and analytics arrive in Phases 4, 6, and 8.
        </CardContent>
      </Card>
    </div>
  );
}
