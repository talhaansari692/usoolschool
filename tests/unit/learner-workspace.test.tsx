import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/support/route";
import { GET as getAdminSupport } from "@/app/api/admin/support/route";
import CourseDetailPage from "@/app/courses/[slug]/page";
import DashboardCoursePage from "@/app/dashboard/courses/[slug]/page";
import { AdminConsoleClient } from "@/components/admin/admin-console-client";
import { SEED_COURSES } from "@/lib/catalog/courses";
import { listLearnerSupportRequests } from "@/lib/support/repository";

const { getCurrentUser, getCourseBySlug, getEnrollment, createRequest, findRequests } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getCourseBySlug: vi.fn(),
  getEnrollment: vi.fn(),
  createRequest: vi.fn(),
  findRequests: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: (href: string) => { throw new Error(`Redirect to ${href}`); },
  notFound: () => { throw new Error("Not found"); },
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/auth/session", () => ({
  getCurrentUser,
  async requireRole(roles: string[]) {
    const user = await getCurrentUser();
    if (!user) throw new Error("UNAUTHORIZED");
    if (!roles.includes(user.role)) throw new Error("FORBIDDEN");
    return user;
  },
}));
vi.mock("@/lib/catalog/repository", () => ({
  getCourseBySlug,
  getUserEnrollmentForCourse: getEnrollment,
  getUserCertificates: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/lib/db/mongoose", () => ({
  isDatabaseConfigured: () => true,
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/db/models/engagement", () => ({
  ContactMessageModel: { create: createRequest, find: findRequests },
}));

const user = { id: "user-1", name: "Asha", email: "asha@example.test", role: "LEARNER" };
const course = SEED_COURSES.find((item) => item.slug === "workplace-communication-and-excel")!;
const params = Promise.resolve({ slug: course.slug });

beforeEach(() => {
  vi.clearAllMocks();
  getCourseBySlug.mockResolvedValue(course);
  getEnrollment.mockResolvedValue(null);
  getCurrentUser.mockResolvedValue(user);
});

afterEach(() => vi.unstubAllGlobals());

describe("Private course workspace", () => {
  it("shows the enrolled learner a dashboard link on the public page and keeps the player inside My Courses", async () => {
    getEnrollment.mockResolvedValue({ progressPercent: 0, completedLessonSlugs: [] });
    const { unmount } = render(await CourseDetailPage({ params }));
    expect(screen.getByRole("heading", { name: /already enrolled/i })).toBeInTheDocument();
    const action = screen.getByRole("link", { name: "Complete your course" });
    expect(action).toHaveAttribute("href", `/dashboard/courses/${course.slug}`);
    expect(screen.queryByRole("heading", { name: "Course curriculum" })).not.toBeInTheDocument();
    unmount();

    render(await DashboardCoursePage({ params, searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("link", { name: "Back to My Courses" })).toHaveAttribute("href", "/dashboard/courses");
    expect(screen.getByRole("button", { name: "Mark complete" })).toBeInTheDocument();
  });

  it("blocks use of the dashboard player until the learner enrolls", async () => {
    await expect(DashboardCoursePage({ params, searchParams: Promise.resolve({}) }))
      .rejects.toThrow(`Redirect to /courses/${course.slug}`);
  });
});

describe("Learner support", () => {
  function request(body: unknown) {
    return new NextRequest("http://localhost:3000/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json", Host: "localhost:3000", Origin: "http://localhost:3000" },
      body: JSON.stringify(body),
    });
  }

  it("requires a signed-in learner and uses the session identity on the support request", async () => {
    const details = { topic: "Course or lesson access", message: "Please help me open my course." };
    getCurrentUser.mockResolvedValueOnce(null);
    expect((await POST(request(details))).status).toBe(401);
    expect(createRequest).not.toHaveBeenCalled();
    expect((await POST(request({ ...details, userId: "other", email: "other@example.test" }))).status).toBe(201);
    expect(createRequest).toHaveBeenCalledWith({ ...details, name: user.name, userId: user.id, email: user.email });
  });

  it("lists dashboard support records in the admin inbox and scopes learner history by account", async () => {
    const request = { _id: "request-1", name: user.name, email: user.email, topic: "Account", message: "I need help with my account.", createdAt: new Date("2026-12-09") };
    const skip = vi.fn().mockReturnValue({ limit: () => ({ lean: async () => [request] }) });
    findRequests.mockReturnValue({ sort: () => ({ skip }) });
    const inboxRequest = new NextRequest("http://localhost:3000/api/admin/support?page=2");
    expect((await getAdminSupport(inboxRequest)).status).toBe(403);
    expect(findRequests).not.toHaveBeenCalled();
    getCurrentUser.mockResolvedValue({ ...user, role: "ADMIN" });
    const adminResponse = await getAdminSupport(inboxRequest);
    expect(adminResponse.status).toBe(200);
    expect(skip).toHaveBeenCalledWith(20);
    expect(findRequests).toHaveBeenCalledWith({ userId: { $exists: true } });
    await listLearnerSupportRequests(user.id);
    expect(findRequests).toHaveBeenLastCalledWith({ userId: user.id });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(adminResponse));

    render(<AdminConsoleClient
      userRole="ADMIN"
      userEmail="admin@example.test"
      initialDbConnected
      initialStats={{ categories: 0, courses: 0, publishedCourses: 0, videoLessons: 0, users: 1, enrollments: 0, certificates: 0, liveClasses: 0 }}
      initialCategories={[]}
      initialCourses={[]}
      initialLiveClasses={[]}
      initialUsers={[]}
      initialInquiries={[]}
    />);
    fireEvent.click(screen.getByRole("tab", { name: "Support Requests" }));
    expect(await screen.findByText(request.message)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: user.email })).toHaveAttribute("href", `mailto:${user.email}`);
  });
});
