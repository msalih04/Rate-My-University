/* =====================================================================
   ✏️  EDIT THIS PART — everything personal lives in CONFIG below.
   ===================================================================== */
const CONFIG = {
  herName: "Pookie",
  yourName: "Momo",
  // The day you got together (YYYY-MM-DDTHH:MM). Used for the live counter.
  startDate: "2025-11-11T00:00",

  // The site stays locked behind a countdown until this moment (her local time).
  // Tip for testing: add ?preview to the URL to skip the lock.
  unlockAt: "2026-11-11T00:00",

  // Optional: put an mp3 in anniversary/music/ and set e.g. "music/our-song.mp3".
  // If left empty, a little music-box tune plays instead.
  music: "",

  timeline: [
    { date: "The day we met", title: "Hi, cutie 👋", text: "I didn't know it yet, but my whole life was about to get better." },
    { date: "Our first date", title: "Butterflies 🦋", text: "I was so nervous. You were so cute. I still think about that night." },
    { date: "Becoming official", title: "You said yes 💍", text: "Best decision either of us has ever made. No take-backs." },
    { date: "Our first trip", title: "Adventure time ✈️", text: "Getting lost with you is better than being anywhere without you." },
    { date: "Today", title: "Happy Anniversary 🎉", text: "Here's to all our memories, and every single one still to come." },
  ],

  // Put your pictures in anniversary/photos/ and set src, e.g. "photos/first-date.jpg".
  // Photos without a src show a cute emoji placeholder.
  photos: [
    { src: "", emoji: "📸", caption: "our first photo" },
    { src: "", emoji: "🍕", caption: "date night" },
    { src: "", emoji: "🌅", caption: "golden hour" },
    { src: "", emoji: "🎢", caption: "that one adventure" },
    { src: "", emoji: "🐈", caption: "cat café day" },
    { src: "", emoji: "💋", caption: "just us" },
  ],

  reasons: [
    "Your laugh is my favourite sound in the whole world.",
    "You make even the most boring days feel like an adventure.",
    "You love cats almost as much as I love you (almost).",
    "The way you scrunch your nose when you smile.",
    "You believe in me, even when I don't.",
    "You're my best friend AND my favourite person.",
    "You always know how to make me feel better.",
    "You're ridiculously cute when you're sleepy.",
    "You're kind to everyone — people, cats, and especially me.",
    "Home isn't a place anymore. It's you.",
    "You put up with my terrible jokes. And you laugh at them.",
    "Because you're you, and that's my favourite thing.",
  ],

  // Meme cats. Photos come from cataas.com (Cat as a Service) unless you set `img`
  // to your own file (e.g. "photos/our-cat.jpg"). gif: true pulls a random cat GIF.
  memes: [
    { top: "me when you text", bottom: "good morning ☀️" },
    { top: "you: i'll only buy one thing", bottom: "the cart:", gif: true },
    { top: "me when you're away", bottom: "for literally 2 days" },
    { top: "you stealing the blanket", bottom: "at 3am" },
    { top: "my face when", bottom: "you laugh at my jokes" },
    { top: "us on the couch", bottom: "for 9 hours straight", gif: true },
    { top: "you: i'm not hungry", bottom: "also you: eats my fries" },
    { top: "me, a simple creature", bottom: "sees you. happy." },
  ],
  extraMemes: [
    { top: "how i look at you", bottom: "when you're not looking" },
    { top: "you after one sip of coffee", bottom: "ready to fight god", gif: true },
    { top: "me hearing you say", bottom: "'let's get a cat'" },
    { top: "you being cute", bottom: "me: illegal" },
    { top: "when you call me", bottom: "babe 🥺" },
    { top: "me loving you", bottom: "every day. forever." },
  ],
  stripMeme: { top: "happy anniversary", bottom: "to my favourite human" },
  yesMeme: { top: "she said yes", bottom: "happiest cat alive", gif: true },

  letter: `My love,

Happy anniversary! I can't believe how fast time flies when I'm with you — and also how it feels like I've known you forever.

Thank you for every laugh, every hug, every late-night talk, and every time you sent me a cat video because it "reminded you of me."

You make my world softer, brighter, and a lot more fun. I'm so proud of you, so grateful for you, and so, so in love with you.

Here's to us — and to many more years (and many more cats).

Forever yours,`,

  question: "Will you be my forever cat lady?",
};

/* =====================================================================
   The rest makes everything work — no need to edit below.
   ===================================================================== */
const $ = (s, el = document) => el.querySelector(s);
const FURS = ["#f4a261", "#f6bd60", "#b8b8d1", "#3d3d3d", "#e9c46a", "#d4a373", "#ffffff"];
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const start = new Date(CONFIG.startDate);

function catSvg(fur = rand(FURS)) {
  return `<svg class="cat-svg" style="--fur:${fur}"><use href="#cat"/></svg>`;
}

// ---------- fill in names / text ----------
const fills = {
  herName: CONFIG.herName,
  yourName: CONFIG.yourName,
  question: CONFIG.question,
  startDatePretty: start.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
};
document.querySelectorAll("[data-fill]").forEach((el) => { el.textContent = fills[el.dataset.fill]; });
document.title = `Happy Anniversary, ${CONFIG.herName} 💖`;

// ---------- floating hearts ----------
const heartsBg = $("#hearts-bg");
function spawnHeart() {
  const h = document.createElement("span");
  h.className = "float-heart";
  h.textContent = rand(["💗", "💕", "💖", "🐾", "💞", "🐱"]);
  h.style.left = Math.random() * 100 + "vw";
  h.style.fontSize = 14 + Math.random() * 22 + "px";
  h.style.animationDuration = 8 + Math.random() * 8 + "s";
  heartsBg.appendChild(h);
  setTimeout(() => h.remove(), 17000);
}
setInterval(spawnHeart, 900);

// ---------- confetti ----------
function confetti(n = 80) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.textContent = rand(["💖", "💕", "✨", "🐱", "😻", "🎉", "🐾", "🌸"]);
    c.style.left = Math.random() * 100 + "vw";
    c.style.fontSize = 16 + Math.random() * 20 + "px";
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

// ---------- gate + midnight lock ----------
const unlockAt = new Date(CONFIG.unlockAt);
const preview = new URLSearchParams(location.search).has("preview");
const isLocked = () => !preview && new Date() < unlockAt;
const openBtn = $("#open-btn");
const nags = ["be patient, Pookie 😼", "nuh uh. not yet 😾", "the cat is guarding this 🐈‍⬛", "no peeking!! 🙀", "almost... 😽", "you're so impatient (cute tho) 😹"];
let nagIdx = 0;
$("#unlock-pretty").textContent = unlockAt.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
function lockTick() {
  if (!isLocked()) {
    if (openBtn.classList.contains("locked")) {
      openBtn.classList.remove("locked");
      openBtn.textContent = "Open with love 💌";
      $("#lock-box").hidden = true;
      $(".gate-small").textContent = "it's time!! a special delivery for";
      confetti(60);
    }
    return;
  }
  openBtn.classList.add("locked");
  openBtn.textContent = "Locked until midnight 🔒";
  $("#lock-box").hidden = false;
  let s = Math.max(0, Math.ceil((unlockAt - new Date()) / 1000));
  $("#l-days").textContent = Math.floor(s / 86400); s %= 86400;
  $("#l-hours").textContent = String(Math.floor(s / 3600)).padStart(2, "0"); s %= 3600;
  $("#l-mins").textContent = String(Math.floor(s / 60)).padStart(2, "0");
  $("#l-secs").textContent = String(s % 60).padStart(2, "0");
}
lockTick();
const lockTimer = setInterval(() => { lockTick(); if (!isLocked()) clearInterval(lockTimer); }, 1000);

openBtn.addEventListener("click", () => {
  if (isLocked()) {
    $("#lock-nag").textContent = nags[++nagIdx % nags.length];
    openBtn.classList.remove("wiggle"); void openBtn.offsetWidth; openBtn.classList.add("wiggle");
    meow();
    return;
  }
  $("#gate").classList.add("gone");
  $("#site").hidden = false;
  confetti(60);
  toggleMusic(true);
});

// ---------- counter ----------
function tick() {
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  const anniv = new Date(start);
  anniv.setFullYear(start.getFullYear() + years);
  if (anniv > now) { years--; anniv.setFullYear(anniv.getFullYear() - 1); }
  let diff = Math.max(0, Math.floor((now - anniv) / 1000));
  if (now < start) { years = 0; diff = 0; }
  const days = Math.floor(diff / 86400); diff %= 86400;
  const hours = Math.floor(diff / 3600); diff %= 3600;
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  $("#c-years").textContent = years;
  $("#c-days").textContent = days;
  $("#c-hours").textContent = hours;
  $("#c-mins").textContent = mins;
  $("#c-secs").textContent = secs;
}
tick();
setInterval(tick, 1000);

// ---------- timeline ----------
const tl = $("#timeline");
CONFIG.timeline.forEach((item) => {
  const li = document.createElement("li");
  li.className = "reveal";
  li.innerHTML = `<div class="tl-card"><div class="tl-date"></div><h3></h3><p></p></div>`;
  $(".tl-date", li).textContent = item.date;
  $("h3", li).textContent = item.title;
  $("p", li).textContent = item.text;
  tl.appendChild(li);
});

// ---------- gallery + lightbox ----------
const grid = $("#gallery-grid");
CONFIG.photos.forEach((p) => {
  const b = document.createElement("button");
  b.className = "polaroid reveal";
  b.innerHTML = `<div class="ph"></div><div class="cap"></div>`;
  if (p.src) {
    const img = document.createElement("img");
    img.src = p.src; img.alt = p.caption; img.loading = "lazy";
    $(".ph", b).appendChild(img);
  } else {
    $(".ph", b).textContent = p.emoji || "💖";
  }
  $(".cap", b).textContent = p.caption;
  b.addEventListener("click", () => openLightbox(p));
  grid.appendChild(b);
});
function openLightbox(p) {
  const c = $("#lb-content");
  c.innerHTML = "";
  if (p.src) { const img = document.createElement("img"); img.src = p.src; img.alt = p.caption; c.appendChild(img); }
  else { c.innerHTML = `<div class="ph"></div>`; $(".ph", c).textContent = p.emoji || "💖"; }
  $("#lb-caption").textContent = p.caption;
  $("#lightbox").hidden = false;
}
$("#lightbox").addEventListener("click", (e) => {
  if (e.target.id === "lightbox" || e.target.classList.contains("lb-close")) $("#lightbox").hidden = true;
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#lightbox").hidden = true; });

// ---------- reasons ----------
let reasonOrder = [...CONFIG.reasons.keys()].sort(() => Math.random() - 0.5);
let reasonIdx = 0;
const catBtn = $("#reason-cat");
catBtn.addEventListener("click", () => {
  const r = CONFIG.reasons[reasonOrder[reasonIdx % reasonOrder.length]];
  reasonIdx++;
  $("#speech").textContent = (reasonIdx % 3 === 0 ? "Purrr... " : "Meow! ") + r;
  catBtn.classList.remove("wiggle"); void catBtn.offsetWidth; catBtn.classList.add("wiggle");
  $("#reason-count").textContent = `reason #${reasonIdx} of infinity`;
  meow();
});
const flipGrid = $("#flip-grid");
CONFIG.reasons.slice(0, 8).forEach((r, i) => {
  const f = document.createElement("button");
  f.className = "flip reveal";
  f.innerHTML = `<div class="flip-inner"><div class="flip-face flip-front"><div>${rand(["😻", "💌", "🐱", "💖", "😽"])}<small>reason #${i + 1}</small></div></div><div class="flip-face flip-back"></div></div>`;
  $(".flip-back", f).textContent = r;
  f.addEventListener("click", () => f.classList.toggle("flipped"));
  flipGrid.appendChild(f);
});

// ---------- meme cats ----------
let memeSeed = Math.floor(Math.random() * 1e6);
function renderMeme(el, m) {
  el.innerHTML = "";
  const img = document.createElement("img");
  img.alt = `cat meme: ${m.top} ${m.bottom}`;
  img.loading = "lazy";
  img.src = m.img || `https://cataas.com/cat${m.gif ? "/gif" : ""}?width=500&height=500&t=${memeSeed++}`;
  img.onerror = () => {
    const fb = document.createElement("div");
    fb.className = "meme-fallback";
    fb.innerHTML = catSvg();
    img.replaceWith(fb);
  };
  el.appendChild(img);
  for (const pos of ["top", "bottom"]) {
    if (!m[pos]) continue;
    const t = document.createElement("p");
    t.className = `meme-text ${pos}`;
    t.textContent = m[pos];
    el.appendChild(t);
  }
}
document.querySelectorAll("[data-meme]").forEach((el) => {
  renderMeme(el, el.dataset.meme === "yes" ? CONFIG.yesMeme : CONFIG.stripMeme);
});
const wall = $("#meme-wall");
function addMemes(list) {
  list.forEach((m) => {
    const d = document.createElement("div");
    d.className = "meme reveal";
    renderMeme(d, m);
    wall.appendChild(d);
    observer.observe(d);
  });
}
let extraUsed = 0;
$("#more-cats").addEventListener("click", () => {
  const batch = CONFIG.extraMemes.slice(extraUsed, extraUsed + 3);
  extraUsed += 3;
  if (batch.length) addMemes(batch);
  else addMemes([rand(CONFIG.memes), rand(CONFIG.extraMemes), rand(CONFIG.memes)]);
});

// ---------- letter ----------
const env = $("#envelope");
let letterOpened = false;
function openLetter() {
  if (letterOpened) return;
  letterOpened = true;
  env.classList.add("open");
  const out = $("#letter-text");
  const text = CONFIG.letter;
  let i = 0;
  setTimeout(function type() {
    out.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(type, 22);
    else {
      const sig = document.createElement("div");
      sig.className = "sig";
      sig.textContent = CONFIG.yourName + " 💖";
      out.appendChild(sig);
    }
  }, 1100);
}
env.addEventListener("click", openLetter);
env.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openLetter(); });

// ---------- the question ----------
const noBtn = $("#no-btn");
const noTexts = ["No", "Are you sure?", "Really?? 🥺", "The cat is crying", "Think again!", "Pleeease", "Wrong button 😾", "Nope, can't click me"];
let noCount = 0;
function runAway() {
  noCount++;
  noBtn.textContent = noTexts[Math.min(noCount, noTexts.length - 1)];
  noBtn.classList.add("runaway");
  const pad = 20;
  const x = pad + Math.random() * (window.innerWidth - noBtn.offsetWidth - pad * 2);
  const y = pad + Math.random() * (window.innerHeight - noBtn.offsetHeight - pad * 2);
  noBtn.style.left = x + "px";
  noBtn.style.top = y + "px";
  const yes = $("#yes-btn");
  yes.style.transform = `scale(${Math.min(1 + noCount * 0.15, 2.2)})`;
}
noBtn.addEventListener("mouseenter", runAway);
noBtn.addEventListener("touchstart", (e) => { e.preventDefault(); runAway(); }, { passive: false });
noBtn.addEventListener("click", runAway);
$("#yes-btn").addEventListener("click", () => {
  $("#q-buttons").hidden = true;
  noBtn.remove();
  $("#yes-msg").hidden = false;
  confetti(150);
  meow(); setTimeout(meow, 300);
});

// ---------- peeking cat (pops up while you scroll) ----------
const peek = $("#peek-cat");
let peekTimer;
window.addEventListener("scroll", () => {
  if ($("#site").hidden) return;
  if (Math.random() < 0.03 && !peek.classList.contains("show")) {
    peek.style.left = 5 + Math.random() * 75 + "vw";
    $(".cat-svg", peek).style.setProperty("--fur", rand(FURS));
    peek.classList.add("show");
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => peek.classList.remove("show"), 1800);
  }
}, { passive: true });

// ---------- reveal on scroll ----------
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
addMemes(CONFIG.memes);

// ---------- sound: meow + music ----------
let audioCtx;
function ctx() { return (audioCtx ||= new (window.AudioContext || window.webkitAudioContext)()); }
function meow() {
  try {
    const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = "sawtooth";
    o.frequency.setValueAtTime(500, t);
    o.frequency.linearRampToValueAtTime(900, t + 0.12);
    o.frequency.linearRampToValueAtTime(420, t + 0.45);
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1500;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(f).connect(g).connect(a.destination);
    o.start(t); o.stop(t + 0.55);
  } catch { /* no audio, no problem */ }
}

let musicOn = false, musicTimer, audioEl;
// a gentle original music-box loop (note, beats)
const TUNE = [
  ["E5", 1], ["G5", 1], ["C6", 2], ["B5", 1], ["G5", 1], ["A5", 2],
  ["F5", 1], ["A5", 1], ["D6", 2], ["C6", 1], ["B5", 1], ["G5", 2],
  ["E5", 1], ["G5", 1], ["C6", 1], ["E6", 1], ["D6", 2], ["C6", 1], ["A5", 1],
  ["B5", 1], ["G5", 1], ["E5", 1], ["D5", 1], ["C5", 4],
];
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (n) => 440 * Math.pow(2, (NOTE[n[0]] + (parseInt(n.slice(1), 10) - 4) * 12 - 9) / 12);
function playTune() {
  const a = ctx(), beat = 0.32;
  let t = a.currentTime + 0.05;
  TUNE.forEach(([n, b]) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = "triangle"; o.frequency.value = freq(n);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + b * beat + 0.6);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + b * beat + 0.7);
    t += b * beat;
  });
  const total = TUNE.reduce((s, [, b]) => s + b, 0) * beat;
  musicTimer = setTimeout(() => { if (musicOn) playTune(); }, (total + 0.8) * 1000);
}
function toggleMusic(force) {
  musicOn = typeof force === "boolean" ? force : !musicOn;
  $("#music-btn").classList.toggle("playing", musicOn);
  if (CONFIG.music) {
    audioEl ||= Object.assign(new Audio(CONFIG.music), { loop: true });
    musicOn ? audioEl.play().catch(() => {}) : audioEl.pause();
  } else {
    clearTimeout(musicTimer);
    if (musicOn) playTune();
  }
}
$("#music-btn").addEventListener("click", () => toggleMusic());
