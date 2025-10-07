// lib/auth.ts
import { SignJWT, jwtVerify } from "jose";

export const JWT_COOKIE_NAME = "auth_token";
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");

export async function signJwt(payload: any) {
  console.log("Signing JWT with payload:", payload);

  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);

  return token;
}

export async function verifyJwt(token: string) {
  try {
    console.log("Verifying JWT token...");
    const { payload } = await jwtVerify(token, JWT_SECRET);
    console.log("JWT verified:", payload);
    return payload;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return null;
  }
}
