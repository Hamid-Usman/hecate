import "server-only";
<<<<<<< HEAD
import { createHmac, createPublicKey, createHash, randomBytes, timingSafeEqual, verify as verifySignature, type JsonWebKey } from "node:crypto";
=======
import { createHmac, createPublicKey, createHash, randomBytes, timingSafeEqual, verify as verifySignature } from "node:crypto";
>>>>>>> 07fe209c75c4977947ebb316a3d54243deb027bd

export const GOOGLE_STATE_COOKIE = "hecate_google_state";
export const GOOGLE_NONCE_COOKIE = "hecate_google_nonce";
export const GOOGLE_VERIFIER_COOKIE = "hecate_google_verifier";
const ISSUER = "hecate-dashboard";
const AUDIENCE = "hecate-api";
const CALLBACK_PATH = "/api/auth/google/callback";

export function createOAuthValues() {
  const verifier = randomBytes(32).toString("base64url");
  return {
    state: randomBytes(32).toString("base64url"),
    nonce: randomBytes(32).toString("base64url"),
    verifier,
    challenge: createHash("sha256").update(verifier).digest("base64url"),
  };
}

export function appCallbackUrl(requestUrl: string): string {
  const configured = process.env.APP_URL?.trim();
  if (!configured && process.env.NODE_ENV === "production") throw new Error("APP_URL must be set in production");
  const base = new URL(configured || requestUrl);
  if (base.protocol !== "https:" && process.env.NODE_ENV === "production") throw new Error("APP_URL must use HTTPS in production");
  return new URL(CALLBACK_PATH, base).toString();
}

export function oauthCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/api/auth/google",
    maxAge: 600,
  };
}

export function valuesMatch(left: string | undefined, right: string | null): boolean {
  if (!left || !right) return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

type GoogleClaims = {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  iss: string;
  aud: string | string[];
  azp?: string;
  exp: number;
  iat?: number;
  nbf?: number;
  nonce: string;
};

function decodeJson(segment: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(segment, "base64url").toString("utf8")) as Record<string, unknown>;
}

export async function verifyGoogleIdToken(idToken: string, expectedNonce: string): Promise<GoogleClaims> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error("Google OAuth is not configured");
  const [encodedHeader, encodedPayload, encodedSignature, extra] = idToken.split(".");
  if (!encodedHeader || !encodedPayload || !encodedSignature || extra !== undefined) throw new Error("Malformed Google ID token");

  const header = decodeJson(encodedHeader);
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported Google ID token signature");
  const keysResponse = await fetch("https://www.googleapis.com/oauth2/v3/certs", { cache: "no-store" });
  if (!keysResponse.ok) throw new Error("Could not load Google signing keys");
  const keys = (await keysResponse.json()) as { keys?: Array<JsonWebKey & { kid?: string; alg?: string; use?: string }> };
  const jwk = keys.keys?.find((key) => key.kid === header.kid && key.alg === "RS256" && key.use === "sig");
  if (!jwk) throw new Error("Unknown Google ID token signing key");

  const key = createPublicKey({ key: jwk, format: "jwk" });
  const signedBytes = Buffer.from(`${encodedHeader}.${encodedPayload}`);
  const signature = Buffer.from(encodedSignature, "base64url");
  if (!verifySignature("RSA-SHA256", signedBytes, key, signature)) throw new Error("Invalid Google ID token signature");

  const claims = decodeJson(encodedPayload) as unknown as GoogleClaims;
  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") throw new Error("Invalid Google issuer");
  if (!audiences.includes(clientId) || (claims.azp && claims.azp !== clientId)) throw new Error("Invalid Google audience");
  if (!Number.isFinite(claims.exp) || claims.exp <= now || (claims.nbf !== undefined && claims.nbf > now)) throw new Error("Expired Google ID token");
  if (claims.iat !== undefined && claims.iat > now + 120) throw new Error("Google ID token issued in the future");
  if (claims.nonce !== expectedNonce || !claims.sub || !claims.email || claims.email_verified !== true) throw new Error("Google account email is not verified");
  return claims;
}

export function signDashboardToken(claims: Pick<GoogleClaims, "sub" | "email" | "name">): { token: string; expiresIn: number } {
  const secret = process.env.API_JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("API_JWT_SECRET must match the backend and be at least 32 characters");
  const configuredTtl = Number(process.env.API_JWT_TTL_SECONDS ?? 3600);
  if (!Number.isInteger(configuredTtl) || configuredTtl < 60 || configuredTtl > 86_400) throw new Error("API_JWT_TTL_SECONDS must be between 60 and 86400");
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: claims.sub, email: claims.email, name: claims.name, iss: ISSUER, aud: AUDIENCE, iat: now, exp: now + configuredTtl }),
  ].join(".");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return { token: `${body}.${signature}`, expiresIn: configuredTtl };
}

export async function exchangeGoogleCode(code: string, verifier: string, redirectUri: string): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Google OAuth credentials are not configured");
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
    code_verifier: verifier,
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const result = (await response.json()) as { id_token?: string };
  if (!response.ok || !result.id_token) throw new Error("Google token exchange failed");
  return result.id_token;
}
