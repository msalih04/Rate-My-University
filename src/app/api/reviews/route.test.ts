import { mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ userId: null as string | null, configured: true }));
vi.mock("@/lib/session", () => ({
  isCognitoConfigured: () => session.configured,
  getOrRefreshSessionUser: async () => ({ user: session.userId ? { id: session.userId } : null, refreshed: false }),
}));

// Runs against a real SQLite file built by the production migration script.
const dir = mkdtempSync(join(tmpdir(), "rmu-test-"));
const url = `file:${join(dir, "test.db")}`;
let POST: typeof import("./route").POST;
let prisma: typeof import("@/lib/prisma").prisma;

const universityFields = {
  city: "Waterloo",
  setting: "Mid-Size City",
  studentPopulation: 1,
  sizeCategory: "Large",
  avgTuitionCAD: 1,
  coopStrength: 5,
  researchIntensity: 5,
  campusVibeBaseline: 3,
  description: "",
  website: "",
};

beforeAll(async () => {
  execFileSync("npx", ["tsx", "scripts/migrate-libsql.ts"], { env: { ...process.env, DATABASE_URL: url } });
  vi.stubEnv("DATABASE_URL", url);
  ({ prisma } = await import("@/lib/prisma"));
  ({ POST } = await import("./route"));

  for (const id of ["u1", "u2", "u3", "u4", "u5", "u6"]) {
    await prisma.university.create({ data: { ...universityFields, id, slug: id, name: id, shortName: id } });
  }
  await prisma.program.create({
    data: { id: "p1", slug: "cs", universityId: "u1", name: "CS", category: "COMPUTER_SCIENCE", description: "" },
  });
  for (const id of ["alice", "bob"]) {
    await prisma.user.create({ data: { id, cognitoSub: id, email: "same@example.com" } });
  }
}, 30_000);

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true });
});

beforeEach(async () => {
  await prisma.review.deleteMany();
  session.userId = "alice";
  session.configured = true;
});

function post(overrides: Record<string, unknown> = {}) {
  const body = {
    universityId: "u1",
    studentStatus: "Alumni",
    comment: "A perfectly good review.",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    ...overrides,
  };
  return POST(new Request("http://test/api/reviews", { method: "POST", body: JSON.stringify(body) }));
}

describe("POST /api/reviews", () => {
  it("saves a review under the signed-in account", async () => {
    expect((await post()).status).toBe(201);
    expect(await prisma.review.findMany()).toMatchObject([{ userId: "alice", targetType: "UNIVERSITY" }]);
  });

  it("tidies what people type", async () => {
    await post({ authorName: "\u3164", comment: `  First line.${"\n".repeat(50)}Last line.  ` });
    expect(await prisma.review.findMany()).toMatchObject([
      { authorName: "Anonymous", comment: "First line.\n\nLast line." },
    ]);
  });

  it("requires signing in when accounts are configured", async () => {
    session.userId = null;
    expect((await post()).status).toBe(401);
    expect(await prisma.review.count()).toBe(0);
  });

  it("allows anonymous reviews when accounts aren't configured", async () => {
    session.userId = null;
    session.configured = false;
    expect((await post()).status).toBe(201);
  });

  it.each([
    ["a rating above 5", { overallRating: 6 }],
    ["a missing rating", { valueRating: undefined }],
    ["a short comment", { comment: "too short" }],
    ["a comment of invisible characters", { comment: "\u200b\u2800\u3164".repeat(10) }],
    ["an unknown student status", { studentStatus: "x".repeat(10_000) }],
  ])("rejects %s", async (_, overrides) => {
    expect((await post(overrides)).status).toBe(400);
    expect(await prisma.review.count()).toBe(0);
  });

  it("rejects schools and programs that don't exist or don't belong together", async () => {
    expect((await post({ universityId: "nope" })).status).toBe(404);
    expect((await post({ universityId: "u2", programId: "p1" })).status).toBe(404);
  });

  it("allows one review per school or program a day, for each account", async () => {
    expect((await post()).status).toBe(201);
    expect((await post()).status).toBe(429);
    expect((await post({ programId: "p1" })).status).toBe(201);
    session.userId = "bob";
    expect((await post()).status).toBe(201);
  });

  it("allows five reviews an hour", async () => {
    for (const universityId of ["u1", "u2", "u3", "u4", "u5"]) expect((await post({ universityId })).status).toBe(201);
    expect((await post({ universityId: "u6" })).status).toBe(429);
  });

  it("saves only one of many identical simultaneous requests", async () => {
    const statuses = (await Promise.all(Array.from({ length: 15 }, () => post()))).map((r) => r.status);
    expect(statuses.filter((s) => s === 201)).toHaveLength(1);
    expect(await prisma.review.count()).toBe(1);
  });
});
