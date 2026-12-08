"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  ThumbsUp,
  Users,
} from "lucide-react";
import type { CatalogCategory } from "@/lib/catalog/courses";
import type { CommunityPostView } from "@/lib/community/posts";
import type { CommunityPostType } from "@/lib/db/models/community";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const POST_TYPE_LABELS: Record<CommunityPostType, string> = {
  QUESTION: "Ask a Question",
  TIP: "Practitioner Tip",
  SHOWCASE: "I Tried It!",
};

export function CommunityBoardClient({
  initialPosts,
  categories,
  isSignedIn,
}: {
  initialPosts: CommunityPostView[];
  categories: CatalogCategory[];
  isSignedIn: boolean;
}) {
  const [posts, setPosts] = useState<CommunityPostView[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [categorySlug, setCategorySlug] = useState(
    categories[0]?.slug ?? "home-repairs-maintenance"
  );
  const [postType, setPostType] = useState<CommunityPostType>("QUESTION");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    let list = posts;
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          p.categoryNameEn.toLowerCase().includes(q)
      );
    }
    return list;
  }, [posts, selectedCategory, search]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg(null);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, categorySlug, postType }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; post?: CommunityPostView; error?: string }
        | null;

      if (!res.ok || !data?.post) {
        setFormMsg({
          type: "err",
          text: data?.error ?? "Could not publish post.",
        });
        return;
      }

      setPosts((prev) => [data.post!, ...prev]);
      setTitle("");
      setBody("");
      setFormMsg({ type: "ok", text: "Posted to the Usool Community!" });
    } catch {
      setFormMsg({ type: "err", text: "Network error while publishing post." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLike(postId: string) {
    if (!isSignedIn) {
      setFormMsg({ type: "err", text: "Sign in first to upvote helpful posts." });
      return;
    }

    if (postId.startsWith("seed-")) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p
        )
      );
      return;
    }

    const res = await fetch(`/api/community/${encodeURIComponent(postId)}/like`, {
      method: "POST",
    });
    const data = (await res.json().catch(() => null)) as
      | { likesCount?: number }
      | null;
    if (res.ok && typeof data?.likesCount === "number") {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likesCount: data.likesCount! } : p
        )
      );
    }
  }

  async function handleReply(postId: string) {
    const text = (replyDrafts[postId] ?? "").trim();
    if (!text) return;

    setReplyingId(postId);
    try {
      const res = await fetch(`/api/community/${encodeURIComponent(postId)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const data = (await res.json().catch(() => null)) as
        | { reply?: CommunityPostView["replies"][number]; error?: string }
        | null;

      if (!res.ok || !data?.reply) {
        setFormMsg({
          type: "err",
          text: data?.error ?? "Could not post reply.",
        });
        return;
      }

      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, replies: [...p.replies, data.reply!] }
            : p
        )
      );
      setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
    } finally {
      setReplyingId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search community questions, tips, or skills..."
              aria-label="Search community discussions"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-3 pl-9 text-sm text-[var(--ink-primary)]"
            />
          </div>
          <select
            aria-label="Filter discussions by skill category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
          >
            <option value="all">All Skill Categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-sm text-[var(--ink-muted)]">
                No discussions match your filter yet. Start a new thread on the right!
              </CardContent>
            </Card>
          ) : (
            filteredPosts.map((post) => (
              <Card key={post.id}>
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{post.categoryNameEn}</Badge>
                      <Badge
                        variant={
                          post.postType === "TIP"
                            ? "success"
                            : post.postType === "SHOWCASE"
                              ? "warning"
                              : "outline"
                        }
                      >
                        {POST_TYPE_LABELS[post.postType]}
                      </Badge>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {new Date(post.createdAtIso).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{post.title}</CardTitle>
                  <CardDescription>
                    Posted by <strong className="text-[var(--ink-primary)]">{post.authorName}</strong>{" "}
                    {post.authorRole === "INSTRUCTOR" && (
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        · Verified Doer / Trainer
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {post.body}
                  </p>

                  <div className="flex items-center gap-4 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => void handleLike(post.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-emerald-600/50 hover:text-emerald-700"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Helpful ({post.likesCount})
                    </button>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {post.replies.length}{" "}
                      {post.replies.length === 1 ? "reply" : "replies"}
                    </span>
                  </div>

                  {post.replies.length > 0 && (
                    <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                      {post.replies.map((reply, idx) => (
                        <div key={idx} className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--ink-primary)]">
                              {reply.authorName}
                            </span>
                            {reply.authorRole === "INSTRUCTOR" && (
                              <Badge variant="success" className="text-[10px]">
                                Trainer
                              </Badge>
                            )}
                          </div>
                          <p className="leading-relaxed text-[var(--ink-secondary)]">
                            {reply.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {isSignedIn && !post.id.startsWith("seed-") && (
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[post.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder="Share your feedback or answer..."
                        className="h-9 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--ink-primary)]"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={replyingId === post.id}
                        onClick={() => void handleReply(post.id)}
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Reply
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <div className="space-y-6 lg:col-span-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <CardTitle className="text-lg">Ask or Share with Doers</CardTitle>
            </div>
            <CardDescription>
              Ask a practical question, share what you built, or post a real-world tip.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isSignedIn ? (
              <div className="space-y-3 text-sm text-[var(--ink-secondary)]">
                <p>
                  Sign in with your email OTP to post questions, share practice results, and get feedback from trainers.
                </p>
                <Button className="w-full bg-emerald-700 text-white hover:bg-emerald-800" asChild>
                  <Link href="/login">Sign in to post</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleCreatePost} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Post type"
                    value={postType}
                    onChange={(e) =>
                      setPostType(e.target.value as CommunityPostType)
                    }
                    className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium"
                  >
                    <option value="QUESTION">Question</option>
                    <option value="TIP">Practitioner Tip</option>
                    <option value="SHOWCASE">I Tried It!</option>
                  </select>

                  <select
                    aria-label="Skill category"
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Headline (e.g. Need help choosing wall putty)"
                  className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />

                <textarea
                  required
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Describe what you tried, what happened, or share your practical tip..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm"
                />

                {formMsg && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      formMsg.type === "ok"
                        ? "bg-[var(--success-bg)] text-[var(--success)]"
                        : "bg-[var(--error-bg)] text-[var(--error)]"
                    }`}
                  >
                    {formMsg.text}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4" aria-hidden="true" />
                      Post to Community
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
