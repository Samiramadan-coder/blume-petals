"use server";

import {
  ForgotPasswordForm,
  LoginForm,
  LoginResponse,
  PhoneLoginForm,
  RegisterFormWithEmail,
  ResetPasswordForm,
} from "@/types/auth";
import { http, ValidationError } from "./http";
import { setAuthCookie } from "./auth-cookie";

/**
 * Register a new user and return serializable field errors for the client form.
 */
type RegisterResult =
  | { success: true }
  | {
      success: false;
      errors?: Partial<Record<keyof RegisterFormWithEmail, string>>;
    };

export async function registerUserWithEmail(
  data: RegisterFormWithEmail,
): Promise<RegisterResult> {
  try {
    await http.post("/api/v1/auth/register", data);

    return { success: true };
  } catch (err) {
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof RegisterFormWithEmail, string>>;

      return { success: false, errors };
    }

    return { success: false };
  }
}

/**
 * Generate Register OTP
 */
type GenerateRegisterOtpResult =
  | { success: true }
  | { success: false; errors?: Partial<Record<keyof PhoneLoginForm, string>> };

export async function generateRegisterOtp(
  data: PhoneLoginForm,
): Promise<GenerateRegisterOtpResult> {
  try {
    await http.post("/api/v1/auth/otp/request", data);
    return { success: true };
  } catch (err) {
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof PhoneLoginForm, string>>;
      return { success: false, errors };
    }

    console.error("Error generating OTP:", err);
    return { success: false };
  }
}

/**
 * login
 */
type LoginResult =
  | { success: true }
  | { success: false; errors?: Partial<Record<keyof LoginForm, string>> };

export async function loginUser(data: LoginForm): Promise<LoginResult> {
  try {
    const { data: response } = await http.post<LoginResponse>(
      "/api/v1/auth/login",
      data,
    );

    await setAuthCookie(response.data.token);
    return { success: true };
  } catch (err) {
    console.error("Login error:", err);
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof LoginForm, string>>;
      return { success: false, errors };
    }

    return { success: false };
  }
}

/**
 * Forgot password
 */
type ForgotPasswordResult =
  | { success: true }
  | {
      success: false;
      errors?: Partial<Record<keyof ForgotPasswordForm, string>>;
    };

export async function forgotPassword(
  data: ForgotPasswordForm,
): Promise<ForgotPasswordResult> {
  try {
    await http.post("/api/v1/auth/password/forgot", data);
    return { success: true };
  } catch (err) {
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof ForgotPasswordForm, string>>;
      return { success: false, errors };
    }
    return { success: false };
  }
}

/**
 * Reset password
 */
type ResetPasswordResult =
  | { success: true }
  | {
      success: false;
      errors?: Partial<Record<keyof ResetPasswordForm, string>>;
    };

export async function resetPassword(
  formData: ResetPasswordForm,
): Promise<ResetPasswordResult> {
  try {
    const { data } = await http.post<LoginResponse>(
      "/api/v1/auth/password/reset",
      formData,
    );

    await setAuthCookie(data.data.token);
    return { success: true };
  } catch (err) {
    console.error("Error resetting password:", err);
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof ResetPasswordForm, string>>;
      return { success: false, errors };
    }

    return { success: false };
  }
}

/**
 * Verify an OTP code (phone login or email registration) and sign the user in.
 * The endpoint is checked against an allowlist because it comes from the client.
 */
const OTP_VERIFY_ENDPOINTS = [
  "/api/v1/auth/otp/verify",
  "/api/v1/auth/register/verify",
] as const;

export type OtpVerifyEndpoint = (typeof OTP_VERIFY_ENDPOINTS)[number];

type VerifyOtpResult =
  | { success: true }
  | { success: false; errors?: Record<string, string> };

export async function verifyOtp(
  endPoint: OtpVerifyEndpoint,
  data: Record<string, string>,
): Promise<VerifyOtpResult> {
  if (!OTP_VERIFY_ENDPOINTS.includes(endPoint)) {
    return { success: false };
  }

  try {
    const { data: response } = await http.post<LoginResponse>(endPoint, data);
    await setAuthCookie(response.data.token);
    return { success: true };
  } catch (err) {
    if (err instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(err.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      );
      return { success: false, errors };
    }

    console.error("OTP verify error:", err);
    return { success: false };
  }
}

/**
 * Sign in with a Google ID token.
 */
export async function loginWithGoogle(
  idToken: string,
): Promise<{ success: boolean }> {
  try {
    const { data } = await http.post<LoginResponse>(
      "/api/v1/auth/social/google",
      { id_token: idToken },
    );

    if (!data.data?.token) return { success: false };

    await setAuthCookie(data.data.token);
    return { success: true };
  } catch (err) {
    console.error("Google login error:", err);
    return { success: false };
  }
}

/**
 * Logout user
 */
type LogoutResult = { success: boolean };

export async function logoutUser(): Promise<LogoutResult> {
  try {
    await http.post("/api/v1/auth/logout");
    return { success: true };
  } catch (err) {
    console.error("Logout error:", err);
    return { success: false };
  }
}
