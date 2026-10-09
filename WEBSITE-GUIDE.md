# ✦ The Complete Guide to *Written in the Stars*

Everything on the site, word for word, in the order she'll experience it — plus what every
moving part does and exactly where to change it.

**Read this before you send her the link.** Two things still need your input; they're flagged with ⚠️.

---

## Table of contents

1. [The 30-second version](#1-the-30-second-version)
2. [Before she sees it — your checklist](#2-before-she-sees-it--your-checklist)
3. [Scene 1 — The envelope](#3-scene-1--the-envelope)
4. [Scene 2 — The letter](#4-scene-2--the-letter)
5. [Scene 3 — The constellation](#5-scene-3--the-constellation)
6. [Scene 4 — The question](#6-scene-4--the-question)
7. [Scene 5 — The celebration](#7-scene-5--the-celebration)
8. [Scene 6 — Picking the day](#8-scene-6--picking-the-day)
9. [Scene 7 — The ticket](#9-scene-7--the-ticket)
10. [Things that run the whole time](#10-things-that-run-the-whole-time)
11. [Every word on the site, in one list](#11-every-word-on-the-site-in-one-list)
12. [The files, and what each one does](#12-the-files-and-what-each-one-does)
13. [How to change anything](#13-how-to-change-anything)

---

## 1. The 30-second version

She taps a link. A night sky fades in — real stars, drifting, one shooting star every few
seconds. A sealed envelope floats in the middle with her name on it.

She opens it. A letter types itself out, one character at a time. It ends by telling her six
stars are hiding something.

The sky becomes a puzzle. Six stars glow brighter than the rest. Each one she taps reveals a
reason you like her. When she finds the sixth, all six **glide across the sky and rearrange
themselves into a heart**, and a line draws itself between them like a real star chart. It's
labelled *"The Tehniya Constellation — discovered tonight."*

Then the question. **Yes** glows. **No** runs — getting faster with every attempt, uncatchable
for 25 tries — then gives up, and from there she can genuinely press it if she wants to.

If she says yes: confetti, hearts, a chime, then a picker to choose the day and time, then a
ticket that stamps itself **CONFIRMED** with her constellation printed faintly behind it.

If she says no: a short, warm message and nothing else. No guilt, no second ask.

The whole thing is about 3–4 minutes. It works offline-ish, loads instantly, and is built for
a phone held in one hand.

---

## 2. Before she sees it — your checklist

| | What | Where |
|---|---|---|
| ☐ | **Read the letter and the six lines out loud.** If any of it sounds like something you wouldn't actually say, change it — that's the whole test. | [`js/config.js`](js/config.js) `LETTER`, `REASONS` |
| ☐ | The venue reads **"Yet to be decided"** on purpose. Fill it in when you've picked the place. | [`js/config.js`](js/config.js) `CAFE_NAME` |
| ☐ | Open it on your actual phone once, start to finish, with the volume up. | — |
| ☐ | Try pressing **No** yourself once, so you know what she'd see. | — |
| ☐ | Clear your test runs so they aren't in the data. | Admin → *Clear my tests* |

---

## 3. Scene 1 — The envelope

### What she sees

A dark blue envelope, roughly the width of her palm, floating gently up and down. A round gold
wax seal in the centre with a **✦** on it, pulsing softly like it's breathing.

### The exact words

> # For Tehniya
> tap to open ✨
>
> *psst — it has tiny sounds. volume up 🎧*

"For Tehniya" is large, italic serif, in a gradient that runs from warm gold through white into
violet. The bottom line is small and grey — it's there so she doesn't miss the audio.

### What happens when she taps

1. A soft *whoosh* plays.
2. The flap rotates backwards through 180°, like a real envelope opening.
3. The wax seal fades and shrinks away at the same time.
4. The letter inside slides upward out of the pocket.
5. About 40 gold and white sparks burst outward from the centre.
6. After 1.3 seconds the whole scene cross-fades to the letter.

The envelope can only be opened once — tapping it repeatedly does nothing.

---

## 4. Scene 2 — The letter

### What she sees

A frosted glass card, blurred night sky showing through it. Her name at the top in gold italic.
Text appears **one character at a time**, with a blinking gold cursor at the end of the current
line.

The typing isn't uniform. It pauses about **11× longer after a full stop** and 6× longer after
a comma — so it reads like someone actually writing and thinking, not a machine printing.

### The exact words

> *Tehniya,*
>
> I wasn't really sure how to say this without making it awkward, so I thought I'd do it a little differently.
>
> I know I don't know you as well as I'd like to yet, but I've genuinely enjoyed talking to you and I've found myself wanting to know you better.
>
> So instead of overthinking it or trying to find the perfect way to say it, I thought I'd just be honest.
>
> There's a few things I've noticed about you along the way.
>
> Find them?

Then a button appears:

> keep going ✨

### Details worth knowing

- **She can skip.** Tapping anywhere on the card finishes the typing instantly. Impatient
  people don't get stuck watching an animation, and the site records that she skipped.
- There's **no signature** — you chose that. She'll know.
- The "keep going" button only appears once all four paragraphs have finished.

---

## 5. Scene 3 — The constellation

This is the heart of the site.

### What she sees

The header reads:

> ## Six stars are holding a few things I've noticed.
> find them ✨  **0 / 6**

Six four-pointed stars are scattered across the sky at different positions, each pulsing on its
own rhythm (they're offset so they don't twinkle in unison — that's what makes it feel alive
rather than animated).

### What happens when she taps one

1. A soft *pop*, pitched slightly higher for each star she finds — so the six taps form a
   little rising melody.
2. The star turns pure white, stops pulsing, and grows slightly.
3. A small burst of sparkles.
4. The counter ticks: **1 / 6**, **2 / 6**…
5. A card slides up from the bottom with one of your reasons, prefixed with a gold **✦**. It
   stays for 4.2 seconds.

Tapping an already-found star shows its reason again. She can re-read as many times as she likes.

### The six things

1. *Your smile. It's honestly hard not to notice.*
2. *You have this really cute energy about you.*
3. *I feel like there's a lot more to you than I've figured out yet.*
4. *I actually like our random conversations.*
5. *I don't know you as well as I'd like to yet.*
6. *But somehow, I've still found myself wanting to know you better.*

These are written to stay inside what you could honestly claim to know. Nothing here asserts a
personality trait you'd have to have known her for months to observe — 5 and 6 in particular
say the quiet part out loud, which is what makes the rest land as sincere rather than
flattering.

### When she finds the sixth

This is the moment the whole site is built around:

1. A 0.9-second pause. Nothing happens. (The pause is deliberate — it makes what follows land.)
2. All six stars **glide across the sky simultaneously**, each starting 90ms after the last,
   over 1.1 seconds, into new positions.
3. Those positions form a **heart**.
4. A gold line draws itself between them, point to point, over 1.9 seconds — like a
   constellation being charted.
5. A four-note rising chime plays.
6. Text fades in at the centre:

> **The Tehniya Constellation**
> DISCOVERED TONIGHT

7. A button appears:

> there's one more thing…

The heart shape is stored once and reused — the same constellation reappears faintly printed on
her ticket at the very end, which quietly ties the whole thing together.

---

## 6. Scene 4 — The question

### What she sees

Three lines arrive one at a time, spaced out deliberately — 0.2s, then 1.3s, then 2.6s. The
gaps are the point. It should feel like someone working up to it.

> *So, Tehniya…*
>
> There's something I've been wanting to ask you.
>
> # Will you go on a coffee date with me?

At 3.5 seconds, two buttons fade in:

- **Yes ✨** — gold-to-pink gradient, glowing, and it *pulses* continuously
- **No** — small, grey, flat

### The No button — the joke, then the real choice

**It runs for 25 attempts, getting faster every time, and cannot be pressed until then.**

Mis-taps don't count against her — every attempt, deliberate or accidental, just makes it
quicker. After the 25th it gives up, stops evading, and becomes a normal working button, so she
still gets a genuine answer at the end.

While it's running:

- It tests 40 random positions across the screen and takes the one furthest from her finger,
  rejecting anything within 64px of Yes or past a screen edge.
- **It speeds up on every attempt** — a 0.25s glide on the first try, down to a 0.08s snap by
  the twenty-fourth.
- On a computer, the circle it bolts from also **widens** as she chases: 100px at the start,
  170px by the end. It gets harder to corner, not just faster.
- On a phone it listens for the touch beginning and moves before the tap can land.
- A soft neutral click plays. Not mocking, not sad.
- Captions cycle through a dozen lines — *"it's faster than it looks."*, *"that button does
  cardio, apparently."*, *"genuinely impressive persistence 👏"* — and for the **last 8
  attempts it switches to a countdown**: *"it gives up in 5 more tries 😄"*. That's deliberate:
  without it, 25 failed taps reads as a broken button rather than a game with an ending.

On the 25th attempt:

> *okay okay — it's tired. it'll hold still now 😄 your call 💙*

**Then it stops running from her.** Its border brightens so it looks pressable again, it
returns to keyboard tab order, and a small grey line appears underneath:

> *(it still floats, but you can catch it now — both buttons work)*

From then on it **glides gently between random spots every 2–3 seconds**, taking about two
seconds per move. Slow enough to tap easily, but it never parks in a corner and never looks
lost or broken. It stays inside the screen, never lands on the Yes button, and never fades or
disappears — I watched it wander for five cycles and checked every position was in bounds and
fully visible. Tapping it mid-glide works.

### If she chooses No

The page replaces the question with:

> *That's completely okay — thank you for being honest with me. I'm still really glad I asked. 💙*

No guilt, no pleading, no second chance prompt, no sad sound. She answered, and that's the end
of it.

Change the number of hops with `DODGE_LIMIT` in [`js/config.js`](js/config.js) — set it to `0`
and the button never runs at all.

**One safeguard worth knowing:** if the viewport changes mid-hop — she rotates the phone, or
the address bar slides away — the button is pulled back inside the screen. Without that it
could be stranded below the fold, which is a bug I hit and fixed during testing.

---

## 7. Scene 5 — The celebration

### What she sees

Instantly on tapping Yes:

- A four-note rising chime.
- **Confetti from three directions at once** — a burst from the centre, plus cannons firing
  diagonally from the bottom-left and bottom-right corners. Around 170 pieces on a desktop, 110
  on a phone.
- Roughly a fifth of the confetti pieces are **hearts**, drawn as actual curves, not squares.
- Emoji drift upward across the screen: 💖 ✨ 💫 💛 🫶 ⭐

### The exact words

> # YESSS!!! 🎉
> okay okay okay. breathe. planning mode: activated.

The title springs in from 20% size with a slight rotation and overshoots before settling.

A second confetti burst fires 0.9 seconds later. After 3.2 seconds it moves on by itself — but
only if she's still on this scene, so it can't yank her out of somewhere else.

---

## 8. Scene 6 — Picking the day

### What she sees

A glass card:

> TABLE FOR TWO ✦
>
> ## pick our moment ☕
>
> THE DAY

Then **14 date tiles**, each showing weekday / date number / month. The first one says
**"today"** in gold instead of the weekday.

> THE TIME

Then five time pills: **11:00 AM · 1:00 PM · 4:00 PM · 6:00 PM · 8:00 PM**

Then a live preview box in gold italic that updates as she chooses:

- Nothing picked → *pick a day & a time ✨*
- Day only → *Saturday, Aug 15 · pick a time ✨*
- Time only → *pick a day ✨ · 4:00 PM*
- Both → *Saturday, Aug 15 · 4:00 PM*

And the button:

> Book it 💫

### Details worth knowing

- **The dates are calculated when she opens the page**, not baked in. If she opens the link
  three weeks from now, she gets the next 14 days from *then*. The link can never go stale or
  offer her a date that's already passed.
- Selected day tiles glow gold; selected time pills glow pink. Different colours so it's
  obvious at a glance that they're two separate choices.
- **"Book it" stays disabled until she's picked both.** She cannot submit a half-answer.

---

## 9. Scene 7 — The ticket

### What she sees

A ticket — with semicircular notches bitten out of both sides, a dashed perforation line, and a
barcode.

> ADMIT TWO                    ✦ ✦
>
> ## Yet to be decided
>
> WHO — **Tehniya + one (very excited)**
> WHEN — **Saturday, Aug 15 · 4:00 PM**  ← *whatever she picked*
> WHERE — **somewhere we'll pick together ✦**
>
> ---
> ▌▌▐ ▌▐▌ ▌▌▐ ▌▐▌ ▌▌▐ (barcode)
>
> NO · 001 — THE ONLY ONE EVER PRINTED

Faintly printed in the top-right: **her heart constellation from Scene 3**, the same six points,
connected. Most people won't consciously notice. The ones who do will remember it.

### The stamp

0.75 seconds after the ticket appears, a stamp slams down:

- It starts at **2.8× size**, drops to 92%, then settles at 100% — the overshoot is what sells
  the weight of it.
- Rotated 14° counter-clockwise, pink, double-ruled border:

> **CONFIRMED ✦**

- A low *thunk* plays.
- **The whole page shakes** for 0.35 seconds.
- Sparks scatter from the impact point.

### The words underneath

> *screenshot this & send it to me 📸*
>
> that's how the reservation becomes real.
>
> ↺ from the top

Since there's no backend on the live site, this is the actual RSVP — she screenshots it and
sends it to you. The line is doing real work, not just being cute.

The "where" row only appears if you fill in `CAFE_AREA`. Left blank, it hides itself.

---

## 9b. Scene 7b — she picks the place

Under the ticket, a card:

> ONE LAST THING
>
> ## anywhere you'd like to go?
>
> I haven't picked the place yet — if you've got somewhere in mind, tell me and we'll go there.
>
> `[ a café, or honestly anywhere…        ]` **Send ✦**

This is the point of leaving the venue open. Rather than deciding for her and hoping she likes
it, she gets a say — which is also a much better first-date move than picking somewhere and
presenting it as fixed.

**If she types something**, three things happen at once:

- The **ticket rewrites itself** — the venue becomes her suggestion, and the "where" line
  changes to *her pick ✦*. She watches her own answer land on the ticket.
- The input disappears and is replaced by *noted 💫 it's on the ticket now.*
- It's recorded, so it shows in your dashboard even if she forgets to send the screenshot.

**If she leaves it blank** and hits Send: *surprise me, then 😌 I'll find somewhere good.* The
ticket is left alone. That's a real answer too, and it's recorded as one.

She can only submit once — a second press does nothing.

Whatever she types is inserted as **text, never as markup**, on both the ticket and the
dashboard. I tested this with a script-injection payload: it renders as literal characters and
nothing executes.

---

## 10. Things that run the whole time

### The sky

A canvas behind everything, redrawn every frame:

- **70–240 stars** depending on screen size (fewer on a phone, so it stays smooth).
- Each has its own brightness, size, twinkle speed and phase.
- They drift horizontally by a few pixels, with **further stars drifting less** — a parallax
  effect that makes the sky feel deep rather than flat.
- **A shooting star every 4–9 seconds**, at a random position, with a fading tail drawn as a
  gradient.
- It **pauses entirely when the tab is hidden**, so it never drains her battery in the background.

### Sound

Every sound is **generated by code** — no audio files, nothing to download, no copyright issue.
It lives in [`js/audio.js`](js/audio.js).

The palette is **struck glass, tiny sparkles, soft paper, and low warm air**. The thing doing
most of the work is a generated reverb — a small glass room — which is what makes a sine wave
read as a struck chime rather than a beep. Nothing is loud; everything sits well under the
volume of the visuals.

| Scene | What you hear |
|---|---|
| Envelope | soft paper → a whoosh → one glass chime as the seal goes → a few sparkles |
| Letter | an almost-inaudible paper tick on roughly every fourth character, never on spaces |
| Skip | a single soft swish |
| Each star | a tiny sparkle, then a warm glass note |
| Constellation | the six notes rise in sequence, then one sustained chord left to ring out |
| The question | the ambience drops away, and two soft low pulses |
| No button | a neutral soft click — the same whether it hops or she presses it for real |
| Yes | a bright chime into a short rising flourish, then it settles fast |
| Day / time | two different gentle chimes, then a small confirmation when both are set |
| Ticket | card sliding, a low stamp, one final warm chime — then the night goes quiet |

**The star notes are a C major pentatonic scale, played in the order she finds them.** That's
deliberate: any subset of a pentatonic scale is consonant, so however she taps, it resolves into
something that sounds composed rather than random.

There's a **very quiet ambient bed** — two low tones a fifth apart, slightly detuned so they
drift, plus a whisper of filtered air that slowly opens and closes. It's texture, not music;
there's no melody and nothing loops audibly. It fades in over four seconds, ducks to a third
during the question, and fades out for good after the final chime.

Nothing plays until she touches the screen — that's both a browser requirement and the right
behaviour. 🔊 top-right mutes everything, and her choice is remembered.

### Sparkles

On a computer, a faint trail of tehniyalove follows her cursor. On any device, tapping anywhere
produces a small burst. Purely decorative, costs almost nothing.

### If she has motion sensitivity

If her phone has "Reduce Motion" enabled, the site automatically switches to a calm version:
stars stop twinkling, no confetti, no shaking, letter appears instantly, scenes cross-fade
plainly. **Every scene still works and she still reaches the ticket** — nothing is lost, it's
just still. You can preview this by adding `?calm=1` to the URL.

### Privacy of the link

`noindex, nofollow` is set both in the page and in the server headers, so search engines won't
list it. Only people you give the link to can find it.

### The link preview

When you paste the link into WhatsApp or iMessage, it shows a starry card:

> **For Tehniya ✨**
> Something's waiting for you under the stars. Open me.

That image is [`og.jpg`](og.jpg).

---

## 11. Every word on the site, in one list

Copy-pasteable, in order. Everything here lives in [`js/config.js`](js/config.js) except where noted.

```
For Tehniya                                          (index.html)
tap to open ✨                                       (index.html)
psst — it has tiny sounds. volume up 🎧              (index.html)

Tehniya,
I wasn't really sure how to say this without making it awkward, so I thought I'd do it a little differently.
I know I don't know you as well as I'd like to yet, but I've genuinely enjoyed talking to you and I've found myself wanting to know you better.
So instead of overthinking it or trying to find the perfect way to say it, I thought I'd just be honest.
There's a few things I've noticed about you along the way.
Find them?
keep going ✨                                        (index.html)

Six stars are holding a few things I've noticed.     (index.html)
find them ✨  0 / 6                                  (index.html)
  ✦ Your smile. It's honestly hard not to notice.
  ✦ You have this really cute energy about you.
  ✦ I feel like there's a lot more to you than I've figured out yet.
  ✦ I actually like our random conversations.
  ✦ I don't know you as well as I'd like to yet.
  ✦ But somehow, I've still found myself wanting to know you better.
The Tehniya Constellation                            (index.html)
discovered tonight                                   (index.html)
there's one more thing…                              (index.html)

So, Tehniya…                                         (index.html)
There's something I've been wanting to ask you.
Will you go on a coffee date with me?
Yes ✨                                               (index.html)
No                                                   (index.html)
  okay, that one's a bit shy 😅
  hang on, let me catch it…
  alright — it'll hold still now. your call 💙
(both buttons work, promise)
That's completely okay — thank you for being honest with me. I'm still really glad I asked. 💙

YESSS!!! 🎉
okay okay okay. breathe. planning mode: activated.

table for two ✦                                      (index.html)
pick our moment ☕                                   (index.html)
the day / the time                                   (index.html)
pick a day & a time ✨                               (index.html)
Book it 💫                                           (index.html)

admit two                                            (index.html)
who — Tehniya + one (very excited)                   (index.html)
when / where                                         (index.html)
NO · 001 — the only one ever printed                 (index.html)
confirmed ✦                                          (index.html)
screenshot this & send it to me 📸
that's how the reservation becomes real.
↺ from the top                                       (index.html)
```

---

## 12. The files, and what each one does

```
tehniya_project/
├── index.html          The page skeleton. All 7 scenes exist at once as
│                       hidden sections; only one is visible at a time.
│                       Also holds the link-preview tags and the 💌 favicon.
│
├── css/style.css       Every visual: the night-sky gradient, the envelope
│                       (built from 5 layered shapes, no images), the glass
│                       cards, the ticket with its notches and perforation,
│                       and every animation. ~640 lines.
│
├── js/config.js    ←   ⚠️ THE ONLY FILE YOU NEED TO EDIT.
│                       Her name, the letter, the six reasons, the cafe,
│                       the time slots, the No-button jokes.
│
├── js/main.js          The engine. Starfield, scene transitions, typewriter,
│                       constellation maths, No-button escape logic, confetti
│                       physics, the calendar.
│
├── js/audio.js         The sound design. Synthesised glass, sparkles, paper
│                       and air, all through a generated reverb.
│
├── js/track.js         Analytics. Sends journey milestones to your local
│                       server. If no server is running it fails silently and
│                       the site behaves identically.
│
├── og.jpg              The starry image shown when you paste the link.
├── vercel.json         Tells Vercel to send noindex headers.
│
├── stardust-7k2f/          The dashboard (index.html). Deliberately NOT at
│   └── index.html      /admin — see ANALYTICS.md. Same URL live and local.
│                       AND by the local server — one file, both backends.
│
├── START-ADMIN.bat     Double-click to run the LOCAL dashboard. Windows only.
│
└── server/             ← Runs on YOUR machine only. Never deployed.
    ├── server.js       Serves the site, records events into SQLite,
    │                   serves the dashboard. Zero dependencies.
    ├── admin.html      The Mission Control dashboard.
    └── analytics.db    The database. Created on first run. Not in git.
```

---

## 13. How to change anything

Open [`js/config.js`](js/config.js). Everything below is in that one file.

| I want to… | Change |
|---|---|
| Set the cafe | `CAFE_NAME`, and `CAFE_AREA` for the locality line |
| Rewrite the six star lines | `REASONS` — six strings. Keep them under ~90 characters so they fit the card |
| Rewrite the letter | `LETTER` — one string per paragraph. Add or remove paragraphs freely |
| Change the question | `QUESTION` |
| Change the time slots | `TIME_SLOTS` |
| Offer more/fewer days | `DAYS_AHEAD` (currently 14) |
| Change how long No runs for | `DODGE_LIMIT` (currently 25). `0` makes it pressable immediately |
| Rewrite the chase captions | `DODGE_LINES` — they cycle; the last 8 attempts show a countdown instead |
| Change the give-up line | `NO_SETTLE_LINE` |
| Change what she sees if she says no | `REAL_NO_MESSAGE` |
| Change the final message | `NUDGE_MAIN` and `NUDGE_SUB` |

**A note on the six lines:** more than six is a chore to tap through, and fewer makes a poor
heart. Six is what the constellation geometry is built around — change the count and you'll
need to edit the `HEART` coordinates in `js/main.js` too.

**A note on tone:** the copy is deliberately written to stay inside what you could honestly
claim to know about her. If you rewrite it, the test is simple — would you say this sentence to
her face, at this point in knowing her? If not, it'll read as performance rather than honesty,
and she'll feel the difference even if she can't name it.

### Previewing your changes

Save the file and refresh the browser. There's no build step — what you edit is what runs.

To see it exactly as she will:

```bash
node --no-warnings server/server.js
```

Then open <http://localhost:3000> on your computer, or `http://<your-computer's-IP>:3000` on
your phone if it's on the same wifi.
