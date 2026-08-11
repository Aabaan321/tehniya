# ✦ Mission Control — the analytics panel

A local dashboard that shows you what happened when someone went through the page.

---

## ⚠️ Read this first — the limitation that matters

**SQLite only works on your own computer.** It's a file on disk. Vercel runs your site on
throw-away servers with a read-only filesystem — anything written there is deleted immediately,
and the next visitor may land on a different machine entirely. There is no way to make a
SQLite file on Vercel collect data.

So, concretely:

| Where she opens it | Does it get recorded? |
|---|---|
| `localhost:3000` on your PC | ✅ Yes |
| `http://<your-IP>:3000` from her phone, same wifi, your server running | ✅ Yes |
| Your Vercel link | ❌ **No** |

The site itself works perfectly on Vercel either way — `track.js` just fails silently and
nothing breaks. You simply won't see anything in the dashboard.

**If you want the live Vercel link to record her visit**, the database has to live somewhere
reachable from the internet. The change is small — `server.js` isolates all the database work
in one place. Tell me when you want it and I'll swap the storage layer over; the tracking code
and the dashboard don't change at all.

---

## Running it

```bash
node --no-warnings server/server.js
```

| | |
|---|---|
| Site | <http://localhost:3000> |
| Dashboard | <http://localhost:3000/admin> |
| Password | `stardust` |
| Database | `server/analytics.db` |

Needs Node 22.5+ (you have 24.13). **Zero dependencies** — it uses Node's built-in SQLite, so
there's no `npm install`.

### Changing the password

```bash
ADMIN_PASSWORD=whatever node --no-warnings server/server.js
```

### Letting her phone reach it

Find your PC's local IP (`ipconfig` → IPv4 Address, something like `192.168.1.7`), then send
her `http://192.168.1.7:3000`. Only works while you're on the same wifi and the server is
running. Windows Firewall will likely prompt the first time — allow it on private networks.

---

## What the dashboard shows

### The headline

The first thing you see is one of:

- **"She hasn't opened it yet."** — nothing has hit the server
- **"She is somewhere in the middle…"** — she started but didn't finish
- **"She said YES 🎉"** — self-explanatory

Under it: how many visits, when it was first opened, and how long ago she was last seen.

### The six numbers

| Stat | Means |
|---|---|
| **Time spent** | How long she was actually on the page |
| **Got as far as** | The furthest scene reached — tells you where she stopped if she stopped |
| **Stars found** | 0–6 |
| **No button** | How many times she chased it. `never touched` means she went straight for Yes |
| **Paused before Yes** | Time between the buttons appearing and her tapping Yes |
| **The date** | What she picked |

### Per visit

Each visit gets a card with:

- **Device, screen size, duration**, and whether she finished
- **A bar chart of time per scene** — which parts held her and which she rushed
- **The order she found the stars in** — `1st → reason #3` means reason 3 caught her eye first
- **A full timeline**, collapsed by default, of every event with a timestamp:

```
0s    opened the page
0s    reached The envelope
10s   opened the envelope
12s   left The envelope after 12s
12s   reached The letter
12s   skipped ahead in the letter at 0s
13s   reached The constellation
13s   found a star  reason #3 (1/6)
...
```

It auto-refreshes every 15 seconds, so you can leave it open.

---

## What is and isn't recorded

**Recorded** — milestones of the experience:

`open` · `envelope_open` · `letter_skip` · `scene_enter` / `scene_exit` (with duration) ·
`star_found` (which, and in what order) · `star_reread` · `constellation_complete` ·
`no_dodge` · `no_fled` · `yes` (with hesitation) · `real_no` · `date_pick` · `time_pick` ·
`booked` · `replay` · `blur` / `focus` · `end`

Plus, once per visit: browser, screen size, timezone, phone-or-computer.

**Not recorded** — deliberately:

- ❌ Mouse movement or cursor position
- ❌ Keystrokes
- ❌ Scroll position
- ❌ Session replay / screen recording
- ❌ Anything at all once the tab is closed
- ❌ Any identity beyond a random per-visit id — no name, email, IP, or location

You chose not to put a notice on the page, which is your call. For what it's worth, the reason
I'd still suggest one: everything above is stuff *you already know* — she opened your link, she
played your game, she answered your question. A line acknowledging it costs you nothing, and it
means there's no version of this where she feels watched instead of wooed.

---

## Housekeeping

### Clear your own test data

Your testing is in the database right now. Before you send her the link:

**Dashboard → Clear all data**, or:

```bash
curl -X POST http://localhost:3000/api/reset -H "Content-Type: application/json" -d "{\"password\":\"stardust\"}"
```

### The database is not in git

`analytics.db` is gitignored. It will not be committed and will not end up on your public repo.

### The server folder is not deployed

`server/` is excluded via `.vercelignore`, so the dashboard, the password, and the database
never reach the internet.

---

## Reading it honestly

One thought, and then I'll stop.

This dashboard can tell you she paused eleven seconds before saying yes. It cannot tell you
whether that was doubt, or delight, or someone calling her name from the next room. Numbers
about a person are extremely good at looking like answers when they're really just questions
with decimal points.

Use it for the thing it's actually good at: *did she see it, did it land, what did she pick.*
Then go talk to her.
