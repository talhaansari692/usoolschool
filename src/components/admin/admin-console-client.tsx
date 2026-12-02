"use client";

import { useState } from "react";
import {
  BookOpen,
  Calendar,
  Database,
  Layers,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import {
  formatRupeesFromPaise,
  type CatalogCategory,
  type CatalogLiveClass,
} from "@/lib/catalog/courses";
import type { AdminCourseRecord } from "@/lib/catalog/repository";
import type { UserRole } from "@/lib/db/models/user";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { CourseVideoBuilder } from "@/components/admin/course-video-builder";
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

type AdminTab = "overview" | "categories" | "courses" | "live" | "users";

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
}: {
  userRole: UserRole;
  userEmail: string;
  initialDbConnected: boolean;
  initialStats: AdminOverviewStats;
  initialCategories: CatalogCategory[];
  initialCourses: AdminCourseRecord[];
  initialLiveClasses: CatalogLiveClass[];
  initialUsers: AdminUserSummary[];
  initialInquiries: AdminInquirySummary[];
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
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [seeding, setSeeding] = useState(false);

  // Live class creation form state
  const [liveTitle, setLiveTitle] = useState("");
  const [liveTopic, setLiveTopic] = useState("");
  const [liveHost, setLiveHost] = useState("Usool Faculty");
  const [liveHostRole, setLiveHostRole] = useState("Guest Educator");
  const [liveDate, setLiveDate] = useState("");
  const [liveDuration, setLiveDuration] = useState("60");
  const [livePrice, setLivePrice] = useState("0");
  const [liveDesc, setLiveDesc] = useState("");
  const [savingLive, setSavingLive] = useState(false);

  async function refreshAll() {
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

  async function handleCreateLiveClass(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConnected) {
      setNotice({ type: "err", text: "Connect MongoDB (DATABASE_URL) to schedule live classes." });
      return;
    }
    setSavingLive(true);
    try {
      const res = await fetch("/api/admin/live-classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: liveTitle,
          topicTag: liveTopic,
          hostName: liveHost,
          hostRole: liveHostRole,
          startsAtIso: liveDate,
          durationMin: Number(liveDuration) || 60,
          priceRupees: Number(livePrice) || 0,
          description: liveDesc,
          status: "SCHEDULED",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Could not schedule session." });
        return;
      }
      setLiveTitle("");
      setLiveTopic("");
      setLiveDesc("");
      setNotice({ type: "ok", text: `Scheduled "${liveTitle}".` });
      await refreshAll();
    } catch {
      setNotice({ type: "err", text: "Network error while scheduling live class." });
    } finally {
      setSavingLive(false);
    }
  }

  async function handleDeleteLiveClass(slug: string, title: string) {
    if (!dbConnected) return;
    const res = await fetch(`/api/admin/live-classes/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice({ type: "ok", text: `Deleted live session "${title}".` });
      await refreshAll();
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

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Layers; adminOnly?: boolean }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "categories", label: "Categories", icon: Layers, adminOnly: true },
    { id: "courses", label: "Courses & Videos", icon: Video },
    { id: "live", label: "Live Classes", icon: Calendar },
    { id: "users", label: "Users & Roles", icon: Users, adminOnly: true },
  ];

  const visibleTabs = tabs.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{userRole} Workspace</Badge>
            <Badge variant={dbConnected ? "success" : "warning"}>
              {dbConnected ? "MongoDB Connected" : "Preview Mode (No DB)"}
            </Badge>
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            {isAdmin ? "Admin Console" : "Instructor Studio"}
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Signed in as {userEmail}. Manage multi-type categories, video courses, and live sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && dbConnected && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={seeding}
              onClick={handleSeedDatabase}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              {seeding ? "Syncing..." : "Sync Default Catalog"}
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={refreshAll}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {!dbConnected && (
        <div className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-xs text-[var(--warning)] sm:text-sm">
          MongoDB (<code>DATABASE_URL</code>) is not connected in this environment yet. You can explore seeded categories and courses here; connect MongoDB to persist new categories, videos, and user roles.
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`rounded-xl border p-3.5 text-sm font-medium ${
            notice.type === "ok"
              ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]"
              : "border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error)]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Management sections"
        className="flex flex-wrap gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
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
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                selected
                  ? "bg-[var(--primary)] text-white shadow-xs"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]"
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
              { label: "Categories", value: stats.categories, icon: Layers },
              {
                label: "Published Courses",
                value: `${stats.publishedCourses} / ${stats.courses}`,
                icon: BookOpen,
              },
              { label: "Video Lessons", value: stats.videoLessons, icon: Video },
              {
                label: "Learners & Enrollments",
                value: `${stats.users} / ${stats.enrollments}`,
                icon: Users,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>{item.label}</CardDescription>
                    <Icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  </CardHeader>
                  <CardContent>
                    <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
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
            onRefresh={refreshAll}
            onNotify={setNotice}
          />
        </div>
      )}

      {/* Tab 4: Live Classes */}
      {activeTab === "live" && (
        <div role="tabpanel" className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-lg">Schedule Live Class</CardTitle>
              <CardDescription>
                Add upcoming live workshops or Q&amp;A clinics across any subject.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLiveClass} className="space-y-4">
                <input
                  required
                  placeholder="Session title *"
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Category / Topic Tag *"
                    value={liveTopic}
                    onChange={(e) => setLiveTopic(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                  <input
                    required
                    type="datetime-local"
                    value={liveDate}
                    onChange={(e) => setLiveDate(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Host name"
                    value={liveHost}
                    onChange={(e) => setLiveHost(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                  <input
                    required
                    placeholder="Host role"
                    value={liveHostRole}
                    onChange={(e) => setLiveHostRole(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    min={15}
                    placeholder="Duration (mins)"
                    value={liveDuration}
                    onChange={(e) => setLiveDuration(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Price (₹)"
                    value={livePrice}
                    onChange={(e) => setLivePrice(e.target.value)}
                    className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Session agenda *"
                  value={liveDesc}
                  onChange={(e) => setLiveDesc(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm"
                />
                <Button type="submit" disabled={savingLive} className="w-full">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {savingLive ? "Scheduling..." : "Schedule Live Class"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-lg">
                Upcoming Live Sessions ({liveClasses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {liveClasses.map((session) => (
                <div
                  key={session.slug}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {session.titleEn}
                      </span>
                      <Badge>{session.topicTag}</Badge>
                      <Badge variant={session.isFree ? "success" : "outline"}>
                        {formatRupeesFromPaise(session.pricePaise)}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {new Date(session.startsAtIso).toLocaleString("en-IN")} ·{" "}
                      {session.durationMin} mins · Host: {session.hostName}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={!dbConnected}
                    onClick={() => handleDeleteLiveClass(session.slug, session.titleEn)}
                    className="text-[var(--error)] hover:text-[var(--error)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              ))}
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
  );
}
