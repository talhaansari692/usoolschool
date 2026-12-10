import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { SupportForm } from "@/components/dashboard/support-form";
import { Button } from "@/components/ui/button";
import { getDashboardUser } from "@/lib/dashboard/learning";
import { connectToDatabase } from "@/lib/db/mongoose";
import { listLearnerSupportRequests } from "@/lib/support/repository";

export const metadata: Metadata = { title: "Support" };

const requestDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

async function getMyRequests(userId: string) {
  try {
    await connectToDatabase();
    return await listLearnerSupportRequests(userId);
  } catch {
    return null;
  }
}

export default async function DashboardSupportPage() {
  const user = await getDashboardUser();
  const requests = await getMyRequests(user.id);

  return (
    <div className="space-y-7">
      <DashboardHeading tone="coral" title="Support" description="Get help with courses, payments, certificates or your account.">
        <Button variant="outline" asChild><Link href="/faq">View FAQs</Link></Button>
      </DashboardHeading>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <SupportForm email={user.email} />
        <section aria-labelledby="my-support-requests" className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
          <h2 id="my-support-requests" className="font-heading text-lg font-semibold">Your recent requests</h2>
          {requests === null ? (
            <p className="text-sm text-ink-muted">We couldn’t load your requests. Try refreshing this page.</p>
          ) : requests.length === 0 ? (
            <p className="text-sm text-ink-muted">You haven’t sent a support request yet.</p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {requests.map((request) => (
                <li key={request.id} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">{request.topic}</h3>
                    <time dateTime={request.createdAt} className="text-xs text-ink-muted">
                      {requestDate.format(new Date(request.createdAt))}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-ink-secondary">{request.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
