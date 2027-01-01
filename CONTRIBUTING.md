# Contributing to UofSearch

Thanks for helping! You need [Node.js 22](https://nodejs.org) and [Git](https://git-scm.com). You don't
need any keys, passwords, or accounts to run the site.

## Set up once

```bash
git clone https://github.com/msalih04/Rate-My-University.git
cd Rate-My-University
cp .env.example .env
npm ci
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open http://localhost:3000. Your copy uses sample data on your own computer, so you can't break the real
site. Accounts are off, and Compass looks for keywords instead of using AI.

## Make a change

1. Get the latest version and start a branch:
   ```bash
   git checkout main
   git pull
   git checkout -b your-name/short-description
   ```
2. Make your change. The page updates when you save.
3. Check it:
   ```bash
   npm run lint
   npm test
   ```
   Lint shows one warning about `AccountMenu.tsx`, which is expected.
4. Commit and push:
   ```bash
   git add .
   git commit -m "Say what you changed"
   git push -u origin your-name/short-description
   ```
5. Open the link Git prints to create a pull request. Say what changed, and add screenshots for design
   changes.

The pull request needs passing tests and an approval before it can merge. Merged changes go live a few
minutes later. Keep each one small, because small ones are quicker to review.

## Design rules

- **Colors:** use the names in `src/app/globals.css`, like `bg-brand` or `text-ink`, instead of typing in
  color codes. They switch for dark mode on their own.
- **Text on orange:** use `text-on-brand`, so it stays readable in both modes. `accent` is a brighter
  orange for the logo and stars only, because text in it is hard to read.
- **Check every change** in light mode, in dark mode, and at phone width.
- **Writing:** short, plain sentences, and no em dashes.

| To change | Look in |
| --- | --- |
| Colors and fonts | `src/app/globals.css` |
| Home page | `src/app/page.tsx` |
| Shared pieces, like cards, stars, and the top bar | `src/components` |
| Compass | `src/app/recommend/RecommendChat.tsx` |
| School pages | `src/app/universities` |

## Ask first

Talk to the owner before changing `prisma`, `scripts`, `.github`, `amplify.yml`, or `package.json`. They
affect the real database, the tests, or how the site goes live.

Never commit your `.env` file, or put a key or password in code, a pull request, or a screenshot.
