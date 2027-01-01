import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { STUDENT_STATUSES } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { checkSubmissionRate, checkTargetCooldown, checkUserReviewLimits, getClientIp } from "@/lib/rateLimit";
import { getOrRefreshSessionUser, isCognitoConfigured } from "@/lib/session";

const RATING_KEYS = [
  "overallRating",
  "academicsRating",
  "campusLifeRating",
  "careerSupportRating",
  "valueRating",
] as const;

/** Drops spaces and characters that show up as nothing, which could otherwise post a blank review. */
const visible = (text: string) => text.replace(/[\s\p{Cf}\u2800\u3164]/gu, "");

const TOO_MANY = "You're submitting reviews too quickly. Please try again later.";
const ALREADY_REVIEWED = "You've already reviewed this recently. Thanks for your input!";

export async function POST(request: Request) {
  // Accounts are opt-in per deployment (see NEXT_PUBLIC_COGNITO_* in .env.example).
  // Once configured, writing a review requires a signed-in, MFA-verified account.
  let sessionUserId: string | undefined;
  if (isCognitoConfigured()) {
    const { user: sessionUser } = await getOrRefreshSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Please sign in to write a review." }, { status: 401 });
    }
    sessionUserId = sessionUser.id;
  }

  const ip = getClientIp(request);
  if (!sessionUserId && !checkSubmissionRate(ip)) {
    return NextResponse.json({ error: TOO_MANY }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { universityId, programId, studentStatus, authorName, comment } = body as Record<string, unknown>;

  if (typeof universityId !== "string" || !universityId) {
    return NextResponse.json({ error: "universityId is required." }, { status: 400 });
  }
  if (typeof comment !== "string" || comment.trim().length < 10 || visible(comment).length < 5) {
    return NextResponse.json({ error: "Review comment must be at least 10 characters." }, { status: 400 });
  }
  if (typeof studentStatus !== "string" || !(STUDENT_STATUSES as readonly string[]).includes(studentStatus)) {
    return NextResponse.json({ error: "Please choose a valid student status." }, { status: 400 });
  }

  const ratings: Record<string, number> = {};
  for (const key of RATING_KEYS) {
    const value = (body as Record<string, unknown>)[key];
    const n = Number(value);
    if (!Number.isFinite(n) || n < 1 || n > 5) {
      return NextResponse.json({ error: `${key} must be a number between 1 and 5.` }, { status: 400 });
    }
    ratings[key] = Math.round(n);
  }

  const university = await prisma.university.findUnique({ where: { id: universityId } });
  if (!university) {
    return NextResponse.json({ error: "University not found." }, { status: 404 });
  }

  let validProgramId: string | undefined;
  if (typeof programId === "string" && programId) {
    const program = await prisma.program.findFirst({ where: { id: programId, universityId } });
    if (!program) {
      return NextResponse.json({ error: "Program not found for this university." }, { status: 404 });
    }
    validProgramId = program.id;
  }

  if (sessionUserId) {
    const limit = await checkUserReviewLimits(sessionUserId, universityId, validProgramId ?? null);
    if (limit !== "ok") {
      return NextResponse.json({ error: limit === "too-many" ? TOO_MANY : ALREADY_REVIEWED }, { status: 429 });
    }
  } else if (!checkTargetCooldown(ip, `${universityId}:${validProgramId ?? "university"}`)) {
    return NextResponse.json({ error: ALREADY_REVIEWED }, { status: 429 });
  }

  const data = {
    universityId,
    programId: validProgramId,
    targetType: validProgramId ? "PROGRAM" : "UNIVERSITY",
    userId: sessionUserId,
    studentStatus,
    authorName: typeof authorName === "string" && visible(authorName) ? authorName.trim().slice(0, 60) : "Anonymous",
    comment: comment.trim().replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").slice(0, 2000),
    overallRating: ratings.overallRating,
    academicsRating: ratings.academicsRating,
    campusLifeRating: ratings.campusLifeRating,
    careerSupportRating: ratings.careerSupportRating,
    valueRating: ratings.valueRating,
    dedupeKey: sessionUserId
      ? [sessionUserId, universityId, validProgramId, new Date().toISOString().slice(0, 10)].join(":")
      : null,
  };

  try {
    const review = await prisma.review.create({ data, select: { id: true } });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: ALREADY_REVIEWED }, { status: 429 });
    }
    throw err;
  }
}
