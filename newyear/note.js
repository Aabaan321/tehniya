/* Every word on the New Year page is in this file.
   Change anything between the quotes, save, and push. */

const NOTE = {
  /* Her real name: this is what the gold pages spell. */
  name: "Tehniya",

  /* Shown above the calendar when she opens the page. */
  opening: "Miss Pretty, tear the page off.",

  /* The pages she tears off, in the order she sees them. Dates are month-day, in 2026.
     When a date is earlier than the one before it, the calendar rewinds.
     "icon" is the little gold drawing: heart, text, reply, voice, sketch, cake, gift, grill or clock.
     "golden: true" turns the whole page to gold. */
  pages: [
    { date: "10-16", icon: "cake",   text: "Your birthday. This is where my year really starts." },
    { date: "06-29", icon: "text",   text: "The first time I texted you." },
    { date: "07-03", icon: "reply",  text: "You replied. Four days. Yes, I counted." },
    { date: "08-17", icon: "voice",  text: "The first day we ever spoke." },
    { date: "09-15", icon: "sketch", text: "I sketched you. I hadn't even met you yet." },
    { date: "10-17", icon: "gift",   text: "I met you. I gave you your gift, and I completely lost it.", golden: true },
    { date: "10-20", icon: "grill",  text: "The barbecue. The first time you came to my house." },
    { date: "12-31", icon: "clock",  text: "I miss you every second. I wish I was there." }
  ],
  rewind: "Okay, maybe a little before that…",

  /* Shown under her name. {days} is counted from the earliest page to the last. */
  nameLine: "{days} pages. One for every day since I first texted you.",
  nameHint: "Run your finger through it.",
  nameButton: "Count down with me",

  /* Shown under the countdown, which runs by itself after that one tap. */
  countLine: "I wish I was over there. So let's go into the new year together.",
  midnight: "Happy\nNew Year,\nMiss Pretty",
  letterButton: "Read your letter",
  skyHint: "Tap the sky.",

  /* The letter, in his own words. One line in quotes = one paragraph. */
  greeting: "Miss Pretty,",
  letter: [
    "Happy New Year.",
    "If there’s one thing that made this year special, it’s you. You’ve made it so much more beautiful, and I’ve missed you more than you know.",
    "I still think about the 17th of October, when I finally met you, and the 20th of October, our incredible barbecue day. These are some of my most cherished memories, and I’ll treasure them forever.",
    "I wish I could be right next to you this New Year.",
    "I hope the coming year is as beautiful as you are and brings you all the happiness, love and beautiful memories you deserve.",
    "Tehniya, you mean more to me than words can express. You’re genuinely one of the most important people in my life.",
    "Happy New Year, Miss Pretty. ❤️"
  ],

  /* The live counter under the letter. It counts from the start of this day. */
  since: "2026-10-17",
  sinceLine: "seconds since the day I met you.",
  sinceMore: "I miss you every second of it.",

  /* The stars. They use the dates and words of "pages" above, in date order. */
  starsTitle: "Our year, in stars",
  starsLine: "Tap each one.",
  starsDone: "That's us so far, Miss Pretty. The rest is still to come.",

  /* The big words. */
  everything: "You mean everything to me.",
  moreThan: "More than everything.",
  rubHint: "Rub the gold",

  /* The 2027 calendar. The dates in "ours" are gold; every other day shows one of the promises. */
  yearTitle: "365 clean pages",
  yearLine: "The gold ones are already ours. Tap any day.",
  yearButton: "Pick a day for me",
  ours: {
    "06-29": "One year since my first text to you.",
    "07-03": "One year since you replied. Best four-day wait of my life.",
    "08-17": "One year since the first time we spoke.",
    "09-15": "One year since I first sketched you. I owe you a new one.",
    "10-16": "Your birthday, Miss Pretty.",
    "10-17": "One year since the golden day. The day I met you.",
    "10-20": "One year since the barbecue. Same place?"
  },
  promises: [
    "Miss you. (Safe guess.)",
    "Make you laugh at something stupid.",
    "Ask how your day was, and want the long answer.",
    "Remind you how special you are. You'll have forgotten.",
    "Miss Pretty's day. You choose, I'll show up.",
    "Good food. No sharing rules.",
    "Tell you something I've been meaning to say.",
    "Listen. Just that.",
    "Be on your side, whatever it's about.",
    "Think of you before I've had breakfast.",
    "A long call that was meant to be a short one.",
    "Nothing planned. Still thinking about you.",
    "Celebrate something small of yours like it's huge.",
    "Send you a song and wait for the verdict.",
    "Sketch you again."
  ],

  closing: "Wish I was there,\nMiss Pretty.",

  /* The box where she can write back. It lands on the private visits page. */
  replyTitle: "Your turn",
  replyLine: "Say anything you want. It comes straight to me, and only I can read it.",
  replyEmpty: "Write here…",
  replyStarts: ["Happy New Year to you too!", "This made me smile.", "Call me."],
  replyButton: "Send it to me",
  replySent: "It's on its way to me.",
  replyThanks: "Thank you, Miss Pretty.",
  replyAgain: "Write another one",
  replyFailed: "That didn't send. Your words are still here, so please try once more."
};
