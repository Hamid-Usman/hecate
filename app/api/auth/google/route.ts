import { NextRequest, NextResponse } from "next/server";
import { appCallbackUrl, createOAuthValues, GOOGLE_NONCE_COOKIE, GOOGLE_STATE_COOKIE, GOOGLE_VERIFIER_COOKIE, oauthCookieOptions } from "@/lib/google-oauth";

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(new URL("/login?google=failed", request.url));

  try {
    const callback = appCallbackUrl(request.url);
    const values = createOAuthValues();
    const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    googleUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callback,
      response_type: "code",
      scope: "openid email profile",
      state: values.state,
      nonce: values.nonce,
      code_challenge: values.challenge,
      code_challenge_method: "S256",
    }).toString();

    const response = NextResponse.redirect(googleUrl);
    const options = oauthCookieOptions();
    response.cookies.set(GOOGLE_STATE_COOKIE, values.state, options);
    response.cookies.set(GOOGLE_NONCE_COOKIE, values.nonce, options);
    response.cookies.set(GOOGLE_VERIFIER_COOKIE, values.verifier, options);
    return response;
  } catch {
    return NextResponse.redirect(new URL("/login?google=failed", request.url));
  }
}
