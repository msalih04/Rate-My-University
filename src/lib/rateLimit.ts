// Lightweight, in-memory anti-abuse checks for the reviews API.
//
// This intentionally does NOT require accounts or email verification (see
// project decision: ship simple rate limiting now, revisit real auth
// later). Limitations: state resets on server restart and isn't shared
// across multiple server instances — fine for a single-process deployment,
// but swap for a shared store (e.g. Upstash Redis) before scaling out.

const submissionsByIp = new Map<string, number[]>();
const lastReviewByIpAndTarget = new Map<string, number>();

const MAX_SUBMISSIONS_PER_WINDOW = 5;
const SUBMISSION_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const SAME_TARGET_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** Returns true if this IP is still under its rolling submission limit. */
export function checkSubmissionRate(ip: string): boolean {
  const now = Date.now();
  const timestamps = (submissionsByIp.get(ip) ?? []).filter((t) => now - t < SUBMISSION_WINDOW_MS);
  if (timestamps.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionsByIp.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  submissionsByIp.set(ip, timestamps);
  return true;
}

/** Returns true if this IP hasn't already reviewed this exact target recently. */
export function checkTargetCooldown(ip: string, targetKey: string): boolean {
  const key = `${ip}:${targetKey}`;
  const last = lastReviewByIpAndTarget.get(key);
  const now = Date.now();
  if (last && now - last < SAME_TARGET_COOLDOWN_MS) return false;
  lastReviewByIpAndTarget.set(key, now);
  return true;
}
