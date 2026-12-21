// Per-user daily limit for paid bouquet generations (server only).
//
// The counts live in this Node process's memory: they reset when the app
// restarts, and if the host runs several app processes each one counts on its
// own. That is enough to stop one account from running up the Gemini bill, but
// a hard, shared quota belongs in the Laravel API (see README).

const DEFAULT_DAILY_LIMIT = 10;

type Usage = { day: string; count: number; inFlight: boolean };

const usage = new Map<number, Usage>();

export function getDailyGenerationLimit(): number {
  const value = Number(process.env.BUILDER_DAILY_GENERATION_LIMIT);

  return Number.isInteger(value) && value > 0 ? value : DEFAULT_DAILY_LIMIT;
}

// Days are counted in UTC
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

// Seconds until the limit resets at UTC midnight, for the Retry-After header
export function secondsUntilReset(): number {
  const now = new Date();
  const midnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
  );

  return Math.ceil((midnight - now.getTime()) / 1000);
}

function current(userId: number): Usage {
  const day = today();
  const entry = usage.get(userId);

  if (entry && entry.day === day) return entry;

  // Drop yesterday's entries so the map does not grow forever
  for (const [id, other] of usage) {
    if (other.day !== day && !other.inFlight) usage.delete(id);
  }

  const fresh = { day, count: 0, inFlight: false };
  usage.set(userId, fresh);

  return fresh;
}

// True if the user may start a generation now (without using one up)
export function canGenerate(userId: number): boolean {
  const entry = current(userId);

  return !entry.inFlight && entry.count < getDailyGenerationLimit();
}

// Use up one generation. Returns a release function, or null if over the limit
// or another generation for this user is still running.
export function reserveGeneration(
  userId: number,
): ((options: { refund: boolean }) => void) | null {
  const entry = current(userId);

  if (entry.inFlight || entry.count >= getDailyGenerationLimit()) return null;

  entry.count += 1;
  entry.inFlight = true;

  return ({ refund }) => {
    entry.inFlight = false;

    if (refund && entry.day === today()) {
      entry.count = Math.max(0, entry.count - 1);
    }
  };
}
