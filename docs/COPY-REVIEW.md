# Changed texts, old and new

Every text of the interface that changed in the text work of stage 5C, compared with commit `386d75d`. The rules are in [WRITING-STYLE.md](WRITING-STYLE.md).
The three rewritten lessons are in [LESSON-STYLE-REVIEW.md](LESSON-STYLE-REVIEW.md).

`…` stands for a number, a name or a sign. *new* means that there was no text before, *deleted* means that the text is gone.

## Interface

### All lessons

`src/pages/AllLessons.tsx`

| Old | New |
|---|---|
| … of … lessons finished. You can open any of them. | … of … lessons finished. You can open any lesson. |

### Backup

`src/pages/Backup.tsx`

| Old | New |
|---|---|
| *new* | Backup |
| *new* | Your progress is saved only on this device, and the browser can delete it, for example when storage is full. Download a backup to keep your progress safe or to move it to another device. |
| *new* | Download backup |
| *new* | Restore backup |
| *new* | Backup: |
| *new* | This device: |
| *new* | The backup will replace the progress on this device. |
| *new* | Replace progress |
| *new* | Cancel |
| *new* | Storage on this device is almost full. Download a backup now. |
| *new* | This browser will not delete your progress automatically. |

### Library: Summaries

`src/pages/Book.tsx`

| Old | New |
|---|---|
| Book | Summaries |
| What each lesson teaches, in short. Open one to look something up. | *deleted* |
| *new* | The main idea of every lesson, to look up or repeat. |
| *new* | Summaries: … |

### Course

`src/pages/Course.tsx`

| Old | New |
|---|---|
| The whole formula. … are lit. Every level is one part of it. | The attention formula. … are finished and lit. Every level is one part of the formula. |
| You do not need to understand this picture yet. It is the formula with which an AI like ChatGPT finds out which words matter to each other. Each level lights one part of it. Start with …. | Each level covers one part of the formula. Tap a part to open its level. |
| Each level lights one part. Touch a part to open its lessons. | *deleted* |
| , you are here | , current |
| All lessons as a list | The whole course as a list |
| The part of the formula that belongs to this level: …. … are lit. | The part of the formula that belongs to this level: …. … are finished and lit. |
| In the formula it lights …. … | In the formula: …. … |
| The glass of this unit. … are lit. | The part of the formula that belongs to this unit. … are finished and lit. |
| Something to read | Explanation |
| A choice | Multiple choice |
| A number to find | Number question |
| Pairs to match | Matching question |
| A formula to build | Build an expression |
| A picture to move | Interactive picture |
| A mistake to find | Find the mistake |
| The pieces of glass of this lesson, one for each step. | The part of the formula that belongs to this lesson, with one piece for each step. |
| About … minutes, in “…” | …, … minutes |
| Practise again | Repeat lesson |
| Step … of …. …. You lit it. See this step again | Step … of …: …. |
| Not lit yet. | Not finished. |
| You will be able to | You will learn to |
| Where AI uses it | Use in AI |
| Builds on | Before this lesson |
| Nothing. You can start here. | No other lesson is needed. |
| Opens up | After this lesson |
| , not lit yet | , not finished |
| *new* | … finished |
| *new* | Level …, … |
| *new* | Level …, all … lessons |
| *new* | Choose a paper that you want to read |
| *new* | What each lesson is based on |
| *new* | Start lesson |
| *new* | Show on map |

### Downloads

`src/pages/Downloads.tsx`

| Old | New |
|---|---|
| *new* | Downloads |
| *new* | Checking this device… |
| *new* | This browser cannot store the course, for example in a private window. The lessons work while you are online. |
| *new* | The whole course works offline. |
| *new* | … of … lessons work offline. |
| *new* | The app uses … on this device. About … are free for it. |
| *new* | The download starts by itself and continues when you are online. If it does not, start it here. |
| *new* | Download course |
| *new* | … lessons, … |
| *new* | Waiting |
| *new* | Offline |

### Formula

`src/pages/Formula.tsx`

| Old | New |
|---|---|
| *new* | Attention formula |
| *new* | Close formula |
| *new* | The attention formula: softmax of Q times K transposed, divided by the root of d k. All of that times V. … of … lessons are finished and lit. |
| *new* | Attention |
| *new* | AI models that write text, such as ChatGPT, use this formula to calculate how much each word depends on the other words. Tap a part to enlarge it. |
| *new* | The |
| *new* | Open level: … |
| *new* | Parts of the formula |

### Goals

`src/pages/Goals.tsx`

| Old | New |
|---|---|
| *new* | Goal |
| *new* | The attention formula. The … that your goal needs are highlighted. |
| *new* | The attention formula. |
| *new* | Choose a goal |
| *new* | Which paper do you want to read? The app then suggests only the lessons that you need for it. |
| *new* | Goal reached |
| *new* | … left |
| *new* | Continue course |
| *new* | Show all … |
| *new* | Change goal |
| *new* | Papers |
| *new* | Finish the whole course |

### Today

`src/pages/Home.tsx`

| Old | New |
|---|---|
| …. It says: Q times K with its rows made into columns, divided by the root of d k. Softmax of all that, then times V. | *deleted* |
| The whole formula of glass, lit | *deleted* |
| A formula made of many small pieces of glass. … of … lessons are lit | *deleted* |
| You lit all of it | *deleted* |
| You have finished every lesson. Now open a paper that interests you. | *deleted* |
| Fly through what you know | Open course |
| The maths behind AI, from zero | *deleted* |
| Each step lights a piece of glass. You do not need to understand the picture yet. At the end you can read it. | You will learn to read this formula. |
| Your next lesson | *deleted* |
| The first lesson: | *deleted* |
| about … minutes | *deleted* |
| I know some maths already | Take placement test |
| Repeat … … | *deleted* |
| Keep it fresh, in about three minutes | *deleted* |
| Together the pieces are one formula. It is at the heart of ChatGPT and of most other AI that writes text. | *deleted* |
| Back to where I am | *deleted* |
| Show me the finished picture | *deleted* |
| No maths needed to start. This course was made with AI assistance. Software checks the calculations, but mistakes are possible. | This course was made with AI assistance. Software checks the calculations, but mistakes are possible. |
| *new* | You can now read the whole formula. |
| *new* | Welcome back |
| *new* | Open the attention formula: softmax of Q times K transposed, divided by the root of d k. All of that times V. … of … lessons are finished and lit. |
| *new* | Starting point |
| *new* | The course starts with whole numbers. If you know some maths, a short test finds a later lesson to start with. |
| *new* | Start from beginning |

### Idea Map

`src/pages/IdeaMap.tsx`

| Old | New |
|---|---|
| *new* | Map: … |
| *new* | The attention formula. “…” and the … lessons it is based on are highlighted. |
| *new* | Open lesson |
| *new* | Based on |
| *new* | This lesson needs no other lesson. |
| *new* | Leads to |
| *new* | No other lesson is based on this one. |
| *new* | If this lesson is difficult, start with the first one that you have not finished: . |
| *new* | Finished. |

### Install app

`src/pages/Install.tsx`

| Old | New |
|---|---|
| Tap the Share button: a square with an arrow that points up. If you do not see it, tap the three dots first. | Tap the Share button, a square with an arrow pointing up. If you do not see it, tap the three dots first. |
| If there is a switch “Open as Web App”, leave it on. Then tap “Add”. | If you see the switch “Open as Web App”, leave it on. Then tap “Add”. |
| Open the app once from its new icon while you are still online. From then on, always start it there. | Open the app from its new icon while you are still online. It then downloads the course. |
| Open the menu: three dots at the top. | Tap the three dots at the top to open the menu. |
| Put the app on your phone | Install app |
| You have opened the app from its icon. There is nothing left to do. | The app is installed on this device. |
| Then it opens like any other app, also without the internet. It costs nothing and needs no store. | The installed app opens from your Home Screen and works offline. It is free, and you do not need an app store. |
| On an iPhone, the app on the Home Screen keeps its own progress. It does not see what you did in Safari. If you have finished lessons already, save a backup file first, and restore it in the new app. Both are in the settings . | On iPhone, the installed app and Safari store your progress separately. If you have finished lessons in Safari, download a backup first, and then restore it in the installed app. You can do both on the page Backup . |
| It is worth the minute: Safari can delete the progress of a page that you have not opened for a week. An app on the Home Screen is not part of that rule. | Safari can delete your progress if you do not open the page for seven days. This does not apply to the installed app. |

### Lab

`src/pages/Lab.tsx`

| Old | New |
|---|---|
| *new* | Lab: … |
| *new* | Lab |
| *new* | Open lesson: … |
| *new* | Instruments |

### Lesson: start and end

`src/pages/LessonPage.tsx`

| Old | New |
|---|---|
| Close the lesson | Close lesson |
| The pieces of glass of this lesson are lit. | The part of the formula that belongs to this lesson is lit. |
| … of … right on the first try. … of … lessons finished. You got … points . | Correct on the first try |
| See it whole | *deleted* |
| Next: … | Next lesson |
| Where AI uses this | Use in AI |
| For example: | Example: |
| Practise this lesson again | Repeat lesson |
| Back to today | Go to Today |
| You can read the whole formula | You can now read the whole formula. |
| Every piece of glass is lit. | *deleted* |
| …. You lit …. | You can now read … in the formula. |
| its part of the formula | *deleted* |
| *new* | What you learned |
| *new* | Course finished |

### Mistakes

`src/pages/Mistakes.tsx`

| Old | New |
|---|---|
| *new* | My mistakes |
| *new* | The attention formula. |
| *new* | There are no mistakes to repeat. Questions that you answer wrong at first will appear here. |
| *new* | Go to Practice |
| *new* | A question leaves this list when your first answer to it is correct. |
| *new* | Repeat … |
| *new* | this question |
| *new* | … questions |
| *new* | Show more |
| *new* | The question could not be loaded. |
| *new* | Loading question… |
| *new* | Try again: … |

### Page not found

`src/pages/NotFound.tsx`

| Old | New |
|---|---|
| This page does not exist | Page not found |
| The address may have a typo, or the page has moved. | Check the address, or go back to Today. |
| Go to the lessons | Go to Today |
| *new* | The attention formula. |

### Papers

`src/pages/Papers.tsx`

| Old | New |
|---|---|
| *new* | Papers |
| *new* | In the last level, you read formulas from these research papers. |
| *new* | Choose paper as goal |

### Placement

`src/pages/Placement.tsx`

| Old | New |
|---|---|
| Find your start | Placement test |
| Close the test | Close test |
| I don’t know this yet | I don’t know |
| Do you know some of this already? | Placement test |
| Answer a few questions, from easy to hard. The test ends at the first topic that is new to you, and suggests a lesson to start with. | Answer a few questions, from easy to hard. The test ends at the first topic that is new to you and suggests a lesson to start with. |
| Not knowing is fine. If the first topic is new to you, the test is over after two or three questions. If you know a lot, it goes on, up to topic …. Only the first try counts. | There are … topics, and only your first answer to each question counts. You can open every lesson at any time, whatever the result. |
| Nothing gets locked: you can open every lesson at any time. | Start test |
| Start the test | Start test |
| I start from the beginning | Skip test |
| Start at the beginning | Start from beginning |
| You can skip some lessons | Test result |
| You know | Topics you know |
| A good lesson to start with is . The lessons before it stay open, in case you want to look something up. | Suggested …: . The earlier lessons are optional. |
| Start with this lesson | Start lesson |
| Take the test again | Repeat test |
| *new* | The attention formula. |
| *new* | first lesson |

### Practice

`src/pages/Practice.tsx`

| Old | New |
|---|---|
| Repeat | Review |
| Nothing is waiting. Questions from finished lessons come back here after some days, just before you would forget them. | Questions from finished lessons return after a few days to help you remember them. |
| Questions from lessons that you have finished. It takes about three minutes. | *deleted* |
| Repeat … … | Start review |
| Find your start | Placement test |
| A short test from easy to hard. It ends at the first thing that is new to you, and it locks nothing. | *deleted* |
| Take the test | *deleted* |
| *new* | The attention formula. The parts that your next questions come from are highlighted. |
| *new* | … … due |
| *new* | No questions due |
| *new* | From: … |
| *new* | The next question is due on …. |
| *new* | Continue course |
| *new* | No questions to repeat |
| *new* | … … to repeat |
| *new* | Find a lesson to start with |

### Progress

`src/pages/Progress.tsx`

| Old | New |
|---|---|
| Your progress | Progress |
| Lessons finished | *deleted* |
| Level | *deleted* |
| …, level … starts at … | *deleted* |
| Days you learned | *deleted* |
| …. A day off does not end it. | *deleted* |
| Days in a row | *deleted* |
| You get points for finished lessons and for answers that are right on the first try. They open nothing: everything is open already. | *deleted* |
| Settings and backup | *deleted* |
| Your badges | Badges |
| You get the first badge for your first lesson. | Finish your first lesson to earn a badge. |
| Still to get | *deleted* |
| Yours | Earned |
| *new* | … …, … … of learning , … days in a row |
| *new* | Finish your first unit, and it will appear here. |
| *new* | Show … more |
| *new* | Show next badges |
| *new* | Finish the whole course |
| *new* | Your progress is saved only on this device |
| *new* | What works offline |
| *new* | Appearance, graphics and reset |
| *new* | Earned. … |

### Review

`src/pages/Review.tsx`

| Old | New |
|---|---|
| Repeat | Review |
| Close the round | Close review |
| Question … of …, from “…” | Question … of …: … |
| When you have finished a lesson, one of its questions comes back here after a few days. | Questions from finished lessons return after a few days to help you remember them. |
| There are more questions, whenever you like. | More questions are due. |
| The next question comes back on …. | The next question is due on …. |
| Round finished | Review finished |
| Nothing to repeat now | No questions due |
| … of … right on the first try. | … of … correct on the first try. |
| Worth another look | Lessons to repeat |
| Back to the lessons | Go to Today |
| *new* | My mistakes |
| *new* | Close questions |
| *new* | There are no mistakes to repeat. |
| *new* | … … left in your list. |
| *new* | question is |
| *new* | questions are |
| *new* | The attention formula. |
| *new* | No questions left |
| *new* | Question already answered |
| *new* | Practice finished |
| *new* | Show my mistakes |

### Search

`src/pages/Search.tsx`

| Old | New |
|---|---|
| Search the whole course | Search the course |
| A word, or what a sign looks like | Word or symbol |
| The formula. What you search for lights up in it. | The formula. The lessons in your results are highlighted. |
| Lessons, units, symbols, papers and settings. Small typing mistakes are fine. | Search for lessons, units, symbols, papers and settings. |
| Nothing fits. Try another word, or describe the sign, such as “two wavy lines”. | No results. Try another word, or describe the symbol, for example “two wavy lines”. |
| … found | *deleted* |

### Settings

`src/pages/Settings.tsx`

| Old | New |
|---|---|
| Night | Dark |
| Day | Light |
| Same as my device | System |
| Starts simple and shows more if this device is fast enough. | The best graphics that run smoothly on this device. |
| Everything: thick glass that bends the light, glow and dust. | All 3D effects. |
| The same flight with plainer glass. Uses less battery. | Fewer 3D effects and lower battery use. |
| Still | No motion |
| Finished pictures. Nothing moves. | No 3D and no motion. |
| Offline and private | App |
| After the first visit the app works without the internet. Nothing you do here is sent anywhere, and there is no account. | *deleted* |
| Put the app on your phone | Install app |
| Colours | Appearance |
| Lessons and answers are the same with every choice. If your device asks for less motion, it is always still. | … The lessons are the same with every setting. If reduced motion is on in your device settings, the app shows no motion. |
| Where you start | Starting point: … |
| Every lesson stays open, and finished lessons stay finished. | *deleted* |
| You start with the first lesson. | *deleted* |
| Find my start with a short test | *deleted* |
| Suggest the first lesson again | Start from beginning |
| Your progress | Progress |
| …. Progress is kept only on this device, and a browser may delete it, for example when space runs out. A backup file keeps it safe and moves it to another device. | *deleted* |
| Save a backup file | *deleted* |
| Restore from a backup file | *deleted* |
| The backup has . Using it replaces the progress on this device, which has . | *deleted* |
| Replace with the backup | *deleted* |
| Keep what I have | *deleted* |
| This device is almost out of space. Save a backup file now. | *deleted* |
| This browser has agreed to keep your progress unless you delete it yourself. | *deleted* |
| *new* | The formula, as it looks with these settings. |
| *new* | Download or restore your progress |
| *new* | What works offline |
| *new* | Open the app from your Home Screen |
| *new* | first lesson |
| *new* | Your data stays on this device. This course was made with AI assistance. Software checks the calculations, but mistakes are possible. |
| *new* | Reset progress |
| *new* | Your progress was deleted. |

### Library: Symbols

`src/pages/Symbols.tsx`

| Old | New |
|---|---|
| Symbol Decoder | *deleted* |
| Every symbol in the lessons, in plain words. Open one to see what it means. | *deleted* |
| There are no symbols in this version yet. | *deleted* |
| Search by name | Search symbols |
| No symbol has this name. Try another word. | No results. Try another word. |
| … of … symbols | *deleted* |

### First load and app description

`index.html`

| Old | New |
|---|---|
| Learn the mathematics behind modern AI, from absolute zero. | Learn the maths behind modern AI, starting from zero. |
| Getting the course ready. Afterwards it works without the internet. | Downloading the course. After this, it works offline. |
| You are offline. The first visit needs the internet once. Afterwards everything works without it. | You are offline. Connect to the internet to download the course. |
| The course could not be loaded. The connection may be slow, or this device may be full. | The course could not be downloaded. Check your connection and your free storage. |
| Still coming. It is only slow this first time. | The download is taking longer than usual. |
| Nothing has arrived for a while. | The download has stopped. |

### Finished Formula

`src/components/FinishedFormula.tsx`

| Old | New |
|---|---|
| *new* | Show my progress |
| *new* | Show finished formula |

### Icon

`src/components/Icon.tsx`

| Old | New |
|---|---|
| M12 3l3.5 2v4L12 12 8.5 9V5zM4 21l2-6 6-1 6 1 2 6z | *deleted* |
| *new* | M12 2l3 3-3 3-3-3zM6 16l3 3-3 3-3-3zM18 16l3 3-3 3-3-3zM12 8v4M6 16v-4h12v4 |
| *new* | M4 4h11l5 5v11H4zM9 10.5l6 6M15 10.5l-6 6 |
| *new* | M4 4h12l4 4v12H4zM8 4v5h7V4M8 20v-6h8v6 |
| *new* | M7 2h10v20H7zM11 19h2 |
| *new* | M10 3h4l2.5 2.5v4L14 12h-4L7.5 9.5v-4zM3 21v-2l3.5-3.5h11L21 19v2 |
| *new* | M10 3h4l2.5 2.5v4L14 12h-4L7.5 9.5v-4zM3 21v-2l3.5-3.5h11L21 19v2z |

### Lesson loading

`src/components/LessonLoader.tsx`

| Old | New |
|---|---|
| Opening the lesson… | Loading lesson… |
| This lesson is not on your device yet | Lesson not available |
| It could not be loaded just now. Your progress is safe. Connect to the internet once, and every lesson will work without it afterwards. | The lesson could not be loaded. Connect to the internet and try again. After the first download, all lessons work offline. |
| *new* | View all lessons |

### Rows of lessons

`src/components/LessonRow.tsx`

| Old | New |
|---|---|
| Practise again | Repeat lesson |
| You can skip this | Optional |
| Done. | Finished. |

### Library: tabs

`src/components/LibraryTabs.tsx`

| Old | New |
|---|---|
| Book | Summaries |
| *new* | Papers |

### Reset Progress

`src/components/ResetProgress.tsx`

| Old | New |
|---|---|
| *new* | Reset progress |
| *new* | This will be deleted |
| *new* | … and all your answers |
| *new* | finished lesson |
| *new* | …, … of learning and … |
| *new* | Your mistakes, review dates, goal and starting point |
| *new* | This will stay |
| *new* | All lessons, also offline |
| *new* | Your settings for appearance and graphics |
| *new* | Backups that you have downloaded |
| *new* | You cannot undo this. With a backup, you can restore your progress later. |
| *new* | Download backup |
| *new* | The download has started. Check that the file is there. |
| *new* | Type … to confirm |
| *new* | Your progress could not be deleted. Nothing has changed. Try again. |
| *new* | Cancel |

### Messages about saving

`src/components/SaveNotice.tsx`

| Old | New |
|---|---|
| Your saved progress could not be read just now, so it is not shown. It was not deleted. You can keep learning. If this message stays, close the app and open it again. | Your saved progress could not be loaded. It has not been deleted, and you can continue learning. If this message stays, close the app and open it again. |
| Your latest progress could not be saved on this device. You can keep learning, and the app will try again after your next answer. | Your latest progress could not be saved. You can continue learning. The app will try again after your next answer. |

### Navigation

`src/components/Shell.tsx`

| Old | New |
|---|---|
| You | *deleted* |
| *new* | Progress |
| *new* | Lab |
| *new* | … … due |

### Symbol help

`src/components/SymbolDecoder.tsx`

| Old | New |
|---|---|
| Say it: “…” | Read as: “…” |
| Where AI uses it | Use in AI |
| Goes with | Related symbols |
| What does this mean: | Explain symbol: |

### Update Notice

`src/components/UpdateNotice.tsx`

| Old | New |
|---|---|
| *new* | Update available |
| *new* | Update now |

### Question: choices

`src/components/steps/ChoiceList.tsx`

| Old | New |
|---|---|
| Right answer | Correct answer |

### Question: number

`src/components/steps/FillNumber.tsx`

| Old | New |
|---|---|
| The key / writes a fraction: 3/4 is three quarters. | Use / to write a fraction. For example, 3/4 is three quarters. |
| Delete the last digit | Delete last digit |

### Question: find the mistake

`src/components/steps/SpotError.tsx`

| Old | New |
|---|---|
| This is the mistake | Mistake |

### Steps of a lesson: buttons and feedback

`src/components/steps/StepFrame.tsx`

| Old | New |
|---|---|
| Help me with this step | Show help |
| What do the signs mean? | Show symbols |
| Check | Check answer |
| More below | Scroll down |
| That’s right | Correct |
| Here is why | Explanation |
| The answer is shown above. You can practise this lesson again whenever you like. | *deleted* |
| Not yet | Not correct |
| Give me a hint | Show hint |
| Show me the answer | Show answer |
| An easy mix-up: | *deleted* |
| Try this: | Hint: |

### Question: build an expression

`src/components/steps/TapBuild.tsx`

| Old | New |
|---|---|
| Tap the pieces below | Tap the parts below |
| Take back | Remove |
| Pieces | Parts |

### Number line under a sum

`src/components/visuals/LightWalk.tsx`

| Old | New |
|---|---|
| Your number is at …. | Your answer is at …. |
| A ruler for the sum. The light is off.… | An empty number line for the sum.… |
| Light falls on rods of glass. …… | The sum on a number line. …… |
| …: the shadow goes from … to …. | … goes from … to …. |

### Messages about backups

`src/services/backup.ts`

| Old | New |
|---|---|
| This backup was made by a newer version of the app. Update the app and try again. | This backup was made with a newer version of the app. Update the app and try again. |
| This backup is damaged and was not used (…). | This backup file is damaged and cannot be used (…). |

### downloads

`src/services/downloads.ts`

| Old | New |
|---|---|
| *new* | … GB |
| *new* | … MB |
| *new* | … KB |

### Parts of the formula

`src/services/formula.ts`

| Old | New |
|---|---|
| You learn to read a root and a fraction. | This level teaches both. |
| What stands between them goes into a function. | They hold the input of a function. |
| K is a table of numbers. The small T makes its rows into columns. | K is a table of numbers, and the small T turns its rows into columns. |
| It says how long the lists are. Longer lists give scores that spread more, so we divide by its root. | It is the length of the lists. Longer lists give scores that spread more widely, so the formula divides by the root of this length. |
| It means the largest: the largest score gets the largest share. Slopes are how an AI learns good scores. | It is short for maximum: the largest score gets the largest share. This level is about slopes, which a model uses to improve its scores. |
| It holds what each word is looking for. | It is a table that describes what each word is looking for. |
| It holds what each word passes on. It is the last letter, and then you can read the whole line. | It is a table with the information that each word passes on. |

### lab

`src/services/lab.ts`

| Old | New |
|---|---|
| *new* | Move the arrow $v$. The score is its dot product with $u$: positive when the arrows point in similar directions, and negative when they point in opposite directions. |
| *new* | Left and right |
| *new* | Up and down |
| *new* | Two arrows from zero, u and v. You can move the tip of v. |
| *new* | Choose a row of the first table and a column of the second. Their dot product is one entry of the result. |
| *new* | Row |
| *new* | Column |
| *new* | Two tables of numbers and their product. The chosen row and column are marked. |
| *new* | Move the point along the curve. The straight line touches the curve and shows its slope there. At the top and at the bottom, the slope is $0$. |
| *new* | A curve that goes up, down and up again, with a straight line that touches it at the point. |
| *new* | Choose a start and a learning rate, and then add moves. This curve has two valleys. The start and the learning rate decide which one the ball reaches. |
| *new* | Moves |
| *new* | Learning rate |
| *new* | A curve with two valleys. The left one is lower. A ball moves downhill step by step. |
| *new* | This is the normal distribution. The mean moves the curve. A larger standard deviation makes it wider and lower. The area below it is always $1$. |
| *new* | Mean |
| *new* | Standard deviation |
| *new* | A bell curve. Its highest point is above the mean. |
| *new* | normal distribution |
| *new* | About $68\%$ of the numbers lie between $…$ and $…$ |
| *new* | Softmax turns scores into shares that add up to $1$. A low temperature gives almost everything to the highest score. A high temperature makes the shares more equal. |
| *new* | Temperature $T$ |
| *new* | Score of “cat” |
| *new* | Four bars, one for the share of each word. The scores of dog, horse and fish are 2, 1 and 0. |
| *new* | The scores are $…$, $2$, $1$ and $0$ |
| *new* | Each word gives a share to every word of the sentence, and the shares in a row add up to $1$. Choose who gives, the row, and who receives, the column. |
| *new* | Two tables for the text “Mia calls Tom”: the scores, and the shares that softmax makes from them. |
| *new* | Mia |
| *new* | Tom |
| *new* | A complete transformer with $146$ numbers calculates the next word on your device. Give it another text and see what changes. |
| *new* | Text |
| *new* | A text, and the probability of each possible next word. |

### Number line under a sum

`src/services/light-walk.ts`

| Old | New |
|---|---|
| The shadows go …. There they end. | The sum goes …. |
| …: the shadow goes to …. Now …. | … goes to …. Now add …. |

### links

`src/services/links.ts`

| Old | New |
|---|---|
| *new* | …/formula |
| *new* | …/course/goals |
| *new* | …/course/map |
| *new* | …/practice/mistakes |
| *new* | …/repeat |
| *new* | …/lab |
| *new* | …/lab/… |
| *new* | …/papers |
| *new* | …/book/… |
| *new* | …/settings/backup |
| *new* | …/settings/downloads |
| *new* | …/course/map/… |

### Search results

`src/services/search.ts`

| Old | New |
|---|---|
| Colours, night and day | Appearance |
| theme dark light mode settings | colours colors night day theme dark light mode settings |
| Backup and restore | Backup |
| export import save file progress settings | restore export import save file progress settings |
| Your progress | Progress |
| Find your start | Placement test |
| placement test skip level know already | find start skip level know already |
| Put the app on your phone | Install app |
| install offline home screen | put phone offline home screen |
| All lessons as a list | *deleted* |
| course map overview | list course map overview |
| Say it: “…” | Read as “…” |
| In the chapter “…” | *deleted* |
| In this app | *deleted* |
| *new* | Reset progress |
| *new* | delete erase start again new settings |
| *new* | Downloads |
| *new* | offline internet storage space size |
| *new* | My mistakes |
| *new* | wrong repeat notebook errors practice |
| *new* | Goal |
| *new* | paper aim path plan |
| *new* | Map of ideas |
| *new* | needs before stuck difficult graph |
| *new* | Attention formula |
| *new* | whole finished |
| *new* | Lab: … |
| *new* | play instrument try interactive |

## Levels, units, goals and badges

| Where | Old | New |
|---|---|---|
| 01-first-lesson title | First step | First lesson |
| 05-week-of-learning title | Seven days of learning | Seven days |
| 05-week-of-learning description | Learn on seven days. The days do not have to be in a row. | Learn on seven days in total. |
| 06-month-of-learning title | Thirty days of learning | Thirty days |
| 06-month-of-learning description | Learn on thirty days. The days do not have to be in a row. | Learn on thirty days in total. |
| 07-level-numbers description | Finish every lesson of “Numbers”. | Finish the level “Numbers”. |
| 08-level-functions description | Finish every lesson of “Functions”. | Finish the level “Functions”. |
| 09-level-vectors description | Finish every lesson of “Vectors and matrices”. | Finish the level “Vectors and matrices”. |
| 10-level-chance title | Chance | Probability |
| 10-level-chance description | Finish every lesson of “Chance”. | Finish the level “Probability”. |
| 11-level-change title | Change | Calculus |
| 11-level-change description | Finish every lesson of “Change”. | Finish the level “Calculus”. |
| 12-level-learning title | Learning | How models learn |
| 12-level-learning description | Finish every lesson of “Learning”. | Finish the level “How models learn”. |
| 13-level-attention title | Attention | Transformers |
| 13-level-attention description | Finish every lesson of “Attention”. | Finish the level “Transformers”. |
| 14-reads-attention title | The Attention formula | The attention formula |
| 14-reads-attention description | Finish the lesson that reads the formula from “Attention Is All You Need”. | Finish the lesson about the paper “Attention Is All You Need”. |
| 15-level-papers title | Papers | Reading papers |
| 15-level-papers description | Finish every lesson of “Papers”. | Finish the level “Reading papers”. |
| attention title | Attention | Transformers |
| chance title | Chance | Probability |
| change title | Change | Calculus |
| learning title | Learning | How models learn |
| papers title | Papers | Reading papers |
|  part.the-line about | Adding, taking away, negative numbers | Addition, subtraction, negative numbers |
|  part.the-line purpose | Every number is a place, and plus and minus are walks between places. | Use the number line to add, subtract and compare numbers, including numbers below zero. |
|  part.times-and-turns title | Times, and below zero | Multiplication |
|  part.times-and-turns about | Multiplying, order of operations | Order of operations, negative numbers |
|  part.times-and-turns purpose | Multiply, learn what to work out first, and calculate with numbers below zero. | Multiply numbers, including negative ones, and learn which part of a calculation comes first. |
|  part.parts-of-one title | Parts of a whole | Fractions |
|  part.parts-of-one purpose | Work with fractions: compare, add, share and take a part. | Compare, add and subtract fractions, and find a part of an amount. |
|  part.after-the-point title | After the point | Decimals |
|  part.after-the-point purpose | Write parts as decimals, calculate with them, and round. | Write parts of a whole as decimals, calculate with them, and round the result. |
|  part.powers-and-roots about | Powers, square roots | Exponents, square roots, ≤ and ≥ |
|  part.powers-and-roots purpose | Multiply a number by itself again and again, undo a square, and write “at most” with a sign. | Write repeated multiplication as a power, and use the square root to reverse a square. |
|  part.letters title | Letters for numbers | Variables and equations |
|  part.letters about | Algebra and equations | Algebra |
|  part.letters purpose | Let a letter stand for a number, and find out which number it is. | Use a letter for a number, and solve equations to find its value. |
|  part.machines-and-lines title | Machines and lines | Functions and lines |
|  part.machines-and-lines about | Functions, graphs and slope | Functions, graphs, slope |
|  part.machines-and-lines purpose | See a rule as a machine, and draw it as a line. | Describe a rule as a function, and draw it as a line on a graph. |
|  part.curves-and-bends title | Curves and bends | Curves |
|  part.curves-and-bends purpose | Draw curves with a valley, with a bend, or with faster and faster growth. | Read graphs that are not straight lines, including three that are important in AI. |
|  part.logs title | Logarithms and chains | Logarithms |
|  part.logs about | Logarithms | Logarithms, composition of functions |
|  part.logs purpose | Ask which small raised number gives a result, and put one machine after another. | Find the exponent that gives a certain result, and use the output of one function as the input of another. |
|  part.arrows title | Arrows that are lists | Vectors |
|  part.arrows about | Vectors | Vectors, sums with ∑ |
|  part.arrows purpose | Write an arrow as a list of numbers, add and stretch lists, and add up a long list with one sign. | Write an arrow as a list of numbers, add and scale such lists, and write long sums in short form. |
|  part.matching title | How well do two lists match? | The dot product |
|  part.matching about | Dot product, cosine similarity | Dot product, length, cosine similarity |
|  part.matching purpose | Turn two lists into one number that says how well they match, and measure how long an arrow is. | Calculate one number that shows how well two vectors match, and measure the length of a vector. |
|  part.tables title | Tables at work | Matrices |
|  part.tables about | Matrices | Matrix multiplication |
|  part.tables purpose | Use a table of numbers to turn one list into another. | Use a table of numbers to turn one vector into another. |
|  part.table-tricks title | Turned tables and short signs | Transpose and sets |
|  part.table-tricks purpose | Turn a table, and read the short signs that say what a letter holds. | Swap the rows and columns of a matrix, and read the notation that says what a letter stands for. |
|  part.chances title | Chances | Probability |
|  part.chances about | Probability and Bayes’ rule | Probability, Bayes’ rule |
|  part.chances purpose | Say how likely something is, and what changes when you know more. | Describe how likely an event is, and update this number when you learn something new. |
|  part.middle-and-spread title | The middle and the spread | Mean and variance |
|  part.middle-and-spread about | Mean, variance, standard deviation | Expected value, variance, standard deviation |
|  part.middle-and-spread purpose | Draw by chance, and describe many numbers with only two: their middle and their spread. | Describe a list of numbers with two values: its mean and its spread. |
|  part.bell-and-surprise title | The bell and the surprise | The normal distribution |
|  part.bell-and-surprise about | Normal distribution, z-score | Normal distribution, z-score, surprise |
|  part.bell-and-surprise purpose | Compare numbers from different lists, meet a curve shaped like a bell, and measure surprise. | Compare numbers from different lists, read the bell curve, and measure how surprising an event is. |
|  part.slope-of-a-curve title | The slope of a curve | Derivatives |
|  part.slope-of-a-curve about | Derivatives | Slope of a curve, limits |
|  part.slope-of-a-curve purpose | Zoom in on a curve until it is straight, and read its slope. | Find how steep a curve is at one exact point. |
|  part.slope-rules title | Short ways to a slope | Rules for derivatives |
|  part.slope-rules about | Rules for derivatives | Power rule, sums, exponential function, logarithm |
|  part.slope-rules purpose | Find slopes with a few rules, without zooming in each time. | Calculate derivatives quickly with a few rules. |
|  part.chains-of-slopes title | Slopes in a chain | The chain rule |
|  part.chains-of-slopes purpose | Follow a small change through one machine after another, and change only one input at a time. | Find the derivative of functions inside other functions, and of functions with several inputs. |
|  part.back-through-a-network title | Back through the layers | Backpropagation |
|  part.back-through-a-network about | Backpropagation | Derivatives in a small network |
|  part.back-through-a-network purpose | Find out how much each weight had to do with a mistake. | Calculate how much each weight of a network contributes to its error. |
|  part.the-way-down title | The way down | The gradient |
|  part.the-way-down about | The gradient, lowest places | Gradient, minimum |
|  part.the-way-down purpose | Put all slopes into one arrow, and find the lowest place. | Collect all derivatives in one vector, and find the lowest point of a function. |
|  part.being-wrong title | How wrong is a model? | Predictions and loss |
|  part.being-wrong purpose | Let a model make a prediction, measure its mistake with one number, and give all its weights one name. | Compare the prediction of a model with the correct answer, and measure the error with one number. |
|  part.downhill title | Walking downhill | Gradient descent |
|  part.downhill purpose | Make the mistake smaller, one small move after another. | Reduce the error of a model in many small moves. |
|  part.first-network title | Your first network | Neural networks |
|  part.first-network about | Neural networks, sigmoid | Layers, sigmoid, training |
|  part.first-network purpose | Calculate a whole small network by hand, forward and backward. | Calculate a small neural network by hand, forward and backward. |
|  part.scores-to-chances title | From scores to chances | Softmax and cross-entropy |
|  part.scores-to-chances about | Softmax and cross-entropy | Softmax, temperature, cross-entropy |
|  part.scores-to-chances purpose | Turn scores into chances, and learn from the right answer. | Turn scores into probabilities, and measure how far they are from the correct answer. |
|  part.words-as-numbers title | Words become numbers | Tokens and embeddings |
|  part.words-as-numbers purpose | Cut a text into pieces, and give each piece a meaning and a place. | Split a text into tokens, and describe each token and its position with a vector. |
|  part.who-looks-at-whom title | Who looks at whom | Queries, keys and values |
|  part.who-looks-at-whom about | Queries, keys and values | Self-attention |
|  part.who-looks-at-whom purpose | Let each word find the other words that matter to it. | Calculate how much each word in a text depends on the other words. |
|  part.attention-formula purpose | Put the best-known formula of modern AI together, part by part. | Combine the parts of the attention formula, and calculate it with small numbers. |
|  part.one-block title | Building a block | The transformer block |
|  part.one-block about | Heads, layer norm, feed-forward | Attention heads, layer norm, feed-forward network |
|  part.one-block purpose | Let the model look at a text in several ways at once, and join all its parts into one block. | Combine several attention heads and a small network into one block. |
|  part.whole-transformer title | The whole transformer | The transformer |
|  part.whole-transformer about | The transformer that writes | Transformer, text generation |
|  part.whole-transformer purpose | Run a complete small language model, and let it write. | Calculate a complete small language model, and use it to write text. |
|  part.how-papers-speak title | How papers speak | Reading formulas |
|  part.how-papers-speak about | Reading notation | Notation, subscripts, shapes |
|  part.how-papers-speak purpose | Take any formula apart with five questions. | Use five questions to understand any formula in a paper. |
|  part.signs-of-papers title | The signs of papers | Notation in papers |
|  part.signs-of-papers about | argmax, norms, sets | argmax, norms, sums over sets |
|  part.signs-of-papers purpose | Read the short signs that papers use for things you already know. | Read the short notation that papers use for ideas you already know. |
|  part.chance-in-papers title | Chance in papers | Probability in papers |
|  part.chance-in-papers about | Likelihood and KL divergence | Likelihood, KL divergence |
|  part.chance-in-papers purpose | Read formulas that say how well a model fits, and how much two lists of chances differ. | Read formulas that measure how well a model fits its data, and how much two distributions differ. |
|  part.between-the-lines title | Between the lines | Reading derivations |
|  part.between-the-lines about | Skipped steps, assumptions, big O | Missing lines, assumptions, big O |
|  part.between-the-lines purpose | Find what a paper leaves out: missing lines, conditions and costs. | Find the calculations, conditions and costs that a paper does not explain. |
|  part.first-papers title | Your first real papers | Reading Attention and LoRA |
|  part.first-papers about | Attention and LoRA | Attention, LoRA, training goal |
|  part.first-papers purpose | Check a table of results, then read equations from two real papers. | Check a table of results, and read equations from two real papers. |
|  part.on-your-own title | Until you read alone | Reading Adam, DPO and diffusion |
|  part.on-your-own about | Adam, DPO and diffusion | Adam, DPO, diffusion |
|  part.on-your-own purpose | Read how large models are trained, and then a formula nobody explained to you. | Read how large models are trained, and then a new formula with less help. |
|  goals goal.read-attention summary | The formula behind almost every chatbot. | The formula at the centre of almost every chatbot. |
|  goals goal.read-lora title | Read how a large model learns something new | Read how to adapt a large model |
|  goals goal.read-lora summary | It keeps the billions of old numbers, and trains only a few new ones. | The billions of existing weights stay fixed, and only a small number of new weights is trained. |
|  goals goal.read-goal title | Read what a language model is trained for | Read the training goal of a language model |
|  goals goal.read-goal summary | One line that says what training tries to do. | One line that describes what training optimises. |
|  goals goal.read-adam summary | Six lines: most large models are trained with them, or with a close relative. | Six equations. Most large models are trained with this method or a close variant. |
|  goals goal.read-reward title | Read how a model learns what people prefer | Read how a model learns preferences |
|  goals goal.read-reward summary | The goal this paper starts from: reward good answers, and keep the model close to where it began. | The goal rewards answers that people prefer and keeps the model close to its original version. |
|  goals goal.read-diffusion title | Read a formula about making images | Read a formula for generating images |
|  goals goal.read-diffusion summary | How a model learns to find the noise in a picture. You read it yourself, and help is there if you ask. | How a model learns to find the noise in an image. Help is available in the lesson. |
| placement-test groups chance title | Chance | Probability |
| placement-test groups learning title | How a model learns | How models learn |
| placement-test groups attention title | Attention | Transformers |
| attention metadata title | Attention | Transformers |
| attention metadata summary | One small transformer, built piece by piece, with numbers that you can follow by hand. | How a transformer works, calculated step by step with small numbers. |
| attention metadata aiMotivation | Almost every chatbot is built from these parts. Yours has 146 numbers, a large one has billions. | Almost every chatbot is a transformer. The model in this level has 146 numbers, and a large one has billions. |
| chance metadata title | Chance | Probability |
| chance metadata summary | How likely something is, what to expect on average, and how far numbers spread. | Probability, expected values, and how far numbers spread. |
| chance metadata aiMotivation | A chatbot does not pick the next word directly. It gives every word a chance, and then one word is drawn. | A chatbot gives every possible next word a probability. The next word is then usually chosen at random, based on these probabilities. |
| change metadata title | Change | Calculus |
| change metadata summary | How steep something is at one exact place, and how that shows the way down. | Derivatives and gradients: how a result changes when an input changes. |
| change metadata aiMotivation | An AI learns by asking one question again and again: which small change makes my mistakes smaller? | During training, derivatives show how to change each number in a model so that its error becomes smaller. |
| functions metadata summary | Letters for numbers, equations, lines and curves, the number e and logarithms. | Variables, equations, graphs, exponential functions and logarithms. |
| functions metadata aiMotivation | An AI model is one big function: numbers go in, and numbers come out. This level shows the small functions that it is built from. | An AI model is one large function that turns numbers into other numbers. This level covers the small functions inside it. |
| learning metadata title | Learning | How models learn |
| learning metadata summary | How a network finds its own numbers: guess, measure the mistake, move a little, and start again. | How a neural network is trained: predictions, loss, gradient descent and softmax. |
| learning metadata aiMotivation | Every AI model you have heard of was trained this way, one small move after the other. | Almost every modern AI model is trained with this method. |
| numbers metadata summary | Whole numbers, numbers below zero, fractions, decimals, powers and roots, as places on one line. | Whole numbers, negative numbers, fractions, decimals, powers and roots. |
| numbers metadata aiMotivation | Everything an AI knows is stored as numbers. Many of them are below zero, or between two whole numbers. | AI models store everything as numbers. Many of them are negative, or lie between two whole numbers. |
| papers metadata title | Papers | Reading papers |
| papers metadata summary | A method for reading real formulas, the signs that papers use, and five guided readings. | How to read the formulas in AI research papers, with real examples. |
| papers metadata aiMotivation | New ideas in AI appear in papers first. After this level you can open one and read its mathematics. | New ideas in AI usually appear in research papers first. After this level, you can read their mathematics. |
| vectors metadata summary | Lists and tables of numbers, and a score for how well two lists match. | Lists and tables of numbers, and the calculations that AI does with them. |
| vectors metadata aiMotivation | An AI turns every word, picture and song into a list of numbers. Comparing those lists is most of its work. | An AI model turns every word, image or sound into a list of numbers. Most of its work is comparing these lists. |
