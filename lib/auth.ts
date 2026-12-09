import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getDb } from "./firebase-admin";
import { AdminUser } from "./types";

const DEV_FALLBACK_SECRET = "dusol_dev_only_jwt_secret_change_in_production";

function getJwtSecret(): Uint8Array | null {
  const secret = process.env.ADMIN_JWT_SECRET?.trim();
  if (secret) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

function isAllowedAdminEmail(email: string): boolean {
  const allowedEmail = process.env.ADMIN_ALLOWED_EMAIL?.trim().toLowerCase();
  if (!allowedEmail) return true;
  return email.trim().toLowerCase() === allowedEmail;
}

export const COOKIE_NAME = "dusol_admin_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "admin" | "superadmin" | "counselor" | "editor";
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error("ADMIN_JWT_SECRET is required in production.");
  }
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const secret = getJwtSecret();
    if (!secret) return null;
    const { payload } = await jwtVerify(token, secret);
    const email = (payload.email as string) || "";
    if (!email || !isAllowedAdminEmail(email)) {
      return null;
    }
    return {
      userId: payload.userId as string,
      email,
      name: payload.name as string,
      role: (payload.role as SessionPayload["role"]) || "admin",
    };
  } catch {
    return null;
  }
}

export async function getAdminFromRequest(request?: NextRequest): Promise<AdminUser | null> {
  try {
    let token: string | undefined;
    if (request) {
      token = request.cookies.get(COOKIE_NAME)?.value;
    }
    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value;
    }
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload || !payload.email) return null;

    const db = getDb();
    if (!db) {
      return null;
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    if (!isAllowedAdminEmail(cleanEmail)) {
      return null;
    }

    const doc = await db.collection("adminUsers").doc(cleanEmail).get();
    if (!doc.exists) {
      return null;
    }

    const data = doc.data() as AdminUser;
    return {
      id: doc.id,
      email: data.email,
      name: data.name || "Administrator",
      role: data.role || "admin",
    };
  } catch (error) {
    console.error("[getAdminFromRequest] Error:", error);
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  return getAdminFromRequest();
}

export async function verifyAdminCredentials(
  email: string,
  plainPassword: string
): Promise<{ user: AdminUser | null; error?: string }> {
  const db = getDb();
  if (!db) {
    return { user: null, error: "Database service unavailable. Please check server configuration." };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!isAllowedAdminEmail(cleanEmail)) {
    return { user: null, error: "Invalid email or password." };
  }

  const doc = await db.collection("adminUsers").doc(cleanEmail).get();

  if (!doc.exists) {
    return { user: null, error: "Invalid email or password." };
  }

  const userData = doc.data();
  if (!userData || !userData.password) {
    return { user: null, error: "Account misconfigured. Please contact system administrator." };
  }

  const storedPassword = String(userData.password);
  const isBcrypt = storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$");
  const isMatch = isBcrypt
    ? await bcrypt.compare(plainPassword, storedPassword)
    : storedPassword === plainPassword;

  if (!isMatch) {
    return { user: null, error: "Invalid email or password." };
  }

  return {
    user: {
      id: doc.id,
      email: userData.email,
      name: userData.name || "Administrator",
      role: userData.role || "admin",
    },
  };
}

export async function hashPassword(plainText: string): Promise<string> {
  return await bcrypt.hash(plainText, 10);
}

export async function updateAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) {
    return { success: false, error: "Database service unavailable." };
  }

  const cleanEmail = email.trim().toLowerCase();
  const docRef = db.collection("adminUsers").doc(cleanEmail);
  const doc = await docRef.get();

  if (!doc.exists) {
    return { success: false, error: "Administrator account not found." };
  }

  const userData = doc.data();
  if (!userData || !userData.password) {
    return { success: false, error: "Account misconfigured." };
  }

  const storedPassword = String(userData.password);
  const isBcrypt = storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$");
  const isMatch = isBcrypt
    ? await bcrypt.compare(currentPassword, storedPassword)
    : storedPassword === currentPassword;

  if (!isMatch) {
    return { success: false, error: "Current password is incorrect." };
  }

  if (newPassword.trim().length < 6) {
    return { success: false, error: "New password must be at least 6 characters long." };
  }

  const hashedPassword = await hashPassword(newPassword.trim());
  await docRef.set(
    {
      password: hashedPassword,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return { success: true };
}

export async function getAdminUsers(): Promise<Omit<AdminUser, "password">[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const snap = await db.collection("adminUsers").get();
    const users: Omit<AdminUser, "password">[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      users.push({
        id: doc.id,
        email: data.email || doc.id,
        name: data.name || "Administrator",
        role: (data.role as AdminUser["role"]) || "admin",
        createdAt: data.createdAt || "2026-01-01T00:00:00.000Z",
        updatedAt: data.updatedAt || data.createdAt,
      });
    });
    return users;
  } catch (err) {
    console.error("[getAdminUsers] Error:", err);
    return [];
  }
}

export async function createAdminUser(userData: {
  email: string;
  name: string;
  password: string;
  role: AdminUser["role"];
}): Promise<{ success: boolean; user?: Omit<AdminUser, "password">; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database service unavailable." };

  const cleanEmail = userData.email.trim().toLowerCase();
  const existing = await db.collection("adminUsers").doc(cleanEmail).get();
  if (existing.exists) {
    return { success: false, error: "An account with this email already exists." };
  }

  const now = new Date().toISOString();
  const hashedPassword = await hashPassword(userData.password.trim());

  const newUser = {
    id: cleanEmail,
    email: cleanEmail,
    name: userData.name.trim(),
    password: hashedPassword,
    role: userData.role || "admin",
    createdAt: now,
    updatedAt: now,
  };

  await db.collection("adminUsers").doc(cleanEmail).set(newUser);

  return {
    success: true,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
    },
  };
}

export async function deleteAdminUser(id: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database service unavailable." };

  const cleanId = id.trim().toLowerCase();
  const docRef = db.collection("adminUsers").doc(cleanId);
  const doc = await docRef.get();
  if (!doc.exists) {
    return { success: false, error: "User account not found." };
  }

  const data = doc.data();
  if (data?.role === "superadmin") {
    return { success: false, error: "Superadmin accounts cannot be deleted directly." };
  }

  await docRef.delete();
  return { success: true };
}
