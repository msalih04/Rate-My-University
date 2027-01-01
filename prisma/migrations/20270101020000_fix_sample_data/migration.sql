-- Corrects sample data that was wrong: Shopify was founded in Ottawa, and TMU's RTA program is Media Production, not Creative Industries.
UPDATE "University" SET "description" = replace("description", '(Shopify, several YC startups were founded here)', '(BlackBerry and several Y Combinator startups have roots here)')
WHERE "slug" = 'waterloo';

UPDATE "Program" SET "description" = replace("description", 'with the same 5-term co-op structure as the rest', 'with the same co-op structure as the rest')
WHERE "slug" = 'mechanical-engineering';

UPDATE "Program" SET "name" = 'Media Production (RTA)', "slug" = 'media-production'
WHERE "slug" = 'creative-industries';

UPDATE "Review" SET "studentStatus" = 'Alumni'
WHERE "userId" IS NULL AND "comment" LIKE 'Co-op completely changed my career trajectory. I graduated with 2 years%';
