"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  PlayCircle,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import {
  formatRupeesFromPaise,
  type CatalogCategory,
} from "@/lib/catalog/courses";
import type { AdminCourseRecord } from "@/lib/catalog/repository";
import type { CourseLevel, CourseStatus, LessonType } from "@/lib/db/models/course";
import { parseVideoUrl } from "@/lib/media/video";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface EditableLesson {
  titleEn: string;
  type: LessonType;
  durationMin: number;
  isFreePreview: boolean;
  summaryEn: string;
  videoUrl: string;
  articleBody: string;
}

interface EditableModule {
  titleEn: string;
  lessons: EditableLesson[];
}

function emptyLesson(): EditableLesson {
  return {
    titleEn: "",
    type: "VIDEO",
    durationMin: 12,
    isFreePreview: true,
    summaryEn: "",
    videoUrl: "",
    articleBody: "",
  };
}

function emptyModule(): EditableModule {
  return {
    titleEn: "Module 1: Core Concepts",
    lessons: [emptyLesson()],
  };
}

export function CourseVideoBuilder({
  courses,
  categories,
  dbConnected,
  canDelete,
  userRole = "ADMIN",
  onRefresh,
  onNotify,
}: {
  courses: AdminCourseRecord[];
  categories: CatalogCategory[];
  dbConnected: boolean;
  canDelete: boolean;
  userRole?: "ADMIN" | "INSTRUCTOR";
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: "ok" | "err"; text: string }) => void;
}) {
  const isInstructorOnly = userRole === "INSTRUCTOR";
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [titleEn, setTitleEn] = useState("");
  const [subtitleEn, setSubtitleEn] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [categorySlug, setCategorySlug] = useState(
    categories[0]?.slug ?? "career-tech-skills"
  );
  const [level, setLevel] = useState<CourseLevel>("BEGINNER");
  const [priceRupees, setPriceRupees] = useState("0");
  const [status, setStatus] = useState<CourseStatus>(
    isInstructorOnly ? "PENDING_REVIEW" : "PUBLISHED"
  );
  const [instructorName, setInstructorName] = useState("Usool Faculty");
  const [instructorRole, setInstructorRole] = useState("Subject Specialist");
  const [outcomesText, setOutcomesText] = useState(
    "Practical concept clarity\nStep-by-step real examples"
  );
  const [modules, setModules] = useState<EditableModule[]>([emptyModule()]);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  async function handleS3VideoUpload(
    mIdx: number,
    lIdx: number,
    file: File | undefined
  ) {
    if (!file) return;
    const keyId = `${mIdx}-${lIdx}`;
    setUploadingKey(keyId);
    try {
      const presignRes = await fetch("/api/admin/storage/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "video/mp4",
          folder: "courses",
          sizeBytes: file.size,
        }),
      });
      const presignData = (await presignRes.json().catch(() => null)) as
        | {
            uploadUrl?: string;
            publicUrl?: string;
            headers?: Record<string, string>;
            error?: string;
          }
        | null;

      if (!presignRes.ok || !presignData?.uploadUrl || !presignData.publicUrl) {
        onNotify({
          type: "err",
          text: presignData?.error ?? "Could not prepare S3 upload.",
        });
        return;
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: presignData.headers ?? {
          "Content-Type": file.type || "video/mp4",
        },
        body: file,
      });

      if (!putRes.ok) {
        onNotify({
          type: "err",
          text: `S3 upload failed (HTTP ${putRes.status}). Check bucket CORS & credentials.`,
        });
        return;
      }

      updateLesson(mIdx, lIdx, "videoUrl", presignData.publicUrl);
      onNotify({
        type: "ok",
        text: "Video uploaded to S3 and linked to lesson.",
      });
    } catch {
      onNotify({
        type: "err",
        text: "Network error while uploading video to S3.",
      });
    } finally {
      setUploadingKey(null);
    }
  }

  function resetForm() {
    setEditingSlug(null);
    setTitleEn("");
    setSubtitleEn("");
    setDescriptionEn("");
    setCategorySlug(categories[0]?.slug ?? "career-tech-skills");
    setLevel("BEGINNER");
    setPriceRupees("0");
    setStatus("PUBLISHED");
    setInstructorName("Usool Faculty");
    setInstructorRole("Subject Specialist");
    setOutcomesText("Practical concept clarity\nStep-by-step real examples");
    setModules([emptyModule()]);
  }

  function loadCourseForEdit(course: AdminCourseRecord) {
    setEditingSlug(course.slug);
    setTitleEn(course.titleEn);
    setSubtitleEn(course.subtitleEn);
    setDescriptionEn(course.descriptionEn);
    setCategorySlug(course.categorySlug);
    setLevel(course.level);
    setPriceRupees(String(Math.round(course.pricePaise / 100)));
    setStatus(course.status);
    setInstructorName(course.instructorName);
    setInstructorRole(course.instructorRole);
    setOutcomesText(course.outcomes.join("\n"));
    setModules(
      course.modules.length > 0
        ? course.modules.map((m) => ({
            titleEn: m.titleEn,
            lessons: m.lessons.map((l) => ({
              titleEn: l.titleEn,
              type: l.type,
              durationMin: l.durationMin,
              isFreePreview: l.isFreePreview,
              summaryEn: l.summaryEn,
              videoUrl: l.videoUrl ?? "",
              articleBody: l.articleBody ?? "",
            })),
          }))
        : [emptyModule()]
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addModule() {
    setModules((prev) => [
      ...prev,
      {
        titleEn: `Module ${prev.length + 1}: New Topic`,
        lessons: [emptyLesson()],
      },
    ]);
  }

  function removeModule(modIdx: number) {
    setModules((prev) => prev.filter((_, idx) => idx !== modIdx));
  }

  function updateModuleTitle(modIdx: number, title: string) {
    setModules((prev) =>
      prev.map((m, idx) => (idx === modIdx ? { ...m, titleEn: title } : m))
    );
  }

  function addLesson(modIdx: number) {
    setModules((prev) =>
      prev.map((m, idx) =>
        idx === modIdx ? { ...m, lessons: [...m.lessons, emptyLesson()] } : m
      )
    );
  }

  function removeLesson(modIdx: number, lessonIdx: number) {
    setModules((prev) =>
      prev.map((m, idx) =>
        idx === modIdx
          ? { ...m, lessons: m.lessons.filter((_, lIdx) => lIdx !== lessonIdx) }
          : m
      )
    );
  }

  function updateLesson<K extends keyof EditableLesson>(
    modIdx: number,
    lessonIdx: number,
    field: K,
    value: EditableLesson[K]
  ) {
    setModules((prev) =>
      prev.map((m, idx) =>
        idx === modIdx
          ? {
              ...m,
              lessons: m.lessons.map((l, lIdx) =>
                lIdx === lessonIdx ? { ...l, [field]: value } : l
              ),
            }
          : m
      )
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConnected) {
      onNotify({ type: "err", text: "Connect MongoDB (DATABASE_URL) to save courses & videos." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        titleEn,
        subtitleEn,
        descriptionEn,
        categorySlug,
        level,
        priceRupees: Number(priceRupees) || 0,
        status,
        instructorName,
        instructorRole,
        outcomes: outcomesText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        modules: modules.map((m, mIdx) => ({
          titleEn: m.titleEn,
          order: mIdx + 1,
          unlockAfterDays: 0,
          lessons: m.lessons.map((l, lIdx) => ({
            titleEn: l.titleEn,
            type: l.type,
            order: lIdx + 1,
            durationMin: Number(l.durationMin) || 10,
            isFreePreview: l.isFreePreview,
            summaryEn: l.summaryEn,
            videoUrl: l.videoUrl || undefined,
            articleBody: l.articleBody || undefined,
          })),
        })),
      };

      const url = editingSlug
        ? `/api/admin/courses/${encodeURIComponent(editingSlug)}`
        : "/api/admin/courses";
      const res = await fetch(url, {
        method: editingSlug ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify({ type: "err", text: data.error || "Could not save course." });
        return;
      }

      onNotify({
        type: "ok",
        text: editingSlug
          ? `Updated "${titleEn}" successfully.`
          : `Created course "${titleEn}" successfully.`,
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotify({ type: "err", text: "Network error while saving course." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCourse(slug: string, title: string) {
    if (!dbConnected || !canDelete) return;
    const res = await fetch(`/api/admin/courses/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify({ type: "err", text: data.error || "Could not delete course." });
      return;
    }
    onNotify({ type: "ok", text: `Deleted course "${title}".` });
    if (editingSlug === slug) resetForm();
    await onRefresh();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-lg">
              {editingSlug ? `Edit Course: ${titleEn}` : "Create New Course & Video Lessons"}
            </CardTitle>
            <CardDescription>
              Pick any category, attach multiple modules, and add MP4, YouTube, or Vimeo video lessons.
            </CardDescription>
          </div>
          {editingSlug && (
            <Button type="button" variant="outline" size="sm" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="course-title" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Course Title *
                </label>
                <input
                  id="course-title"
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Spoken English & Interview Confidence"
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-cat" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Category *
                </label>
                <select
                  id="course-cat"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                >
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.nameEn} ({cat.typeLabel || cat.type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="course-subtitle" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Short Subtitle *
                </label>
                <input
                  id="course-subtitle"
                  required
                  value={subtitleEn}
                  onChange={(e) => setSubtitleEn(e.target.value)}
                  placeholder="One crisp line shown on course cards..."
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="course-level" className="text-xs font-semibold text-[var(--ink-primary)]">
                    Level
                  </label>
                  <select
                    id="course-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CourseLevel)}
                    className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="course-price" className="text-xs font-semibold text-[var(--ink-primary)]">
                    Price (₹)
                  </label>
                  <input
                    id="course-price"
                    type="number"
                    min={0}
                    value={priceRupees}
                    onChange={(e) => setPriceRupees(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="course-status" className="text-xs font-semibold text-[var(--ink-primary)]">
                    Status
                  </label>
                  <select
                    id="course-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CourseStatus)}
                    className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    {isInstructorOnly ? (
                      <>
                        <option value="PENDING_REVIEW">Submit for Admin Review</option>
                        <option value="DRAFT">Save as Draft</option>
                      </>
                    ) : (
                      <>
                        <option value="PUBLISHED">Published</option>
                        <option value="PENDING_REVIEW">Pending Review</option>
                        <option value="DRAFT">Draft</option>
                        <option value="ARCHIVED">Archived</option>
                      </>
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="course-desc" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Full Description *
                </label>
                <textarea
                  id="course-desc"
                  required
                  rows={3}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  placeholder="Who is this course for and what problems does it solve?"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-outcomes" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Learning Outcomes (one per line)
                </label>
                <textarea
                  id="course-outcomes"
                  rows={3}
                  value={outcomesText}
                  onChange={(e) => setOutcomesText(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="course-inst" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Instructor Name
                </label>
                <input
                  id="course-inst"
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="course-inst-role" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Instructor Role
                </label>
                <input
                  id="course-inst-role"
                  value={instructorRole}
                  onChange={(e) => setInstructorRole(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>

            {/* Modules & Multiple Videos Section */}
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--ink-primary)]">
                    Modules &amp; Video Lessons
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Add as many modules and videos as you need. Supports direct .mp4/.webm links, YouTube, or Vimeo URLs.
                  </p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={addModule}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Module
                </Button>
              </div>

              {modules.map((mod, mIdx) => (
                <div
                  key={`mod-${mIdx}`}
                  className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      required
                      aria-label={`Module ${mIdx + 1} title`}
                      value={mod.titleEn}
                      onChange={(e) => updateModuleTitle(mIdx, e.target.value)}
                      className="h-9 min-w-[220px] flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--ink-primary)]"
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => addLesson(mIdx)}
                      >
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Video / Lesson
                      </Button>
                      {modules.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeModule(mIdx)}
                          className="text-[var(--error)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {mod.lessons.map((lesson, lIdx) => {
                      const parsedVideo = parseVideoUrl(lesson.videoUrl);
                      return (
                        <div
                          key={`lesson-${mIdx}-${lIdx}`}
                          className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--primary)]">
                              Lesson {lIdx + 1}
                            </span>
                            <div className="flex items-center gap-3">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                                <input
                                  type="checkbox"
                                  checked={lesson.isFreePreview}
                                  onChange={(e) =>
                                    updateLesson(mIdx, lIdx, "isFreePreview", e.target.checked)
                                  }
                                  className="h-4 w-4 rounded accent-[var(--primary)]"
                                />
                                Free preview
                              </label>
                              {mod.lessons.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeLesson(mIdx, lIdx)}
                                  className="text-xs font-medium text-[var(--error)] hover:underline"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-12">
                            <input
                              required
                              placeholder="Lesson title *"
                              value={lesson.titleEn}
                              onChange={(e) =>
                                updateLesson(mIdx, lIdx, "titleEn", e.target.value)
                              }
                              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm sm:col-span-6"
                            />
                            <select
                              value={lesson.type}
                              onChange={(e) =>
                                updateLesson(mIdx, lIdx, "type", e.target.value as LessonType)
                              }
                              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-sm sm:col-span-3"
                            >
                              <option value="VIDEO">Video</option>
                              <option value="ARTICLE">Article</option>
                              <option value="PDF">PDF Sheet</option>
                              <option value="QUIZ">Quiz</option>
                            </select>
                            <input
                              type="number"
                              min={1}
                              max={600}
                              placeholder="Mins"
                              value={lesson.durationMin}
                              onChange={(e) =>
                                updateLesson(
                                  mIdx,
                                  lIdx,
                                  "durationMin",
                                  Number(e.target.value) || 10
                                )
                              }
                              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm sm:col-span-3"
                            />
                          </div>

                          <input
                            required
                            placeholder="One-line lesson summary *"
                            value={lesson.summaryEn}
                            onChange={(e) =>
                              updateLesson(mIdx, lIdx, "summaryEn", e.target.value)
                            }
                            className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                          />

                          {lesson.type === "VIDEO" ? (
                            <div className="space-y-1">
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                  placeholder="Video URL (https://... .mp4, YouTube, or Vimeo link)"
                                  value={lesson.videoUrl}
                                  onChange={(e) =>
                                    updateLesson(mIdx, lIdx, "videoUrl", e.target.value)
                                  }
                                  className="h-9 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                                />
                                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--primary)]/60 hover:text-[var(--primary)]">
                                  {uploadingKey === `${mIdx}-${lIdx}` ? (
                                    <>
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                      Uploading...
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                      Upload to S3
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="video/mp4,video/webm,video/ogg"
                                    disabled={uploadingKey === `${mIdx}-${lIdx}`}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = "";
                                      void handleS3VideoUpload(mIdx, lIdx, file);
                                    }}
                                    className="sr-only"
                                  />
                                </label>
                              </div>
                              {lesson.videoUrl && (
                                <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                                  <CheckCircle2
                                    className={`h-3.5 w-3.5 ${
                                      parsedVideo ? "text-[var(--success)]" : "text-[var(--error)]"
                                    }`}
                                    aria-hidden="true"
                                  />
                                  {parsedVideo
                                    ? `Detected valid ${parsedVideo.kind.toUpperCase()} video source`
                                    : "Enter a valid https:// video URL"}
                                </p>
                              )}
                            </div>
                          ) : (
                            <textarea
                              rows={2}
                              placeholder="Lesson reading notes or instructions (optional)"
                              value={lesson.articleBody}
                              onChange={(e) =>
                                updateLesson(mIdx, lIdx, "articleBody", e.target.value)
                              }
                              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 text-sm"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <Button type="submit" size="lg" disabled={saving}>
              {saving
                ? "Saving course..."
                : editingSlug
                  ? "Save Course Changes"
                  : "Publish / Save Course"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Courses ({courses.length})</CardTitle>
          <CardDescription>
            Edit existing courses, add more videos, or switch status between Draft and Published.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {courses.map((course) => {
            const videoCount = course.modules.reduce(
              (sum, m) => sum + m.lessons.filter((l) => l.type === "VIDEO").length,
              0
            );
            const totalLessons = course.modules.reduce(
              (sum, m) => sum + m.lessons.length,
              0
            );

            return (
              <div
                key={course.slug}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {course.titleEn}
                    </span>
                    <Badge>{course.categoryNameEn}</Badge>
                    <Badge
                      variant={
                        course.status === "PUBLISHED"
                          ? "success"
                          : course.status === "DRAFT"
                            ? "warning"
                            : "outline"
                      }
                    >
                      {course.status}
                    </Badge>
                    <Badge variant="outline">
                      {formatRupeesFromPaise(course.pricePaise)}
                    </Badge>
                  </div>
                  <p className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {videoCount} video(s)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {totalLessons} total lessons
                    </span>
                    <span>{course.totalDurationMin} mins</span>
                    <span>Instructor: {course.instructorName}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => loadCourseForEdit(course)}
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit &amp; Videos
                  </Button>
                  {canDelete && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={!dbConnected}
                      onClick={() => handleDeleteCourse(course.slug, course.titleEn)}
                      className="text-[var(--error)] hover:text-[var(--error)]"
                      aria-label={`Delete ${course.titleEn}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
