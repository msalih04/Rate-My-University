import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

// Signed-in reviewers are limited by account, using the reviews already in the database. Compass is
// limited by address, counted in the database so every server instance shares one count. Anonymous
// reviews, only possible without Cognito, get a lighter in-memory limit.

const submissionsByIp = new Map<string, number[]>();
const lastReviewByIpAndTarget = new Map<string, number>();

const MAX_SUBMISSIONS_PER_WINDOW = 5;
const SUBMISSION_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const SAME_TARGET_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

const LIMITS = {
  chat: { max: 30, windowMs: 10 * 60 * 1000 },
  recommend: { max: 30, windowMs: 10 * 60 * 1000 },
  // Gemini's free tier allows 500 requests a day in total, so one visitor shouldn't be able to use them all.
  ai: { max: 100, windowMs: 24 * 60 * 60 * 1000 },
} as const;

/**
 * Visitors can put anything at the start of x-forwarded-for, but the hosting adds the real address near
 * the end. This is how many of the hosting's own addresses come after it, measured on Amplify.
 */
const PROXIES_AFTER_VISITOR = 1;

export function getClientIp(request: Request): string {
  const addresses = (request.headers.get("x-forwarded-for") ?? "").split(",").map((a) => a.trim()).filter(Boolean);
  return addresses.at(-1 - PROXIES_AFTER_VISITOR) ?? addresses[0] ?? "unknown";
}

/** One home or phone connection gets a whole block of IPv6 addresses, so the block counts as one visitor. */
function addressBlock(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [start, end = ""] = ip.toLowerCase().split("::");
  const groups = start.split(":").filter(Boolean);
  const endGroups = end.split(":").filter(Boolean);
  const zeros = ip.includes("::") ? Array<string>(Math.max(0, 8 - groups.length - endGroups.length)).fill("0") : [];
  return [...groups, ...zeros, ...endGroups].slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":");
}

/** Counts one use and returns true if the visitor is still within the limit. */
export async function checkRate(limit: keyof typeof LIMITS, ip: string): Promise<boolean> {
  const { max, windowMs } = LIMITS[limit];
  const window = Math.floor(Date.now() / windowMs);
  // Hashed with a secret, so the database never holds anyone's address.
  const visitor = createHmac("sha256", process.env.DATABASE_AUTH_TOKEN || "local").update(addressBlock(ip)).digest("hex");

  try {
    const { count } = await prisma.rateLimit.upsert({
      where: { key: `${limit}:${window}:${visitor}` },
      create: { key: `${limit}:${window}:${visitor}`, expiresAt: new Date((window + 1) * windowMs) },
      update: { count: { increment: 1 } },
    });
    if (count === 1) await prisma.rateLimit.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    return count <= max;
  } catch (err) {
    // A database problem shouldn't take Compass down with it.
    console.error("[rate-limit] Couldn't count this request:", err);
    return true;
  }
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

/** Checks an account's recent reviews against the hourly limit and the per-target cooldown. */
export async function checkUserReviewLimits(
  userId: string,
  universityId: string,
  programId: string | null,
): Promise<"ok" | "too-many" | "already-reviewed"> {
  const now = Date.now();
  const recent = await prisma.review.findMany({
    where: { userId, createdAt: { gte: new Date(now - SAME_TARGET_COOLDOWN_MS) } },
    select: { universityId: true, programId: true, createdAt: true },
  });

  if (recent.some((r) => r.universityId === universityId && r.programId === programId)) return "already-reviewed";
  const lastHour = recent.filter((r) => now - r.createdAt.getTime() < SUBMISSION_WINDOW_MS);
  return lastHour.length >= MAX_SUBMISSIONS_PER_WINDOW ? "too-many" : "ok";
}
