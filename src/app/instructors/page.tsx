import type { Metadata } from "next";
import { BookOpen, MapPin, Star } from "lucide-react";
import { getActiveInstructors } from "@/lib/catalog/repository";
import { InstructorAvatar } from "@/components/public/instructor-avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Instructors",
  description:
    "Meet the educators, industry practitioners, and mentors teaching across Skills, AI, Business, Academics, and Finance at Usool School.",
};

export default async function InstructorsPage() {
  const instructors = await getActiveInstructors();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Faculty</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Learn from practitioners who explain clearly
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Educators and domain specialists teaching practical skills, academics,
          business growth, and personal finance in plain language.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {instructors.map((instructor) => (
          <Card key={instructor.slug}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge>{instructor.specialty}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)]">
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  {instructor.rating.toFixed(1)}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-3.5">
                <InstructorAvatar
                  name={instructor.name}
                  photoUrl={instructor.photoUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <CardTitle className="truncate">{instructor.name}</CardTitle>
                  <CardDescription className="truncate">
                    {instructor.role}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[var(--ink-secondary)]">
              <p className="leading-relaxed">{instructor.bio}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {instructor.city}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {instructor.coursesCount}{" "}
                  {instructor.coursesCount === 1 ? "course" : "courses"}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
