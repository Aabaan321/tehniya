/* ============================================================
   ✦ WRITTEN IN THE STARS — personal config
   Everything you might ever want to change lives in this file.
   ============================================================ */

const CONFIG = {

  HER_NAME: "Tehniya",

  /* ✦✦✦ REQUIRED BEFORE SENDING IT TO HER ✦✦✦
     The cafe where you're taking her. */
  CAFE_NAME: "★ CAFE NAME HERE ★",
  CAFE_AREA: "",                     // optional — e.g. "Hiranandani, Powai"

  /* The mini calendar shows this many days starting from
     whenever she opens the link (never goes stale). */
  DAYS_AHEAD: 14,
  TIME_SLOTS: ["11:00 AM", "1:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"],

  /* The letter (scene 2). One string per paragraph. */
  LETTER: [
    "I've started this a hundred different ways — in my head, on walks, in messages I typed out and then deleted.",
    "Every version sounded better when the sky was involved. So this time, I borrowed some stars.",
    "Six of them are holding the things I never quite said out loud.",
    "Find them?"
  ],

  /* Six reasons — one hides inside each star (scene 3).
     Make these YOURS. Inside jokes beat poetry every time. */
  REASONS: [
    "Your laugh. It genuinely makes bad days shorter.",
    "The way you get excited about little things — it's contagious.",
    "You're kind when nobody's watching. I noticed.",
    "Talking to you is my favorite part of any day. It's not close.",
    "You make ordinary places feel like somewhere worth staying.",
    "Somehow every good song started sounding like you."
  ],

  /* Scene 4 — the question. */
  QUESTION_LINES: [
    "So…",
    "there's something I've been wanting to ask you for a while now."
  ],
  QUESTION: "Will you go out with me?",

  /* What the caption says each time the No button escapes. */
  DODGE_LINES: [
    "nice try 😏",
    "hm. that button seems… shy.",
    "the stars said no to your no.",
    "you're fast. it's faster.",
    "it's not even a real button, honestly.",
    "physics itself is against this.",
    "okay, now it's just showing off."
  ],
  GIVE_UP_LINE: "well… that settles that 😌",

  /* If you ever want to give her a genuine way to say no,
     flip this to true — after the button flees, a gentle
     opt-out link appears. */
  ALLOW_REAL_NO: false,
  REAL_NO_MESSAGE: "That's okay. Thank you for being honest with me. 💙",

  /* Scene 5 — celebration. */
  CELEBRATE_TITLE: "YESSS!!! 🎉",
  CELEBRATE_SUB: "okay okay okay. breathe. planning mode: activated.",

  /* Final ticket nudge (there's no backend — this IS the RSVP). */
  NUDGE_MAIN: "screenshot this & send it to me 📸",
  NUDGE_SUB: "that's how the reservation becomes real."
};
