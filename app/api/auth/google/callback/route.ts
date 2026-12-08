import { NextRequest, NextResponse } from "next/server";
import { sessionCookie, SESSION_COOKIE } from "@/lib/session-shared";
import {
  appCallbackUrl,
  exchangeGoogleCode,
  GOOGLE_NONCE_COOKIE,
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
  oauthCookieOptions,
  signDashboardToken,
  valuesMatch,
  verifyGoogleIdToken,
} from "@/lib/google-oauth";

function clearOAuthCookies(response: NextResponse) {
  const options = { ...oauthCookieOptions(), maxAge: 0 };
  response.cookies.set(GOOGLE_STATE_COOKIE, "", options);
  response.cookies.set(GOOGLE_NONCE_COOKIE, "", options);
  response.cookies.set(GOOGLE_VERIFIER_COOKIE, "", options);
}

function failure(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login?google=failed", request.url));
  clearOAuthCookies(response);
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const state = request.cookies.get(GOOGLE_STATE_COOKIE)?.value;
  const nonce = request.cookies.get(GOOGLE_NONCE_COOKIE)?.value;
  const verifier = request.cookies.get(GOOGLE_VERIFIER_COOKIE)?.value;
  const code = searchParams.get("code");
  if (searchParams.has("error") || !valuesMatch(state, searchParams.get("state")) || !nonce || !verifier || !code) return failure(request);

  try {
    const callback = appCallbackUrl(request.url);
    const idToken = await exchangeGoogleCode(code, verifier, callback);
    const googleUser = await verifyGoogleIdToken(idToken, nonce);
    const session = signDashboardToken(googleUser);
    const response = NextResponse.redirect(new URL("/projects", request.url));
    clearOAuthCookies(response);
    response.cookies.set(SESSION_COOKIE, session.token, sessionCookie(session.token, session.expiresIn));
    return response;
  } catch {
    return failure(request);
  }
}
