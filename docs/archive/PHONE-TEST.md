# Trying the pilot on a phone

What only a person with a real phone can tell. Nobody has done this yet: the results so far come from
an emulated phone in Chromium. A lesson takes about 10 minutes. The three named below are enough.

## Open the app

Say in the session which phone you have, and the session starts the server for you.

| Phone | How | Works | Does not work |
|---|---|---|---|
| Android, USB cable | Turn on "USB debugging" in the developer options and connect the phone. The session runs `npm run build`, `npm run preview -- --port 4183` and `adb reverse tcp:4183 tcp:4183`. Open `http://localhost:4183` in Chrome | Everything, also installing and flight mode | |
| Any phone, same Wi-Fi | The session runs `npm run build` and `npm run preview -- --host --port 4183` and gives you the address. Everyone in the same Wi-Fi can open it while it runs | Lessons, saving, backup | Installing and offline use: browsers allow them only over HTTPS |
| iPhone, everything | Needs a public HTTPS address, so it needs your approval to deploy. Then follow [ios-install.md](../ios-install.md) | Everything | |

## Do this

Do the lessons as a learner would. Give a wrong answer on purpose now and then.

1. **Number line** (lesson 1, first step). Drag the ball with your finger from 3 to 9. Does it stay under
   your finger all the way?
2. **Arrow** (“An arrow is a list”, first step). Drag the tip. Then scroll the page with your finger beside the arrow.
   Do both work?
3. **Zoom** (“How steep is it right here?”, step 2; it was step 6 in the version of 2026-12-23). Move the slider. Is it clear that the curve becomes straight?
4. **Reading.** Is any sentence hard to understand, too long, or strange? Note its step number, such as
   "lesson 2, step 8".
5. **Buttons.** Did you ever tap the wrong thing, or tap twice because nothing seemed to happen?
6. **The arrow at the bottom right** shows that there is more to read. Did you notice it?
7. **Symbols.** Tap a button with a question mark, such as "fraction bar ?". Does the text help?
8. **Close the browser in the middle of a lesson** and open it again. You should continue after the last
   question you answered.
9. **Dark mode.** Switch the phone to dark. Is everything readable?
10. **Flight mode** (not over Wi-Fi). Open the app once, turn on flight mode, close the app and open it
    again. Finish a lesson.
11. **Backup.** Settings, "Save a backup file". Do you find the file again?

## Tell the session

For each problem: lesson and step number, what you did, what happened, and the phone and browser. A
screenshot helps. "I did not understand this" is as useful as a bug.

The most important question is not about bugs: **after “How steep is it right here?”, can you explain in your own words what
a slope is, and how an AI uses it?**
