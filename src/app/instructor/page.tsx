import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { loadConsoleData } from "@/lib/admin/load-console-data";
import { AdminConsoleClient } from "@/components/admin/admin-console-client";

export const metadata: Metadata = {
  title: "Instructor Studio",
  description: "Create courses, add video lessons, and schedule live classes.",
};

export default async function InstructorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const data = await loadConsoleData(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminConsoleClient
        userRole={user.role === "ADMIN" ? "INSTRUCTOR" : user.role}
        userEmail={user.email}
        initialDbConnected={data.dbConnected}
        initialStats={data.stats}
        initialCategories={data.categories}
        initialCourses={data.courses}
        initialLiveClasses={data.liveClasses}
        initialUsers={data.users}
        initialInquiries={data.inquiries}
      />
    </div>
  );
}
