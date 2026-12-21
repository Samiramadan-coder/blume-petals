import { cookies } from "next/headers";

/**
 * Store the API token in the HTTP-only auth cookie.
 *
 * Deliberately NOT a Server Action (no "use server" here): it is only called
 * from inside the login/OTP/Google/reset actions, so the token never has to
 * travel through browser JavaScript.
 */
export async function setAuthCookie(token: string) {
  (await cookies()).set("token", token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
}
