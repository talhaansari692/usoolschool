import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getActiveCategories } from "@/lib/catalog/repository";
import { getCommunityPosts } from "@/lib/community/posts";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { CommunityBoardClient } from "@/components/public/community-board-client";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Usool Community",
  description:
    "Knowledge belongs to everyone. Ask practical questions, share what you practiced, and learn directly from real practitioners.",
};

export default async function CommunityPage() {
  const [user, categories, posts] = await Promise.all([
    getCurrentUser(),
    getActiveCategories(),
    getCommunityPosts(),
  ]);

  return (
    <div>
      <PageHeroHeader
        tone="coral"
        badge="Usool Community"
        title="Knowledge belongs to"
        highlight="everyone."
        description="Ask questions after practicing a lesson, get feedback from real practitioners, and share tips that help others become self-reliant."
        actions={
          <Button variant="accent" className="rounded-full" asChild>
            <Link href="/become-instructor">
              Become a Trainer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CommunityBoardClient
          initialPosts={posts}
          categories={categories}
          isSignedIn={Boolean(user)}
        />
      </div>
    </div>
  );
}
