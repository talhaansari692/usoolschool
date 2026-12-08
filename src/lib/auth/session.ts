import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getServerEnv } from "@/lib/env";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import {
  UserModel,
  type AccountIntent,
  type IUser,
  type UserRole,
} from "@/lib/db/models/user";

export const SESSION_COOKIE_NAME = "usool_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 14; // 14 days

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  name?: string;
}

function getJwtKey(): Uint8Array {
  const env = getServerEnv();
  if (env.AUTH_SECRET && env.AUTH_SECRET.length >= 16) {
    return new TextEncoder().encode(env.AUTH_SECRET);
  }
  if (env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production.");
  }
  return new TextEncoder().encode("dev-only-usool-school-auth-secret-key");
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(getJwtKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    const role = payload.role;
    if (role !== "LEARNER" && role !== "INSTRUCTOR" && role !== "ADMIN") {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role,
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: getServerEnv().NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySessionToken(raw);
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  accountIntent?: AccountIntent;
  preferredLanguage: "EN" | "HI";
  city?: string;
  occupation?: string;
  ageGroup?: string;
  goals: string[];
  literacyScore?: number;
  literacyLevel?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  onboardingCompleted: boolean;
  onboardingStep: number;
  currentStreak: number;
  badges: string[];
}

function serializeUser(user: IUser): AuthenticatedUser {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    accountIntent: user.accountIntent,
    preferredLanguage: user.preferredLanguage,
    city: user.city,
    occupation: user.occupation,
    ageGroup: user.ageGroup,
    goals: user.goals,
    literacyScore: user.literacyScore,
    literacyLevel: user.literacyLevel,
    onboardingCompleted: user.onboardingCompleted,
    onboardingStep: user.onboardingStep,
    currentStreak: user.currentStreak,
    badges: user.badges,
  };
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await getSessionPayload();
  if (!session) return null;

  if (!isDatabaseConfigured()) {
    return {
      id: session.sub,
      email: session.email,
      name: session.name,
      role: session.role,
      preferredLanguage: "EN",
      goals: [],
      onboardingCompleted: false,
      onboardingStep: 0,
      currentStreak: 0,
      badges: [],
    };
  }

  try {
    await connectToDatabase();
    const user = await UserModel.findById(session.sub);
    if (!user || !user.isActive) return null;
    return serializeUser(user);
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
