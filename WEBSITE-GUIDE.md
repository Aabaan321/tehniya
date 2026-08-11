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

Then the question. **Yes** glows. **No** runs away — and on a phone it teleports the instant
she tries to tap it, shrinking a little each time, with a new joke underneath. After seven
tries it squeaks, gives up, and waddles off the bottom of the screen.

She taps Yes. Confetti, hearts, a chime. Then a picker to choose the day and time. Then a
ticket that stamps itself **CONFIRMED**, with her constellation printed faintly in the
background.

The whole thing is about 3–4 minutes. It works offline-ish, loads instantly, and is built for
a phone held in one hand.

---

## 2. Before she sees it — your checklist

| | What | Where |
|---|---|---|
| ⚠️ | **The cafe name is still a placeholder.** It reads `★ CAFE NAME HERE ★` and it prints on the ticket. | [`js/config.js`](js/config.js) line 11 |
| ⚠️ | **The six reasons are my generic drafts.** Replace them with real ones. This is the scene she'll remember — a specific memory beats anything I can write. | [`js/config.js`](js/config.js) line 31 |
| ☐ | Open it on your actual phone once, start to finish. | — |
| ☐ | Clear the analytics so your own testing isn't in the data. | Admin panel → *Clear all data* |
| ☐ | Check the letter sounds like you, not like a website. | [`js/config.js`](js/config.js) line 22 |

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
> I've started this a hundred different ways — in my head, on walks, in messages I typed out and then deleted.
>
> Every version sounded better when the sky was involved. So this time, I borrowed some stars.
>
> Six of them are holding the things I never quite said out loud.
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

> ## six stars are holding something.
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

### ⚠️ The six reasons — currently my placeholder text

1. *Your laugh. It genuinely makes bad days shorter.*
2. *The way you get excited about little things — it's contagious.*
3. *You're kind when nobody's watching. I noticed.*
4. *Talking to you is my favorite part of any day. It's not close.*
5. *You make ordinary places feel like somewhere worth staying.*
6. *Somehow every good song started sounding like you.*

**Replace these.** They're decent, but they're generic — they'd work for anyone. One real
memory ("the thing you said about the rain on the way back from—") will land harder than all
six of these combined.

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
> there's something I've been wanting to ask you for a while now.
>
> # Will you go out with me?

At 3.5 seconds, two buttons fade in:

- **Yes ✨** — gold-to-pink gradient, glowing, and it *pulses* continuously
- **No** — small, grey, flat

### The No button — how it actually works

This is the part people get wrong, so it's built carefully:

**On a computer**, it flees when the cursor gets within 95 pixels. She never has to click — it
runs from the approach.

**On a phone** — and she will almost certainly be on a phone — there is no cursor to detect. So
it listens for the touch *starting* and teleports before the tap can complete. It's wired to
three separate events (`pointerdown`, `touchstart`, `click`) so it cannot be caught on any
browser.

Every escape:

- It picks a new spot by testing 26 random positions and choosing the one **furthest from her
  finger**, while refusing any spot within 50px of the Yes button and any spot off-screen. It
  can never hide where she can't reach it, and never lands under Yes.
- It **shrinks to 88% of its size**, compounding — by the seventh escape it's about 41% of
  where it started.
- **Yes grows** by 6% each time, up to 145%.
- A rising *tick* sound plays, higher each time.
- A new caption appears underneath:

> 1. *nice try 😏*
> 2. *hm. that button seems… shy.*
> 3. *the stars said no to your no.*
> 4. *you're fast. it's faster.*
> 5. *it's not even a real button, honestly.*
> 6. *physics itself is against this.*
> 7. *okay, now it's just showing off.*

**On the seventh escape it gives up.** A squeak plays, and the button wobbles left and right
while falling off the bottom of the screen. The caption changes to:

> *well… that settles that 😌*

Yes is then left alone in the centre at 135% size.

It's also removed from keyboard tab order, so she can't reach it with a keyboard either. The
joke holds.

### The escape hatch (currently off)

There's a setting called `ALLOW_REAL_NO`, set to `false`. If you ever flip it to `true`, then
after the No button flees, a small dotted-underline link appears:

> *need a real no? that's okay — tap here 💙*

And if she taps it, everything is replaced with:

> *That's okay. Thank you for being honest with me. 💙*

It's off because you didn't ask for it. It's there because I think it's worth knowing you have
the option — a gag that can't be escaped is funny for about six seconds, and then it isn't.
Your call entirely.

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

> TABLE FOR TWO ✦ ★ CAFE NAME HERE ★    ← ⚠️ *this is the placeholder*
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
> ## ★ CAFE NAME HERE ★
>
> WHO — **Tehniya + one (very excited)**
> WHEN — **Saturday, Aug 15 · 4:00 PM**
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

Every sound is **generated by code** — there are no audio files. That means nothing to download,
nothing to buffer, and no copyright issue.

| Sound | Where |
|---|---|
| Whoosh | Opening the envelope |
| Pop (rising pitch) | Each star found |
| Four-note chime | Constellation completing, and saying Yes |
| Tick (rising) | Each No-button escape |
| Squeak | The No button giving up |
| Thunk + noise | The ticket stamp |

Sounds only ever start **after she taps something**, which is what browsers require — nothing
auto-plays. There's a 🔊 button top-right to mute, and her choice is remembered.

### Sparkles

On a computer, a faint trail of stardust follows her cursor. On any device, tapping anywhere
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
I've started this a hundred different ways — in my head, on walks, in messages I typed out and then deleted.
Every version sounded better when the sky was involved. So this time, I borrowed some stars.
Six of them are holding the things I never quite said out loud.
Find them?
keep going ✨                                        (index.html)

six stars are holding something.                     (index.html)
find them ✨  0 / 6                                  (index.html)
  ✦ Your laugh. It genuinely makes bad days shorter.
  ✦ The way you get excited about little things — it's contagious.
  ✦ You're kind when nobody's watching. I noticed.
  ✦ Talking to you is my favorite part of any day. It's not close.
  ✦ You make ordinary places feel like somewhere worth staying.
  ✦ Somehow every good song started sounding like you.
The Tehniya Constellation                            (index.html)
discovered tonight                                   (index.html)
there's one more thing…                              (index.html)

So, Tehniya…                                         (index.html)
there's something I've been wanting to ask you for a while now.
Will you go out with me?
Yes ✨                                               (index.html)
No                                                   (index.html)
  nice try 😏
  hm. that button seems… shy.
  the stars said no to your no.
  you're fast. it's faster.
  it's not even a real button, honestly.
  physics itself is against this.
  okay, now it's just showing off.
well… that settles that 😌
need a real no? that's okay — tap here 💙            (index.html, hidden by default)
That's okay. Thank you for being honest with me. 💙  (hidden by default)

YESSS!!! 🎉
okay okay okay. breathe. planning mode: activated.

table for two ✦ [CAFE]                               (index.html)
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
│                       physics, the calendar, the sound synthesiser.
│
├── js/track.js         Analytics. Sends journey milestones to your local
│                       server. If no server is running it fails silently and
│                       the site behaves identically.
│
├── og.jpg              The starry image shown when you paste the link.
├── vercel.json         Tells Vercel to send noindex headers.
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
| Fix the cafe name ⚠️ | `CAFE_NAME` — and `CAFE_AREA` if you want the location on the ticket |
| Rewrite the reasons ⚠️ | `REASONS` — six strings. Keep them under ~90 characters so they fit the card |
| Rewrite the letter | `LETTER` — one string per paragraph. Add or remove paragraphs freely |
| Change the question | `QUESTION` |
| Change the time slots | `TIME_SLOTS` |
| Offer more/fewer days | `DAYS_AHEAD` (currently 14) |
| Rewrite the No-button jokes | `DODGE_LINES` — the button gives up after 7 tries regardless of how many lines there are |
| Give her a real way to say no | `ALLOW_REAL_NO: true` |
| Change the final message | `NUDGE_MAIN` and `NUDGE_SUB` |

**A note on the reasons:** more than six starts to feel like a chore to tap through, and fewer
than six makes a poor heart shape. Six is the number the constellation geometry is built around.
If you change the count you'll need to edit the `HEART` coordinates in `js/main.js` too.

### Previewing your changes

Save the file and refresh the browser. There's no build step — what you edit is what runs.

To see it exactly as she will:

```bash
node --no-warnings server/server.js
```

Then open <http://localhost:3000> on your computer, or `http://<your-computer's-IP>:3000` on
your phone if it's on the same wifi.
