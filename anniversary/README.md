# 💖 Anniversary Website (with cats 🐱)

A self-contained static site — just `index.html`, `style.css`, `script.js`. No build step.

## Personalize it
Open `script.js` and edit the `CONFIG` block at the top:
- `herName`, `yourName`, `startDate` (drives the live "together for" counter)
- `timeline` — your story, step by step
- `photos` — drop pictures into `photos/` and set `src: "photos/your-pic.jpg"`
- `reasons` — reasons you love her (pet the cat / flip the cards)
- `memes` / `extraMemes` — meme captions. Cat pictures come live from cataas.com;
  set `img: "photos/some-meme.jpg"` to use your own meme image instead
- `letter`, `question`
- `music` — optional mp3 path (otherwise a little music-box tune plays)

## View it
Double-click `index.html`, or run `npx serve anniversary` from the repo root.
The site is locked behind a countdown until `unlockAt` (midnight Nov 11, 2026, her local time).
Add `?preview` to the URL (e.g. `index.html?preview`) to skip the lock while you edit.

## Features
Envelope intro gate · live relationship counter · floating hearts · timeline · polaroid gallery
with lightbox · "pet the cat" reasons generator (it meows) · flip cards · meme cat wall ·
animated love letter · "Will you be my forever cat lady?" with a runaway No button · confetti ·
peeking cat while scrolling.
