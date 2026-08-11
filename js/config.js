/* ============================================================
   ✦ WRITTEN IN THE STARS — personal config
   Everything you might ever want to change lives in this file.
   ============================================================ */

const CONFIG = {

  HER_NAME: "Tehniya",

  /* ---- analytics backend -------------------------------------
     Lets the LIVE site record visits, so /admin works on the real
     link and not just on your PC. The key below is Supabase's
     PUBLISHABLE key — it is designed to sit in public code. The
     tables themselves are locked down; nothing can be read without
     the dashboard password. */
  SUPABASE_URL: "https://pethisakcxoadzwepobi.supabase.co",
  SUPABASE_KEY: "sb_publishable_cq-65XSR5znFpSE0qtR-hw_4TxXLzsp",

  /* The venue. Left deliberately open — when you've picked the place,
     replace CAFE_NAME with it and CAFE_AREA with the locality. */
  CAFE_NAME: "Yet to be decided",
  CAFE_AREA: "somewhere we'll pick together ✦",

  /* The mini calendar shows this many days starting from
     whenever she opens the link (never goes stale). */
  DAYS_AHEAD: 14,
  TIME_SLOTS: ["11:00 AM", "1:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"],

  /* The letter (scene 2). One string per paragraph. */
  LETTER: [
    "I wasn't really sure how to say this without making it awkward, so I thought I'd do it a little differently.",
    "I know I don't know you as well as I'd like to yet, but I've genuinely enjoyed talking to you and I've found myself wanting to know you better.",
    "So instead of overthinking it or trying to find the perfect way to say it, I thought I'd just be honest.",
    "There's a few things I've noticed about you along the way.",
    "Find them?"
  ],

  /* Six things — one hides inside each star (scene 3).
     Only put things here you could genuinely say to her face. */
  REASONS: [
    "Your smile. It's honestly hard not to notice.",
    "You have this really cute energy about you.",
    "I feel like there's a lot more to you than I've figured out yet.",
    "I actually like our random conversations.",
    "I don't know you as well as I'd like to yet.",
    "But somehow, I've still found myself wanting to know you better."
  ],

  /* Scene 4 — the question. */
  QUESTION_LINES: [
    "So…",
    "There's something I've been wanting to ask you."
  ],
  QUESTION: "Will you go on a coffee date with me?",

  /* The No button hops away a few times as a joke, then stops and
     works properly. She always gets a real choice — that matters
     more than the gag. DODGE_LIMIT is how many hops before it
     settles; the captions play in order, one per hop. */
  DODGE_LIMIT: 3,
  DODGE_LINES: [
    "okay, that one's a bit shy 😅",
    "hang on, let me catch it…",
    "alright — it'll hold still now. your call 💙"
  ],

  /* Shown once the button stops evading. It still drifts around the
     screen, but from here a tap on it lands. */
  NO_SETTLED_HINT: "(it'll keep floating, but you can catch it now — both buttons work)",

  /* What she sees if she chooses No. Warm, no guilt, no pleading. */
  REAL_NO_MESSAGE:
    "That's completely okay — thank you for being honest with me. " +
    "I'm still really glad I asked. 💙",

  /* Scene 5 — celebration. */
  CELEBRATE_TITLE: "YESSS!!! 🎉",
  CELEBRATE_SUB: "okay okay okay. breathe. planning mode: activated.",

  /* Final ticket nudge (there's no backend — this IS the RSVP). */
  NUDGE_MAIN: "screenshot this & send it to me 📸",
  NUDGE_SUB: "that's how the reservation becomes real."
};
