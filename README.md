# Rate My University

A "Rate My Professor"-style app for universities and university **programs**, scoped to popular
Ontario schools: University of Waterloo, University of Toronto, McMaster, University of Guelph,
Toronto Metropolitan University (TMU), Queen's University, and Wilfrid Laurier University.

## Features

- **University & program ratings** — students rate on Overall, Academics, Campus Life, Career
  Support, and Value for Money. Reviews can be left at the university level or for a specific
  program (e.g. Waterloo's Computer Science, McMaster's Health Sciences).
- **AI Recommender chatbot** (`/recommend`) — a conversational quiz asks about your field of
  interest, preferred campus setting/size, and how much you value co-op, research, campus life,
  and affordability. A scoring engine (`src/lib/recommend.ts`) ranks all 7 schools against your
  answers using both seeded baseline data and live aggregated review ratings, and explains *why*
  each school matched.
- If `ANTHROPIC_API_KEY` is set, the recommender also asks Claude to write a natural-language
  summary of your top matches; otherwise it falls back to a deterministic templated summary, so
  the feature works fully offline.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma 7 + SQLite (via the `better-sqlite3` driver adapter)

## Getting started

```bash
npm install
npx prisma migrate dev   # creates dev.db and applies the schema
npx prisma db seed       # seeds the 7 universities, their programs, and sample reviews
npm run dev
```

Then open http://localhost:3000.

Copy `.env.example` to `.env` if you want to customize `DATABASE_URL` or add `ANTHROPIC_API_KEY`.

## Project structure

- `prisma/schema.prisma` — `University`, `Program`, and `Review` models.
- `prisma/seed.ts` — seed data for the 7 Ontario schools and their programs.
- `src/lib/recommend.ts` — the recommendation scoring engine used by `/api/recommend`.
- `src/lib/ratings.ts` — aggregates raw reviews into a per-category rating breakdown.
- `src/app/universities` — university and program listing/detail pages.
- `src/app/recommend` — the AI Recommender chat UI.
