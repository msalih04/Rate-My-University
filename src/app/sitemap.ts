import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const universities = await prisma.university.findMany({
    select: { slug: true, programs: { select: { slug: true } } },
  });

  const paths = [
    "/",
    "/universities",
    "/recommend",
    ...universities.flatMap((u) => [
      `/universities/${u.slug}`,
      ...u.programs.map((p) => `/universities/${u.slug}/${p.slug}`),
    ]),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
