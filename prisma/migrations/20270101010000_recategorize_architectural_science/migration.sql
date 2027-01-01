-- Matches Waterloo's Architecture program, so engineering students aren't pointed to it.
UPDATE "Program" SET "category" = 'ARTS_HUMANITIES'
WHERE "slug" = 'architectural-science'
  AND "universityId" IN (SELECT "id" FROM "University" WHERE "slug" = 'tmu');
