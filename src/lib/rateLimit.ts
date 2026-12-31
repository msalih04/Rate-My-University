import { prisma } from "@/lib/prisma";

// Signed-in reviewers are limited by account, using the reviews already in the
// database. Everything else is limited by IP in memory, which is only a light
// deterrent: it resets on restart, isn't shared between server instances, and
// x-forwarded-for can be spoofed.

const submissionsByIp = new Map<string, number[]>();
const lastReviewByIpAndTarget = new Map<string, number>();
const chatMessagesByIp = new Map<string, number[]>();

const MAX_SUBMISSIONS_PER_WINDOW = 5;
const SUBMISSION_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const SAME_TARGET_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

// Separate, more generous limit for the AI recommender chat. A real
// back-and-forth conversation needs far more than the 5/hour review limit.
const MAX_CHAT_MESSAGES_PER_WINDOW = 30;
const CHAT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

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

/** Returns true if this IP is still under its rolling chat-message limit. */
export function checkChatRate(ip: string): boolean {
  const now = Date.now();
  const timestamps = (chatMessagesByIp.get(ip) ?? []).filter((t) => now - t < CHAT_WINDOW_MS);
  if (timestamps.length >= MAX_CHAT_MESSAGES_PER_WINDOW) {
    chatMessagesByIp.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  chatMessagesByIp.set(ip, timestamps);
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
