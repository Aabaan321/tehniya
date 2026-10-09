/* ============================================================
   ✦ WRITTEN IN THE STARS — personal config
   Everything you might ever want to change lives in this file.
   ============================================================ */

const CONFIG = {

  HER_NAME: "Tehniya",

  /* ---- analytics backend -------------------------------------
     Lets the LIVE site record visits, so the dashboard works on the real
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

  /* The No button runs. Every attempt makes it faster and harder to
     corner. After DODGE_LIMIT attempts it gives up, stops evading,
     and becomes a normal working button — she still gets a real
     choice at the end, it just takes some chasing to get there. */
  DODGE_LIMIT: 25,

  /* Captions cycle while she's chasing it. The last 8 attempts show a
     countdown instead, so it reads as a game with an ending rather
     than a broken button. */
  DODGE_LINES: [
    "okay, that one's a bit shy 😅",
    "hang on, let me catch it…",
    "it's faster than it looks.",
    "nope 😄",
    "oh, it's committed to this.",
    "you're getting closer. maybe.",
    "that button does cardio, apparently.",
    "still going? okay, respect.",
    "it's starting to enjoy this.",
    "almost had it that time.",
    "genuinely impressive persistence 👏",
    "it will get tired eventually. promise."
  ],

  /* Shown on the attempt where it finally gives up. */
  NO_SETTLE_LINE: "okay okay — it's tired. it'll hold still now 😄 your call 💙",

  /* Small grey line under the buttons once it's catchable. */
  NO_SETTLED_HINT: "(it still floats, but you can catch it now — both buttons work)",

  /* What she sees if she chooses No. Warm, no guilt, no pleading. */
  REAL_NO_MESSAGE:
    "That's completely okay — thank you for being honest with me. " +
    "I'm still really glad I asked. 💙",

  /* Scene 5 — celebration. */
  CELEBRATE_TITLE: "YESSS!!! 🎉",
  CELEBRATE_SUB: "okay okay okay. breathe. planning mode: activated.",

  /* Final ticket nudge (there's no backend — this IS the RSVP). */
  NUDGE_MAIN: "screenshot this & send it to me 📸",
  NUDGE_SUB: "that's how the reservation becomes real.",

  /* Scene 7b — she picks the place. This is why CAFE_NAME is left
     open: rather than deciding for her, she gets to say. */
  PLACE_EYEBROW: "one last thing",
  PLACE_TITLE: "anywhere you'd like to go?",
  PLACE_SUB: "I haven't picked the place yet — if you've got somewhere in mind, tell me and we'll go there.",
  PLACE_PLACEHOLDER: "a café, or honestly anywhere…",
  PLACE_THANKS: "noted 💫 it's on the ticket now.",
  PLACE_EMPTY: "surprise me, then 😌 I'll find somewhere good."
};
