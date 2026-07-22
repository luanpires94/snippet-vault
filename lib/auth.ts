import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

function getEncodedSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Defina a variável de ambiente JWT_SECRET.");
  }
  return new TextEncoder().encode(secret);
}

export const TOKEN_NAME = "token";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signToken(payload: { userId: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getEncodedSecret());
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getEncodedSecret());
    return payload as { userId: string; email: string };
  } catch {
    return null;
  }
}

/** Lê a sessão a partir do cookie (uso em API Routes / Server Components). */
export async function getSession() {
  const store = await cookies();
  const token = store.get(TOKEN_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** Define o cookie de autenticação. */
export async function setAuthCookie(token: string) {
  const store = await cookies();
  store.set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** Remove o cookie de autenticação. */
export async function clearAuthCookie() {
  const store = await cookies();
  store.delete(TOKEN_NAME);
}
