import { LearnerShell } from "@/components/dashboard/learner-shell";
import { getDashboardUser } from "@/lib/dashboard/learning";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { name, email, role } = await getDashboardUser();

  return <LearnerShell name={name} email={email} role={role}>{children}</LearnerShell>;
}
