# ✦ Mission Control — the analytics panel

A local dashboard that shows you what happened when someone went through the page.

---

## It works on the live link now

`https://tehniya.vercel.app/stardust-7k2f` — password `tehniyalove`.

**Nothing to configure on Vercel.** No environment variables, no settings. Push and it works.

| Where she opens it | Recorded? | Dashboard |
|---|---|---|
| Your Vercel link | ✅ Yes | `tehniya.vercel.app/stardust-7k2f` |
| `localhost:3000` on your PC | ✅ Yes | `localhost:3000/stardust-7k2f` |

There are two backends and the page picks automatically. On **localhost** it uses the local
SQLite server. **Anywhere else** it talks to Supabase. Same dashboard, same password, same
everything — a small label under the title tells you which one you're looking at.

### How the live one is secured

The Supabase key sitting in `js/config.js` is a **publishable** key — it's designed to be
public, the same way an API endpoint is.

The tables have Row Level Security on with **no policies at all**, which means that key cannot
read or write them directly. I verified this: a direct table request with the public key
returns `[]` even when rows exist.

Everything goes through database functions instead, and the read functions check your password
against a **bcrypt hash stored in the database** before returning anything. A wrong password
gets an HTTP 403. The password is never in the code.

**Changing the password** — run this in the Supabase SQL editor:

```sql
select wits_set_password('tehniyalove', 'your-new-password');
```

**One honest limitation:** the write function is open, so someone who found the key could in
principle post junk visits. They still couldn't *read* anything. For a date invitation that
trade-off is the right one; the alternative is a login wall she'd have to get past.

---

## Running it

**Double-click `START-ADMIN.bat`.** It starts the server and opens the dashboard for you.

Or from a terminal:

```bash
node --no-warnings server/server.js
```

| | |
|---|---|
| Site | <http://localhost:3000> |
| Dashboard | <http://localhost:3000/stardust-7k2f> |
| Password | `tehniyalove` |
| Database | `server/analytics.db` |

Needs Node 22.5+ (you have 24.13). **Zero dependencies** — it uses Node's built-in SQLite, so
there's no `npm install`.

### If the dashboard doesn't load

| Symptom | Cause | Fix |
|---|---|---|
| 404 on the Vercel link | The new files haven't deployed yet | Redeploy — `admin/index.html` must be in the build |
| "This site can't be reached" on localhost | The local server isn't running | Double-click `START-ADMIN.bat` and **leave the window open** |
| Nothing happens opening `index.html` directly | `file://` has no server behind it | Use `localhost:3000` or the Vercel link |
| "nope, try again" | Wrong password | It's `tehniyalove` |

The **local** server only runs while that black window is open. The **live** one is always on.

### Changing the password

```bash
ADMIN_PASSWORD=whatever node --no-warnings server/server.js
```

### Letting her phone reach it

Find your PC's local IP (`ipconfig` → IPv4 Address, something like `192.168.1.7`), then send
her `http://192.168.1.7:3000`. Only works while you're on the same wifi and the server is
running. Windows Firewall will likely prompt the first time — allow it on private networks.

---

## Telling your tests apart from her visit

**Your own testing never touches the real numbers.** A visit is filed as a test when:

- it was opened on **localhost**, or
- the URL ends in **`?test=1`**

Anything else counts as real. You can force the opposite with **`?real=1`** if you ever want to
test the "real visit" path.

The dashboard has two separate sections:

- **Real visits** — the headline numbers come only from these
- **Your test runs** — your three most recent, kept completely out of the stats

Every visit card shows a device block so you can tell at a glance who it was:

> **Device** Windows · **Browser** Chrome · **Window** 944×533 · **Screen** 1920×1080
> **Touch** no · **Language** en-US · **Timezone** Asia/Calcutta · **Opened via** localhost

If she opens it on her phone, that row will read something like *Android · Chrome · 412×915 ·
Touch 5 points* — unmistakably not you.

**Got it wrong?** Every card has a button: **"this was me →"** moves a visit into your tests,
**"this was her →"** promotes a test to a real visit. The headline recounts instantly.

**"Clear my tests"** wipes only your test runs and keeps real visits. **"Clear everything"**
wipes the lot.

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
| **No button** | How many times she made it hop before it settled (max 3) |
| **Paused before Yes** | Time between the buttons appearing and her tapping Yes |
| **The date** | What she picked |

### Her choices

A dedicated block, right under the headline, with the four things you actually want to know:

| | |
|---|---|
| **The day** | what she settled on |
| **The time** | what she settled on |
| **The place** | her suggestion, or *"she left it up to you"* |
| **Confirmed** | whether the ticket got stamped |

If she **changed her mind**, it says so and shows the sequence — *"changed her mind — tried
Thursday, Aug 13 → Monday, Aug 17"*. Only the final pick counts, but the path is worth seeing.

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
`booked` · `place_suggest` (what she typed) · `replay` · `blur` / `focus` · `end`

Plus, once per visit: operating system, browser, window size, screen size, touch points,
language, timezone, and which address it was opened through.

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

Tests are already excluded from the numbers, so this is optional tidying:

**Dashboard → Clear my tests**, or:

```bash
curl -X POST http://localhost:3000/api/reset -H "Content-Type: application/json" -d "{\"password\":\"tehniyalove\",\"scope\":\"tests\"}"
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
