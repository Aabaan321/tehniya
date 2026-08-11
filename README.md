# ✦ Written in the Stars

A small interactive night-sky story. Pure static site — no build step, no dependencies.
Open `index.html` in a browser to preview it locally.

## The 7 scenes

1. **Arrival** — a sealed envelope under a live starfield
2. **Letter** — types itself out (tap anywhere to skip ahead)
3. **Constellation** — six hidden stars, each holding a reason; finding all six draws a heart
4. **Question** — Yes, and a No button that refuses to be caught (flees after 7 tries)
5. **Celebration** — confetti + hearts
6. **Reservation** — pick a day (next 14, computed live) and a time
7. **Ticket** — stamps itself CONFIRMED

## Editing the content

Everything personal lives in [`js/config.js`](js/config.js) — nothing else needs touching:

| Key | What it is |
|---|---|
| `HER_NAME` | Used everywhere on the page |
| `CAFE_NAME` / `CAFE_AREA` | **Must be filled in before sharing** — ships as a placeholder |
| `LETTER` | One string per paragraph |
| `REASONS` | Six reasons — one per hidden star |
| `QUESTION` | The big question |
| `TIME_SLOTS` / `DAYS_AHEAD` | Reservation options |
| `DODGE_LINES` | Captions shown each time the No button escapes |
| `ALLOW_REAL_NO` | `false` by default; `true` adds a genuine opt-out link after the button flees |

## Notes

- Mobile-first; tested at 375×812 and on desktop.
- Respects `prefers-reduced-motion`. Append `?calm=1` to the URL to force the calm path.
- Sounds are generated with the Web Audio API — no audio files.
- `noindex` via meta tag and `vercel.json`, so the link stays private to whoever has it.
- There's no backend: the final ticket asks her to screenshot and send it.
