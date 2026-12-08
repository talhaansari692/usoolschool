import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
  usePathname: () => "/login",
}));

describe("EmailOtpAuth post-OTP Learner vs Instructor onboarding flow", () => {
  beforeEach(() => {
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("asks Learner vs Instructor right after OTP verification and routes Instructor to /become-instructor", async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, _init?: RequestInit) => {
        void _init;
      const url = String(input);
      if (url === "/api/auth/otp/send") {
        return new Response(JSON.stringify({ ok: true, devPreviewCode: "123456" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/auth/otp/verify") {
        return new Response(
          JSON.stringify({
            ok: true,
            needsName: true,
            needsRoleChoice: true,
            onboardingCompleted: false,
            user: { role: "LEARNER" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "/api/auth/me") {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<EmailOtpAuth />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "chef@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send 6-digit OTP/i }));

    const otpInput = await screen.findByLabelText("6-digit code");
    fireEvent.change(otpInput, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: /Verify & continue/i }));

    expect(
      await screen.findByText(/Are you a Learner or an Instructor\?/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Instructor \(Doer\)/i }));
    fireEvent.change(screen.getByLabelText("Your full name"), {
      target: { value: "Chef Kabir" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Instructor Onboarding/i })
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/become-instructor");
    });

    const patchCall = fetchMock.mock.calls.find(
      ([url]) => String(url) === "/api/auth/me"
    );
    expect(patchCall).toBeDefined();
    const patchInit = patchCall?.[1];
    expect(JSON.parse(String(patchInit?.body))).toEqual({
      accountIntent: "INSTRUCTOR",
      name: "Chef Kabir",
    });
  });

  it("routes Learner selection to /onboarding", async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, _init?: RequestInit) => {
        void _init;
      const url = String(input);
      if (url === "/api/auth/otp/send") {
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      if (url === "/api/auth/otp/verify") {
        return new Response(
          JSON.stringify({
            ok: true,
            needsName: false,
            needsRoleChoice: true,
            onboardingCompleted: false,
            user: { role: "LEARNER" },
          }),
          { status: 200 }
        );
      }
      if (url === "/api/auth/me") {
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<EmailOtpAuth />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send 6-digit OTP/i }));

    const otpInput = await screen.findByLabelText("6-digit code");
    fireEvent.change(otpInput, { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: /Verify & continue/i }));

    expect(
      await screen.findByText(/Are you a Learner or an Instructor\?/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Learner/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Learner Onboarding/i })
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/onboarding");
    });
  });
});
