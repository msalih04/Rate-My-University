import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const dir = mkdtempSync(join(tmpdir(), "rmu-test-"));
const url = `file:${join(dir, "test.db")}`;
let limits: typeof import("./rateLimit");
let prisma: typeof import("@/lib/prisma").prisma;

beforeAll(async () => {
  execFileSync("npx", ["tsx", "scripts/migrate-libsql.ts"], { env: { ...process.env, DATABASE_URL: url } });
  vi.stubEnv("DATABASE_URL", url);
  ({ prisma } = await import("@/lib/prisma"));
  limits = await import("./rateLimit");
}, 30_000);

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true });
});

beforeEach(async () => {
  vi.useRealTimers();
  await prisma.rateLimit.deleteMany();
});

const allowed = async (ips: string[]) => (await Promise.all(ips.map((ip) => limits.checkRate("chat", ip)))).filter(Boolean).length;

describe("getClientIp", () => {
  const ip = (forwardedFor?: string) =>
    limits.getClientIp(new Request("http://x", { headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {} }));

  it("ignores addresses the visitor made up", () => {
    expect(ip("198.51.100.1, 64.252.0.1")).toBe("198.51.100.1");
    expect(ip("1.1.1.1, 2.2.2.2, 198.51.100.1, 64.252.0.1")).toBe("198.51.100.1");
  });

  it("copes with a short or missing header", () => {
    expect(ip("198.51.100.1")).toBe("198.51.100.1");
    expect(ip()).toBe("unknown");
  });
});

describe("checkRate", () => {
  it("allows exactly the limit, even when requests arrive together", async () => {
    expect(await allowed(Array(40).fill("198.51.100.1"))).toBe(30);
    expect(await allowed(["198.51.100.2"])).toBe(1);
  });

  it("counts an IPv6 block as one visitor", async () => {
    const sameBlock = Array.from({ length: 35 }, (_, i) => `2001:db8:1:2::${(i + 1).toString(16)}`);
    expect(await allowed(sameBlock)).toBe(30);
    expect(await allowed(["2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:0DB8:0001:0002::9"])).toBe(0);
    expect(await allowed(["2001:db8:1:3::1"])).toBe(1);
  });

  it("starts again in the next window and clears out old counts", async () => {
    await allowed(Array(31).fill("198.51.100.1"));
    vi.useFakeTimers({ now: Date.now() + 10 * 60 * 1000, toFake: ["Date"] });
    expect(await allowed(["198.51.100.1"])).toBe(1);
    expect(await prisma.rateLimit.count()).toBe(1);
  });

  it("never stores the address itself", async () => {
    await allowed(["198.51.100.1"]);
    expect(JSON.stringify(await prisma.rateLimit.findMany())).not.toContain("198.51");
  });
});
