# Rate My University

A "Rate My Professor" style app for Ontario universities and their programs, with Compass, an AI
recommender that matches students to schools.

**Live site:** https://main.d3loai7cua8o3i.amplifyapp.com

Covers 7 schools and 70 programs: Waterloo, Toronto, McMaster, Guelph, Toronto Metropolitan (TMU),
Queen's, and Wilfrid Laurier. The starting reviews are sample data written for this project, and the
tuition and enrolment figures are approximate.

## Features

- **Ratings and reviews** for whole universities or specific programs, scored on Overall, Academics,
  Campus Life, Career Support, and Value for Money.
- **Compass** (`/recommend`): answer seven quick questions or describe what you want in your own
  words. Gemini turns the conversation into structured preferences, a weighted scoring function ranks
  every school out of 100, and Gemini writes a short summary of the results. The ranking itself is
  plain code, so every score can be explained.
- **Accounts** through AWS Cognito, with authenticator app (TOTP) support. Signing in is required to
  post a review when Cognito is configured.
- **Optional integrations.** Without a Gemini key, Compass falls back to keyword matching and a
  templated summary. Without Cognito, reviews are open and anonymous.

## Stack

| Layer | Tools |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Data | Prisma 7, SQLite locally, Turso (libSQL) in production |
| AI | Google Gemini (`gemini-3.5-flash-lite`), Zod for validating its output |
| Auth | AWS Cognito, JWTs verified on the server, sessions in httpOnly cookies |
| Hosting | AWS Amplify, which deploys on every push to `main` |
| Tests and CI | Vitest, run by GitHub Actions with migrations, type check, lint, and build |

## Getting started

```bash
cp .env.example .env
npm install
npx prisma migrate deploy   # creates dev.db
npx prisma db seed          # deletes existing data, then adds the schools, programs, and sample reviews
npm run dev
```

Then open http://localhost:3000. Copy `.env` first, because `npm install` needs `DATABASE_URL`.

Run `npm test` for the automated tests. They need no keys or accounts, and use their own temporary
database.

Want to help? See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `file:./dev.db` locally, `libsql://...` for Turso |
| `DATABASE_AUTH_TOKEN` | Turso only | Turso database token |
| `GEMINI_API_KEY` | No | Turns on the AI parts of Compass |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | No | Turns on accounts, together with the client ID |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | No | Turns on accounts, together with the pool ID |

See [`cognito/README.md`](./cognito/README.md) for setting up the user pool.

## Deployment

`amplify.yml` defines the Amplify build. Two parts of it are less obvious:

- Migrations run through `scripts/migrate-libsql.ts`, because `prisma migrate deploy` doesn't accept
  `libsql://` URLs.
- Environment variables are written to `.env.production` before the build, because Amplify doesn't
  pass them to the running server otherwise.

Setting `RUN_SEED=true` fills an empty hosted database during a build. It does nothing once the
database has data.

## Project structure

- `prisma/schema.prisma`: the `University`, `Program`, `User`, and `Review` models
- `src/app`: pages, plus the API routes under `src/app/api`
- `src/lib/recommend.ts`: the scoring engine
- `src/lib/interpretPreferences.ts`: turns chat messages into preferences
- `src/lib/session.ts`: session verification and renewal
- `src/lib/ratings.ts`: averages reviews into rating breakdowns
