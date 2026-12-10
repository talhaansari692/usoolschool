"use client";

import { useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  RefreshCw,
  ShieldCheck,
  Users,
  Video,
  XCircle,
} from "lucide-react";
import {
  formatRupeesFromPaise,
  type CatalogCategory,
} from "@/lib/catalog/courses";
import type { AdminCourseRecord } from "@/lib/catalog/repository";
import type { UserRole } from "@/lib/db/models/user";
import type { AdminSupportPage } from "@/lib/support/repository";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { CourseVideoBuilder } from "@/components/admin/course-video-builder";
import { LiveClassesPanel } from "@/components/admin/live-classes-panel";
import { EditorialMotif } from "@/components/layout/editorial-motif";
import type { ManagedLiveClass } from "@/lib/live-classes/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface AdminUserSummary {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  isActive: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface AdminInquirySummary {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  categories: number;
  courses: number;
  publishedCourses: number;
  videoLessons: number;
  users: number;
  enrollments: number;
  certificates: number;
  liveClasses: number;
}

export interface AdminInstructorAppSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  city: string;
  specialty: string;
  categorySlug: string;
  bio: string;
  sampleVideoUrl: string;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  reviewNotes: string;
}

type AdminTab = "overview" | "approvals" | "categories" | "courses" | "live" | "users" | "support";

const supportDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export function AdminConsoleClient({
  userRole,
  userEmail,
  initialDbConnected,
  initialStats,
  initialCategories,
  initialCourses,
  initialLiveClasses,
  initialUsers,
  initialInquiries,
  initialInstructorApps = [],
  canScheduleLiveClasses = userRole === "INSTRUCTOR",
}: {
  userRole: UserRole;
  userEmail: string;
  initialDbConnected: boolean;
  initialStats: AdminOverviewStats;
  initialCategories: CatalogCategory[];
  initialCourses: AdminCourseRecord[];
  initialLiveClasses: ManagedLiveClass[];
  initialUsers: AdminUserSummary[];
  initialInquiries: AdminInquirySummary[];
  initialInstructorApps?: AdminInstructorAppSummary[];
  canScheduleLiveClasses?: boolean;
}) {
  const isAdmin = userRole === "ADMIN";
  const [activeTab, setActiveTab] = useState<AdminTab>(
    isAdmin ? "overview" : "courses"
  );
  const [dbConnected, setDbConnected] = useState(initialDbConnected);
  const [stats, setStats] = useState(initialStats);
  const [categories, setCategories] = useState(initialCategories);
  const [courses, setCourses] = useState(initialCourses);
  const [liveClasses, setLiveClasses] = useState(initialLiveClasses);
  const [users, setUsers] = useState(initialUsers);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [supportPage, setSupportPage] = useState<AdminSupportPage | null>(null);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [instructorApps, setInstructorApps] = useState(initialInstructorApps);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [seeding, setSeeding] = useState(false);


  async function loadSupportPage(page: number) {
    if (supportLoading) return;
    setSupportLoading(true);
    setSupportError(null);
    try {
      const response = await fetch(`/api/admin/support?page=${page}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) {
        setSupportError(result.error || "Could not load support requests. Try again.");
        return;
      }
      setSupportPage(result);
    } catch {
      setSupportError("Could not load support requests. Try again.");
    } finally {
      setSupportLoading(false);
    }
  }

  async function refreshAll() {
    if (activeTab === "support") {
      await loadSupportPage(supportPage?.page ?? 1);
      return;
    }
    const requests: Promise<Response>[] = [
      fetch("/api/admin/overview"),
      fetch("/api/admin/categories"),
      fetch("/api/admin/courses"),
      fetch("/api/admin/live-classes"),
    ];
    if (isAdmin) {
      requests.push(fetch("/api/admin/users"));
    }

    const responses = await Promise.all(requests);
    const [ovRes, catRes, crsRes, liveRes, usrRes] = responses;

    if (ovRes?.ok) {
      const d = await ovRes.json();
      setDbConnected(Boolean(d.dbConnected));
      if (d.stats) setStats(d.stats);
      if (d.inquiries) setInquiries(d.inquiries);
    }
    if (catRes?.ok) {
      const d = await catRes.json();
      if (d.categories) setCategories(d.categories);
    }
    if (crsRes?.ok) {
      const d = await crsRes.json();
      if (d.courses) setCourses(d.courses);
    }
    if (liveRes?.ok) {
      const d = await liveRes.json();
      if (d.sessions) setLiveClasses(d.sessions);
    }
    if (usrRes?.ok) {
      const d = await usrRes.json();
      if (d.users) setUsers(d.users);
    }
  }

  async function handleSeedDatabase() {
    setSeeding(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Could not seed database." });
        return;
      }
      setNotice({ type: "ok", text: data.message });
      await refreshAll();
    } catch {
      setNotice({ type: "err", text: "Network error during database sync." });
    } finally {
      setSeeding(false);
    }
  }


  async function handleUpdateUser(
    userId: string,
    patch: { role?: UserRole; isActive?: boolean }
  ) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: data.error || "Could not update user." });
      return;
    }
    setNotice({ type: "ok", text: `Updated ${data.user.email}.` });
    await refreshAll();
  }

  async function handleReviewInstructor(
    id: string,
    decision: "APPROVE" | "REJECT"
  ) {
    const res = await fetch(`/api/admin/instructors/${encodeURIComponent(id)}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        decision,
        reviewNotes:
          decision === "REJECT"
            ? "Please refine your teaching bio or sample skill video and resubmit."
            : "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: data.error || "Could not review application." });
      return;
    }
    setInstructorApps((prev) =>
      prev.map((app) =>
        app.id === id
          ? { ...app, approvalStatus: decision === "APPROVE" ? "APPROVED" : "REJECTED" }
          : app
      )
    );
    setNotice({
      type: "ok",
      text:
        decision === "APPROVE"
          ? "Instructor approved and granted Studio access."
          : "Instructor application marked as needs updates.",
    });
    await refreshAll();
  }

  async function handleReviewCourse(
    slug: string,
    decision: "APPROVE" | "REJECT"
  ) {
    const res = await fetch(`/api/admin/courses/${encodeURIComponent(slug)}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        decision,
        reviewNotes:
          decision === "REJECT"
            ? "Returned to draft by Admin. Please check video clarity and resubmit."
            : "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: data.error || "Could not review course." });
      return;
    }
    setNotice({
      type: "ok",
      text:
        decision === "APPROVE"
          ? `Course "${slug}" approved and published live.`
          : `Course "${slug}" returned to Draft.`,
    });
    await refreshAll();
  }

  const pendingCourses = courses.filter((c) => c.status === "PENDING_REVIEW");
  const pendingInstructorApps = instructorApps.filter(
    (a) => a.approvalStatus === "PENDING"
  );
  const pendingCount = pendingCourses.length + pendingInstructorApps.length;

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Layers; adminOnly?: boolean }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "approvals",
      label: pendingCount > 0 ? `Approvals (${pendingCount})` : "Approvals",
      icon: ShieldCheck,
      adminOnly: true,
    },
    { id: "categories", label: "Categories", icon: Layers, adminOnly: true },
    { id: "courses", label: "Courses & Videos", icon: Video },
    { id: "live", label: "Live Classes", icon: Calendar },
    { id: "users", label: "Users & Roles", icon: Users, adminOnly: true },
    { id: "support", label: "Support Requests", icon: LifeBuoy, adminOnly: true },
  ];

  const visibleTabs = tabs.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div>
      <section data-tone={isAdmin ? "blue" : "coral"} className="editorial-panel overflow-hidden border-b border-border-subtle">
        <div className="relative isolate mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 sm:py-10 lg:px-8">
          <EditorialMotif className="absolute right-0 bottom-0 -z-10 hidden max-w-66 opacity-30 lg:block" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{userRole} Workspace</Badge>
              <Badge variant={dbConnected ? "success" : "warning"}>
                {dbConnected ? "MongoDB Connected" : "Preview Mode (No DB)"}
              </Badge>
            </div>
            <h1 className="font-heading text-2xl font-extrabold text-ink sm:text-4xl">
              {isAdmin ? (
                <>
                  Admin{" "}
                  <span className="editorial-emphasis">
                    Console
                  </span>
                </>
              ) : (
                <>
                  Instructor{" "}
                  <span className="editorial-emphasis">
                    Studio
                  </span>
                </>
              )}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)]">
              Signed in as {userEmail}. Manage multi-type categories, video courses, and live sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && dbConnected && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="rounded-full"
                disabled={seeding}
                onClick={handleSeedDatabase}
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                {seeding ? "Syncing..." : "Sync Default Catalog"}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={refreshAll}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {!dbConnected && (
          <div className="rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-xs text-[var(--warning)] sm:text-sm">
            MongoDB (<code>DATABASE_URL</code>) is not connected in this environment yet. You can explore seeded categories and courses here; connect MongoDB to persist new categories, videos, and user roles.
          </div>
        )}

        {notice && (
          <div
            role="status"
            className={`rounded-2xl border p-3.5 text-sm font-medium ${
              notice.type === "ok"
                ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]"
                : "border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error)]"
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Navigation Pill Tabs */}
        <div
          role="tablist"
          aria-label="Management sections"
          className="glass-bento flex flex-wrap gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-1.5"
        >
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "support" && activeTab !== "support") void loadSupportPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  selected
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-[var(--ink-secondary)] hover:bg-emerald-50 hover:text-emerald-900 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-200"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div role="tabpanel" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Categories",
                  value: stats.categories,
                  icon: Layers,
                  cardClass:
                    "border-emerald-200/80 bg-gradient-to-br from-emerald-50/95 to-teal-50/80 dark:border-emerald-800/60 dark:from-emerald-950/50 dark:to-teal-950/40",
                  iconClass: "bg-emerald-700 text-white",
                },
                {
                  label: "Published Courses",
                  value: `${stats.publishedCourses} / ${stats.courses}`,
                  icon: BookOpen,
                  cardClass:
                    "border-amber-200/80 bg-gradient-to-br from-amber-50/95 to-orange-50/80 dark:border-amber-800/60 dark:from-amber-950/45 dark:to-orange-950/35",
                  iconClass: "bg-orange-600 text-white",
                },
                {
                  label: "Video Lessons",
                  value: stats.videoLessons,
                  icon: Video,
                  cardClass:
                    "border-sky-200/80 bg-gradient-to-br from-sky-50/95 to-blue-50/80 dark:border-sky-800/60 dark:from-sky-950/45 dark:to-blue-950/35",
                  iconClass: "bg-sky-600 text-white",
                },
                {
                  label: "Learners & Enrollments",
                  value: `${stats.users} / ${stats.enrollments}`,
                  icon: Users,
                  cardClass:
                    "border-violet-200/80 bg-gradient-to-br from-violet-50/95 to-purple-50/80 dark:border-violet-800/60 dark:from-violet-950/45 dark:to-purple-950/35",
                  iconClass: "bg-violet-600 text-white",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.label} className={`glass-bento ${item.cardClass}`}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardDescription className="font-semibold text-[var(--ink-secondary)]">
                        {item.label}
                      </CardDescription>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.iconClass}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </CardHeader>
                    <CardContent>
                      <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[var(--ink-primary)]">
                        {item.value}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

          {isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Recent Contact Inquiries ({inquiries.length})
                </CardTitle>
                <CardDescription>
                  Messages submitted from /contact.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {inquiries.length === 0 ? (
                  <p className="text-sm text-[var(--ink-muted)]">
                    No contact inquiries recorded yet.
                  </p>
                ) : (
                  inquiries.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {msg.name} ({msg.email})
                        </p>
                        <Badge variant="outline">{msg.topic}</Badge>
                      </div>
                      <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                        {msg.message}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "support" && isAdmin && (
        <div role="tabpanel" aria-label="Support Requests">
          <Card>
            <CardHeader>
              <CardTitle>Support Requests</CardTitle>
              <CardDescription>Requests from the learner dashboard, newest first.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4" aria-busy={supportLoading}>
              {supportLoading && !supportPage && <p role="status" className="text-sm text-ink-muted">Loading support requests…</p>}
              {supportError && <p role="alert" className="text-sm text-error">{supportError}</p>}
              {supportPage && (
                <>
                  {supportPage.requests.length === 0 ? (
                    <p className="text-sm text-ink-muted">No learner support requests on this page.</p>
                  ) : (
                    <ul className="space-y-3">
                      {supportPage.requests.map((request) => (
                        <li key={request.id} className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-sm font-semibold">{request.topic}</h3>
                            <time dateTime={request.createdAt} className="text-xs text-ink-muted">
                              {supportDate.format(new Date(request.createdAt))}
                            </time>
                          </div>
                          <p className="text-sm font-medium">
                            {request.name} · <a href={`mailto:${request.email}`} className="break-words text-accent-ink underline">{request.email}</a>
                          </p>
                          <p className="whitespace-pre-wrap break-words text-sm text-ink-secondary">{request.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(supportPage.page > 1 || supportPage.hasNext) && (
                    <nav aria-label="Support request pages" className="flex flex-wrap items-center gap-3">
                      <Button size="sm" variant="outline" disabled={supportLoading || supportPage.page === 1} onClick={() => loadSupportPage(supportPage.page - 1)}>Previous</Button>
                      <span className="text-sm tabular-nums text-ink-muted">Page {supportPage.page}</span>
                      <Button size="sm" variant="outline" disabled={supportLoading || !supportPage.hasNext} onClick={() => loadSupportPage(supportPage.page + 1)}>Next</Button>
                    </nav>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Multi-Type Categories */}
      {activeTab === "categories" && isAdmin && (
        <div role="tabpanel">
          <CategoriesManager
            categories={categories}
            dbConnected={dbConnected}
            onRefresh={refreshAll}
            onNotify={setNotice}
          />
        </div>
      )}

      {/* Tab 3: Courses & Video Builder */}
      {activeTab === "courses" && (
        <div role="tabpanel">
          <CourseVideoBuilder
            courses={courses}
            categories={categories}
            dbConnected={dbConnected}
            canDelete={isAdmin}
            userRole={isAdmin ? "ADMIN" : "INSTRUCTOR"}
            onRefresh={refreshAll}
            onNotify={setNotice}
          />
        </div>
      )}

      {activeTab === "live" && (
        <LiveClassesPanel
          classes={liveClasses}
          canSchedule={canScheduleLiveClasses}
          dbConnected={dbConnected}
          onRefresh={refreshAll}
        />
      )}

      {/* Tab: Approvals (Instructor Onboarding & Video Verification) */}
      {activeTab === "approvals" && isAdmin && (
        <div role="tabpanel" className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Pending Video &amp; Course Reviews ({pendingCourses.length})
              </CardTitle>
              <CardDescription>
                Verify instructor-uploaded videos before courses go live for learners.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingCourses.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  No courses waiting for verification right now.
                </p>
              ) : (
                pendingCourses.map((course) => {
                  const videoLessons = course.modules.flatMap((m) =>
                    m.lessons.filter((l) => l.type === "VIDEO")
                  );
                  return (
                    <div
                      key={course.slug}
                      className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[var(--ink-primary)]">
                            {course.titleEn}
                          </p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            By {course.instructorName} · {course.categoryNameEn} ·{" "}
                            {formatRupeesFromPaise(course.pricePaise)}
                          </p>
                        </div>
                        <Badge variant="warning">PENDING_REVIEW</Badge>
                      </div>

                      {videoLessons.length > 0 && (
                        <div className="space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
                          <p className="font-semibold text-[var(--ink-secondary)]">
                            Video Lessons ({videoLessons.length})
                          </p>
                          {videoLessons.map((lesson) => (
                            <div
                              key={lesson.slug}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate text-[var(--ink-primary)]">
                                {lesson.titleEn} ({lesson.durationMin}m)
                              </span>
                              {lesson.videoUrl ? (
                                <a
                                  href={lesson.videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--primary)] hover:underline"
                                >
                                  Preview
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              ) : (
                                <span className="text-[var(--error)]">No video URL</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleReviewCourse(course.slug, "APPROVE")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve &amp; Publish
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleReviewCourse(course.slug, "REJECT")}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Return to Draft
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Instructor Onboarding Requests ({instructorApps.length})
              </CardTitle>
              <CardDescription>
                Review applicants and approve them to unlock Instructor Studio.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {instructorApps.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  No instructor onboarding applications yet.
                </p>
              ) : (
                instructorApps.map((app) => (
                  <div
                    key={app.id}
                    className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">
                          {app.name}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {app.role} · {app.city} · {app.email}
                        </p>
                      </div>
                      <Badge
                        variant={
                          app.approvalStatus === "APPROVED"
                            ? "success"
                            : app.approvalStatus === "PENDING"
                              ? "warning"
                              : "outline"
                        }
                      >
                        {app.approvalStatus}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-[var(--primary)]">
                      Specialty: {app.specialty}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {app.bio}
                    </p>
                    {app.sampleVideoUrl && (
                      <a
                        href={app.sampleVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
                      >
                        Watch sample skill video
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    {app.approvalStatus !== "APPROVED" && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleReviewInstructor(app.id, "APPROVE")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve Instructor
                        </Button>
                        {app.approvalStatus === "PENDING" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleReviewInstructor(app.id, "REJECT")}
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Request Updates
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 5: Users & Roles */}
      {activeTab === "users" && isAdmin && (
        <div role="tabpanel">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Platform Users &amp; Roles ({users.length})
              </CardTitle>
              <CardDescription>
                Promote trusted educators to INSTRUCTOR or ADMIN, or deactivate accounts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {users.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  No users found in MongoDB yet. Users appear here once they sign in via Email OTP.
                </p>
              ) : (
                users.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {u.name || u.email}
                        </span>
                        <Badge variant="outline">{u.role}</Badge>
                        <Badge variant={u.isActive ? "success" : "error"}>
                          {u.isActive ? "Active" : "Disabled"}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)]">{u.email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Change role for ${u.email}`}
                        value={u.role}
                        onChange={(e) =>
                          handleUpdateUser(u.id, { role: e.target.value as UserRole })
                        }
                        className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium"
                      >
                        <option value="LEARNER">LEARNER</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleUpdateUser(u.id, { isActive: !u.isActive })
                        }
                      >
                        {u.isActive ? "Disable" : "Enable"}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </div>
  );
}
