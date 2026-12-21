import { unstable_rethrow } from "next/navigation";

/**
 * Resolves to null instead of throwing when a request fails, for content the
 * page can do without. Throwing would replace the whole page with an error.
 */
export async function optional<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    // Next.js signals (redirect, dynamic rendering, ...) are not failures.
    unstable_rethrow(error);
    console.error("Failed to load optional content", error);

    return null;
  }
}
