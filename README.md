# Rate My University

Helps high school students compare Ontario universities. Read and write student reviews, or tell Compass,
the AI guide, what you're looking for and get a ranked list of schools that fit.

**Try it:** https://main.d3loai7cua8o3i.amplifyapp.com

![Home page](docs/home.png)

## What you can do

- **Browse** 7 universities and 70 programs, and search by school, city, or program.
- **Read and write reviews**, with separate ratings for academics, campus life, career support, and value.
- **Find your match with Compass.** Chat in your own words or answer seven quick questions.
- **Sign in securely**, with a verified email and a code from an authenticator app.

| Compass results | School page in dark mode |
| --- | --- |
| ![Compass results](docs/compass.png) | ![School page](docs/school.png) |

The schools are Waterloo, Toronto, McMaster, Guelph, Toronto Metropolitan (TMU), Queen's, and Wilfrid
Laurier. The first 82 reviews are sample data written for this project, and tuition and enrolment figures
are approximate.

## How Compass works

1. **The AI listens.** Google Gemini turns what a student types into a set of preferences, like "nursing,
   big city, co-op matters a lot". The app checks that answer before using it.
2. **Plain code ranks the schools.** Each school gets points for program, city, size, co-op, research, social
   life, and tuition, weighted by what the student cares about. The AI never picks the winner, so every
   score can be explained and tested.
3. **The AI explains the result** in a few sentences, using only the facts it's given.

If the AI is down or over its limit, Compass switches to keyword matching, so it always works.

## Keeping it safe

- **Accounts** use AWS Cognito, so the app never stores passwords. Two-factor sign-in is required, and old
  passwords can't be reused.
- **Sessions** are kept in cookies that scripts on the page can't read, and the server checks them on every
  request that needs an account.
- **Limits** on reviews and AI messages are counted in the database, so they can't be reset by switching
  servers.
- **Every change** goes through a pull request and has to pass more than 80 automated tests, a type check,
  and a full build.

## Built with

| Part | Tools |
| --- | --- |
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Data | Prisma 7 with SQLite locally and Turso in production |
| AI | Google Gemini, with Zod checking its answers |
| Accounts | AWS Cognito |
| Hosting | AWS Amplify, which updates the site whenever `main` changes |
| Testing | Vitest and GitHub Actions |

## Run it yourself

You need [Node.js 22](https://nodejs.org). No keys or accounts are required.

```bash
git clone https://github.com/msalih04/Rate-My-University.git
cd Rate-My-University
cp .env.example .env
npm ci
npx prisma migrate deploy   # creates the database
npx prisma db seed          # deletes existing data, then adds the schools and sample reviews
npm run dev
```

Then open http://localhost:3000. Without keys, Compass uses keyword matching and anyone can post a review
without an account. Run `npm test` for the automated tests.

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

- `prisma/schema.prisma`: the database tables
- `src/app`: pages, plus the API routes under `src/app/api`
- `src/lib/recommend.ts`: the scoring engine
- `src/lib/interpretPreferences.ts`: turns chat messages into preferences
- `src/lib/session.ts`: session verification and renewal
- `src/lib/rateLimit.ts`: limits on reviews and AI messages
- `src/lib/ratings.ts`: averages reviews into rating breakdowns
