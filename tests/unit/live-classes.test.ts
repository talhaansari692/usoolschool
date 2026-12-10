import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { liveClassEmailContent } from "@/lib/live-classes/emails";
import { isConfirmedLiveClassPayment, verifyLiveClassCallback } from "@/lib/live-classes/payments";
import { getLiveClassReminderAt, getLiveClassReturn, getLiveClassWindow } from "@/lib/live-classes/schedule";

vi.mock("@/lib/env", () => ({ getServerEnv: () => ({ RAZORPAY_KEY_SECRET: "fixture-secret" }) }));

describe("Live class registration and reminders", () => {
  const startsAt = new Date("2026-12-10T12:00:00.000Z");
  const reference = "0123456789abcdef0123456789abcdef";

  it("schedules reminders before start and keeps the sign-in return inside the dashboard", () => {
    expect(getLiveClassReminderAt(startsAt, new Date("2026-12-10T10:00:00Z"))?.toISOString()).toBe("2026-12-10T11:30:00.000Z");
    expect(getLiveClassReminderAt(startsAt, new Date("2026-12-10T11:50:00Z"))?.toISOString()).toBe("2026-12-10T11:51:00.000Z");
    expect(getLiveClassReminderAt(startsAt, new Date("2026-12-10T11:59:30Z"))).toBeUndefined();
    expect(getLiveClassWindow(startsAt, 30).opensAt.toISOString()).toBe("2026-12-10T11:50:00.000Z");
    expect(getLiveClassReturn({ next: "live-classes", session: "excel-qa" })).toBe("/dashboard/live-classes#class-excel-qa");
    expect(getLiveClassReturn({ next: "https://example.test" })).toBeUndefined();
  });

  it("uses the dashboard link and IST in both reservation emails", () => {
    const data = { title: "Excel Q&A", slug: "excel-qa", startsAt, appUrl: "https://usool.example" };
    const confirmation = liveClassEmailContent("confirmation", data);
    const reminder = liveClassEmailContent("reminder", data);
    expect(confirmation.subject).toBe("Seat reserved: Excel Q&A");
    expect(reminder.subject).toBe("Starting soon: Excel Q&A");
    for (const mail of [confirmation, reminder]) {
      expect(mail.text).toContain("IST");
      expect(mail.text).toContain("https://usool.example/login?next=live-classes&session=excel-qa");
    }
  });

  it("requires a signed Razorpay return and the complete verified amount for the same reservation", () => {
    const params = new URLSearchParams({
      razorpay_payment_link_id: "plink_Example",
      razorpay_payment_link_reference_id: reference,
      razorpay_payment_link_status: "paid",
      razorpay_payment_id: "pay_Example",
      razorpay_signature: createHmac("sha256", "fixture-secret")
        .update(`plink_Example|${reference}|paid|pay_Example`).digest("hex"),
    });
    expect(verifyLiveClassCallback(params)).toEqual({ reference, linkId: "plink_Example" });
    params.set("razorpay_payment_id", "pay_Different");
    expect(verifyLiveClassCallback(params)).toBeNull();

    const booking = { reference, amountPaise: 19900 };
    const link = { reference_id: reference, amount: 19900, amount_paid: 19900, currency: "INR", status: "paid" as const };
    expect(isConfirmedLiveClassPayment(link, booking)).toBe(true);
    expect(isConfirmedLiveClassPayment({ ...link, amount_paid: 19899 }, booking)).toBe(false);
    expect(isConfirmedLiveClassPayment({ ...link, reference_id: "wrong-reference" }, booking)).toBe(false);
  });
});
