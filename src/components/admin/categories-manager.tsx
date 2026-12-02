"use client";

import { useState } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import {
  CATEGORY_ICONS,
  CATEGORY_TYPES,
  type CategoryIcon,
  type CategoryType,
} from "@/lib/catalog/constants";
import type { CatalogCategory } from "@/lib/catalog/courses";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CategoriesManager({
  categories,
  dbConnected,
  onRefresh,
  onNotify,
}: {
  categories: CatalogCategory[];
  dbConnected: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: "ok" | "err"; text: string }) => void;
}) {
  const [nameEn, setNameEn] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [type, setType] = useState<CategoryType>("SKILLS");
  const [typeLabel, setTypeLabel] = useState("");
  const [iconName, setIconName] = useState<CategoryIcon>("Briefcase");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState("10");
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConnected) {
      onNotify({ type: "err", text: "Connect MongoDB (DATABASE_URL) to create categories." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn,
          nameHi: nameHi || undefined,
          type,
          typeLabel: typeLabel || undefined,
          iconName,
          description,
          order: Number(order) || 10,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify({ type: "err", text: data.error || "Could not create category." });
        return;
      }
      setNameEn("");
      setNameHi("");
      setTypeLabel("");
      setDescription("");
      onNotify({ type: "ok", text: `Category "${data.category.nameEn}" added.` });
      await onRefresh();
    } catch {
      onNotify({ type: "err", text: "Network error while creating category." });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(cat: CatalogCategory) {
    if (!dbConnected) return;
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(cat.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify({ type: "err", text: data.error || "Failed to update category." });
      return;
    }
    onNotify({
      type: "ok",
      text: `${cat.nameEn} is now ${!cat.isActive ? "visible" : "hidden"}.`,
    });
    await onRefresh();
  }

  async function handleDelete(cat: CatalogCategory) {
    if (!dbConnected) return;
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(cat.slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify({ type: "err", text: data.error || "Could not delete category." });
      return;
    }
    onNotify({ type: "ok", text: `Category "${cat.nameEn}" deleted.` });
    await onRefresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle className="text-lg">Add Education Category</CardTitle>
          <CardDescription>
            Create categories across Skills, Business, Academics, Technology, Finance, or custom topics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cat-name" className="text-xs font-semibold text-[var(--ink-primary)]">
                Category Name *
              </label>
              <input
                id="cat-name"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Web Development & Coding"
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="cat-type" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Education Type *
                </label>
                <select
                  id="cat-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as CategoryType)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                >
                  {CATEGORY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cat-type-label" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Custom Track Label
                </label>
                <input
                  id="cat-type-label"
                  value={typeLabel}
                  onChange={(e) => setTypeLabel(e.target.value)}
                  placeholder="e.g. Tech Career"
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="cat-icon" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Icon
                </label>
                <select
                  id="cat-icon"
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value as CategoryIcon)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                >
                  {CATEGORY_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cat-order" className="text-xs font-semibold text-[var(--ink-primary)]">
                  Display Order
                </label>
                <input
                  id="cat-order"
                  type="number"
                  min={0}
                  max={999}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cat-hi" className="text-xs font-semibold text-[var(--ink-primary)]">
                Hindi Title (optional)
              </label>
              <input
                id="cat-hi"
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="e.g. वेब डेवलपमेंट"
                className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cat-desc" className="text-xs font-semibold text-[var(--ink-primary)]">
                Short Description *
              </label>
              <textarea
                id="cat-desc"
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What learners will master in this category..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Adding..." : "Add Category"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="text-lg">
            Active &amp; Archived Categories ({categories.length})
          </CardTitle>
          <CardDescription>
            Categories appear immediately on the Landing Page and Courses Catalog filter.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.map((cat) => (
            <div
              key={cat.slug}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {cat.nameEn}
                  </span>
                  <Badge variant="outline">{cat.typeLabel || cat.type}</Badge>
                  <Badge variant={cat.isActive ? "success" : "warning"}>
                    {cat.isActive ? "Visible" : "Hidden"}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">{cat.description}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Slug: <code>{cat.slug}</code> · Order: {cat.order}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!dbConnected}
                  onClick={() => toggleActive(cat)}
                  aria-label={cat.isActive ? `Hide ${cat.nameEn}` : `Show ${cat.nameEn}`}
                >
                  {cat.isActive ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {cat.isActive ? "Hide" : "Show"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={!dbConnected}
                  onClick={() => handleDelete(cat)}
                  className="text-[var(--error)] hover:text-[var(--error)]"
                  aria-label={`Delete ${cat.nameEn}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
