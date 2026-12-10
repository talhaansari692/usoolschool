import { ContactMessageModel } from "@/lib/db/models/engagement";

export const SUPPORT_PAGE_SIZE = 20;

async function readRequests(userId: string | undefined, skip: number, limit: number) {
  const requests = await ContactMessageModel
    .find({ userId: userId ?? { $exists: true } })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return requests.map((request) => ({
    id: String(request._id),
    name: request.name,
    email: request.email,
    topic: request.topic,
    message: request.message,
    createdAt: new Date(request.createdAt).toISOString(),
  }));
}

export function listLearnerSupportRequests(userId: string) {
  return readRequests(userId, 0, SUPPORT_PAGE_SIZE);
}

export async function getAdminSupportPage(page: number) {
  const requests = await readRequests(undefined, (page - 1) * SUPPORT_PAGE_SIZE, SUPPORT_PAGE_SIZE + 1);
  return {
    requests: requests.slice(0, SUPPORT_PAGE_SIZE),
    hasNext: requests.length > SUPPORT_PAGE_SIZE,
    page,
  };
}

export type AdminSupportPage = Awaited<ReturnType<typeof getAdminSupportPage>>;
