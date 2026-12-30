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
    { date: "10-15", icon: "cake",   text: "Your birthday. This is where my year really starts." },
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
  nameButton: "Count down with me",

  /* The countdown. She holds the gold button while it runs. */
  holdLine: "I wish I was over there. So hold on here, and we'll go into the new year together.",
  holdButton: "Hold",
  holdOn: "Got you. Don't let go.",
  holdLost: "Come back, we're not there yet.",
  midnight: "Happy\nNew Year,\nMiss Pretty",
  letterButton: "Read your letter",

  /* The letter. One line in quotes = one paragraph. */
  greeting: "Miss Pretty,",
  letter: [
    "Happy New Year.",
    "My year didn't start in January. It started in October, with your birthday.",
    "Before that it was only little things. A text in June, and four days of waiting for you to reply. The first time we spoke, in August. A sketch I made of you in September, a whole month before I met you. That should tell you something.",
    "And then the 17th. That one was golden. I finally met you, I gave you your birthday gift, and I completely lost it. I still remember it. Three days later you were at my house for the barbecue.",
    "This year was good because of you. It's really that simple.",
    "And I miss you. Every second of it. I wish I was there for New Year, right next to you, and not on the other side of a screen.",
    "I hope this new one is gentle with you. I hope it gives you the things you've quietly stopped asking for. And I hope I get to be around for all of it.",
    "Tehniya, you are very, very, very special to me. You're one of the most important people in my life, and I wanted you to start the year knowing it."
  ],
  signOff: "Yours, and missing you",

  /* The live counter under the letter. It counts from the start of this day. */
  since: "2026-10-17",
  sinceLine: "seconds since the day I met you.",
  sinceMore: "I miss you every second of it.",

  /* The big words. */
  everything: "You mean everything to me.",
  moreThan: "More than everything.",

  /* The 2027 calendar. The dates in "ours" are gold; every other day shows one of the promises. */
  yearTitle: "365 clean pages",
  yearLine: "The gold ones are already ours. Tap any day.",
  ours: {
    "06-29": "One year since my first text to you.",
    "07-03": "One year since you replied. Best four-day wait of my life.",
    "08-17": "One year since the first time we spoke.",
    "09-15": "One year since I first sketched you. I owe you a new one.",
    "10-15": "Your birthday, Miss Pretty.",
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

  closing: "Wish I was there,\nMiss Pretty."
};
