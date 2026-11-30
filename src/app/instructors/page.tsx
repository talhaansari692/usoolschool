import type { Metadata } from "next";
import { MapPin, BookOpen } from "lucide-react";
import { SEED_INSTRUCTORS } from "@/lib/catalog/courses";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Instructors",
  description:
    "Meet the Indian educators, CAs, credit analysts, and MSME advisors teaching at Usool School.",
};

export default function InstructorsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Faculty</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Learn from practitioners who explain clearly
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Every Usool School instructor commits to plain-language teaching,
          verified Indian examples, and zero return promises.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SEED_INSTRUCTORS.map((instructor) => (
          <Card key={instructor.name}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge>{instructor.specialty}</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {instructor.city}
                </span>
              </div>
              <CardTitle className="mt-3">{instructor.name}</CardTitle>
              <CardDescription>{instructor.role}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[var(--ink-secondary)]">
              <p className="leading-relaxed">{instructor.bio}</p>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {instructor.coursesCount}{" "}
                {instructor.coursesCount === 1 ? "course" : "courses"} on Usool
                School
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
