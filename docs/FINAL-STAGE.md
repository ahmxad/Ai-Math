# Final stage: one complete, professional course

Written on 2026-12-28 from the code at `4f738b1`, the app online, and pictures of it at 412 × 915 and 1366 × 768.
Every number below was measured in this repository. Check them again before you rely on them.

## 1. What this stage is for

The app looks finished. The course does not yet: it promises to lead from zero to research papers, but it hides the
words that papers use, and levels 1 to 7 are written in a weaker style than Level 0.

At the end of this stage, all of this is true:

- A complete beginner understands each screen at the first reading.
- A learner who finishes the course knows the words of real papers, not only our nicknames for them.
- All 178 lessons read as if one good teacher had written them.
- Each picture helps with the question beside it, or it is not there.
- The app looks as good on a laptop as on a phone.
- Nothing on any screen looks unfinished, stretched, cut off or invented by a machine.

## 2. Approval and freedom

The user approves this whole stage at once. **This replaces, for this stage only, the rule to stop after each level.**
Work through all parts without waiting. Stop only at the end, before the merge, or if something cannot be undone.

- This stage is an approved exception to "design and features are final". It covers what is written here and faults
  that you find yourself. It does not cover new features beyond part H.
- You are the lead: teacher, editor, designer and engineer. Where you know a better solution than this file, use it
  and write the reason into `docs/DECISIONS.md`. The goals in section 1 are fixed, the ways are yours.
- Do not hold back on quality. Reject your own first version when it is only acceptable.
- You may change workflows in `.github/`, and add one rule on GitHub for `main` that requires the tests. No other
  setting on GitHub.

## 3. How to work, so that nothing is lost

This is long. The session will be compacted, and it may end in the middle.

1. One branch: `final-stage`. Commit after each unit of work and push it.
2. Create `docs/FINAL-PROGRESS.md`: one table with every part, and one row for each of the 36 units with its state
   (words, text, pictures, reviews). Update it in the same commit as the work. A new session must be able to go on from
   this file and that table alone.
3. Touch each lesson once. Words, title, text, feedback, pictures and symbol help of a lesson are changed together,
   and then reviewed together.
4. Before the large rewrite, make a model. Rewrite three very different lessons: `keep-the-balance`, `rows-meet-columns`
   and `three-views`. Write two versions of each. Let a fresh beginner and a fresh examiner choose, improve the winner,
   and save the result in `docs/WRITING-STYLE.md` as the example for all others.
5. Subagents, at most three at a time, may draft whole units. Give each one this file, the writing rules, the model
   lessons and the words taught so far. Read every draft yourself. You are the editor who makes it one voice.
6. After parts F and G, and again after Level 1, tell the user in a few lines how to look at it on the phone. Then go on
   without waiting.

**Order:** A, B, F, G, then levels 1 to 7 (C, D and E together), then H, I, J.

## A. Foundation

1. **Tests on GitHub.** The full browser tests take about an hour on a phone and a laptop, and lost Wi-Fi once broke
   101 of them. Add a workflow that runs on every push of a branch and on every pull request: the full check, Lean, and
   all browser tests in Chromium, Firefox and WebKit, split into parallel jobs. Use standard runners, which are free
   for a public repository. Cache what is slow. Keep traces of failures. `main` accepts only a commit that passed, and
   the workflow that publishes refuses a commit that did not. Merge through a pull request with `gh`.
   Then the phone is only needed for speed and for looking.
2. **Documents.** `docs/STATE.md` has 57 KB, and each session reads it. Make it one page: where we are, what is open, how to
   start, check and publish. Move the history to `docs/HISTORY.md`, and the long old-and-new files to `docs/archive/`.
   Bring `CLAUDE.md`, `PLAN.md` and `README.md` up to date.
3. The README is wrong: it says that the app works without the internet after the first visit. That needs the download.
4. Useful scripts that exist only on the laptop in `tools/` belong in `scripts/`, or they are deleted.

## B. The real words

Measured in all lesson texts, without formulas:

| Word | Levels 1 to 7 |
|---|---|
| probability | 1 time, but "chance" 786 times, also in the level called Probability |
| variable | 0, although the first unit is called "Variables and equations" |
| subscript, superscript, coordinate, coefficient, expression as a taught word | 0 |
| matrix in levels 6 and 7 | 0, but "table" 245 times |
| gradient descent | 9 |

Papers use these words on the first page. Teach them.

1. Make `docs/WORDS.md`: every standard word, its plain meaning, the lesson that teaches it, and the nickname it replaces.
2. **The idea comes first, then the word.** Show the thing with a picture from everyday life, explain it in plain words, and
   then name it: "A letter that stands for a number is called a variable." At most one new word on a screen.
3. After that lesson, use the real word everywhere: texts, feedback, choices, titles, goals, summaries, symbol help,
   descriptions for screen readers, formulas read aloud, Lab, Search, badges and placement test. The nickname may come back
   once as a reminder. It is not a second name.
4. Use a word only after it is taught. Before Level 3, "chance" may stay as an everyday word.
5. The validator checks this from the list, so that it stays true.

At least these. Add what is missing:

| Level | Words | They replace |
|---|---|---|
| 1 | variable, expression, coefficient, equation, coordinates, axis, function, input, output, graph, slope, intercept, parabola, absolute value, exponential function, logarithm, natural logarithm, quotient, composition | letter, short writing, balance, machine, start height, valley curve, chain of machines |
| 2 | scalar, vector, entry, index, subscript, matrix, shape, transpose, identity matrix, set, element, length or norm, right angle, orthogonal, cosine similarity | list, small number below, table, square corner, "turned" |
| 3 | probability, outcome, event, distribution, independent, conditional probability, sample, random variable, expected value, mean, variance, standard deviation, z-score, normal distribution | chance, share, drawing, spread |
| 4 | tangent, limit, derivative, constant, power rule, sum rule, product rule, chain rule, partial derivative, forward pass, backward pass, backpropagation, gradient, minimum, maximum, saddle point | slope of a place, level place, walk back |
| 5 | model, prediction, target, error, loss function, mean squared error, parameter, gradient descent, update, learning rate, batch, epoch, sigmoid, activation function, layer, hidden layer, logits, softmax, temperature, one-hot vector, cross-entropy | guess, right answer, move, bend, scores of the last layer |
| 6 | token, vocabulary, embedding, positional encoding, query, key, value, attention weights, causal mask, attention head, concatenation, residual connection, layer norm, feed-forward network, transformer block, text generation | pieces, place, shares, side by side, "keep and correct" |
| 7 | notation, subscript, superscript, norm, argmax, estimate, proportional, objective, likelihood, KL divergence, derivation, assumption, big O, moving average, bias correction | small letters, rein, memory |

"Slope" stays for lines and pictures. "Table" stays for tables of data and results.

## C. One name for each lesson

120 of 178 lessons have two names: a nickname as their title, and the real name in the Library. Someone who looks for ReLU sees
"Cut off below zero". From now on, the lesson, its summary, Search, the map and all mentions use one title. Ids stay.
The old title stays a search word. If a title below does not fit the content, choose the standard name and say so in the report.
Look at each one on a phone: no title is cut off.

**Level 1**

| Id | Title |
|---|---|
| a-letter-for-a-number | Variables |
| short-writing | Algebraic expressions |
| keep-the-balance | Solving equations |
| open-the-brackets | Expanding brackets |
| two-directions | Points and coordinates |
| machine | Functions |
| straight-line | Graphs of functions |
| how-steep | Slope and intercept |
| weight-and-bias | Weight and bias |
| curves | Parabolas |
| distance-from-zero | Absolute value |
| cut-off | Maximum and ReLU |
| doubling | Exponential growth |
| the-number-e | The number e |
| which-power | Logarithms |
| natural-log | The natural logarithm |
| times-becomes-plus | The logarithm of a product |
| divide-becomes-minus | The logarithm of a quotient |
| chain-of-machines | Composition of functions |
| review-functions | Review of functions |

**Level 2**

| Id | Title |
|---|---|
| arrow-and-list | Vectors |
| one-of-many | Entries and subscripts |
| trip-after-trip | Adding vectors |
| longer-and-shorter | Scaling vectors |
| add-them-all | The sum sign |
| matching-score | The dot product |
| same-way-or-not | The sign of the dot product |
| corner-to-corner | The Pythagorean theorem |
| length | The length of a vector |
| direction-only | Cosine similarity |
| table-of-numbers | Matrices |
| shape | The shape of a matrix |
| row-and-column | The entries of a matrix |
| rows-meet-vector | Matrix times vector |
| rows-meet-columns | Matrix multiplication |
| which-shapes-fit | Shapes of matrix products |
| changes-nothing | The identity matrix |
| turn-the-table | The transpose |
| one-of-a-set | Sets |
| where-it-lives | Real numbers and shapes |
| review-vectors | Review of vectors and matrices |

**Level 3**

| Id | Title |
|---|---|
| chance | Probability |
| shares-of-one | Probability distributions |
| both-happen | Independent events |
| when-we-know | Conditional probability |
| word-after-word | The probability of a text |
| turn-it-around | Bayes’ rule |
| drawing | Sampling |
| balance-point | The mean |
| what-to-expect | The expected value |
| spread | Variance |
| spreads-add | The variance of a sum |
| typical-distance | Standard deviation |
| same-scale | The z-score |
| bell | The normal distribution |
| surprise | Surprise |
| review-chance | Review of probability |

**Level 4**

| Id | Title |
|---|---|
| slope-between | The slope between two points |
| slope-at-a-place | The tangent |
| closer-and-closer | Limits |
| derivative | The derivative |
| power-rule | The power rule |
| moved-and-stretched | Constants and factors |
| slopes-add | The sum rule |
| its-own-slope | The derivative of eˣ |
| slope-of-the-log | The derivative of log x |
| slopes-multiply | Slopes of composed functions |
| chain-rule | The chain rule |
| long-chains | Longer chains |
| one-at-a-time | Partial derivatives |
| slope-for-a-weight | The derivative for a weight |
| two-paths | Derivatives along two paths |
| both-factors-move | The product rule |
| backwards | Backpropagation |
| gradient | The gradient |
| steepest-way | The direction of the gradient |
| lowest-place | Minimum and maximum |
| all-slopes-zero | Minima and saddle points |
| review-change | Review of calculus |

**Level 5**

| Id | Title |
|---|---|
| prediction | Models and predictions |
| how-wrong | Mean squared error |
| all-the-weights | Parameters |
| model-with-its-weights | Models and their parameters |
| downhill | Gradient descent |
| size-of-the-move | The learning rate |
| now-and-next | The update rule |
| a-few-at-a-time | Batches |
| squash | The sigmoid |
| why-a-bend | Activation functions |
| small-network | The forward pass |
| small-network-back | The backward pass |
| scores-to-shares | Softmax |
| sharper-or-flatter | Temperature |
| right-answer-as-list | One-hot vectors |
| cross-entropy | Cross-entropy |
| prediction-minus-truth | The gradient of cross-entropy |
| review-learning | Review of training |

**Level 6**

| Id | Title |
|---|---|
| pieces-of-text | Tokens |
| next-word | Predicting the next token |
| text-to-vectors | Embeddings |
| close-in-meaning | Similarity of embeddings |
| waves | Sine and cosine |
| where-in-the-text | Positional encoding |
| who-looks-at-whom | Attention weights |
| query-and-key | Queries and keys |
| three-views | Computing Q, K and V |
| scores-in-a-table | The score matrix |
| why-the-root | Scaling the scores |
| shares-in-every-row | Softmax for each row |
| mix-the-values | Combining the values |
| whole-formula | The attention formula |
| no-looking-ahead | The causal mask |
| several-heads | Multi-head attention |
| side-by-side | Joining the heads |
| keep-and-correct | Residual connections |
| layer-norm | Layer norm |
| each-row-by-itself | The feed-forward network |
| one-block | The transformer block |
| shapes-all-the-way | Shapes and parameter count |
| mini-transformer | A complete transformer |
| loss-at-every-place | The loss of a language model |
| mini-transformer-writes | Generating text |
| review-attention | Review of transformers |

**Level 7**

| Id | Title |
|---|---|
| five-questions | Five questions for a formula |
| is-defined-as | Definitions in papers |
| small-letters | Subscripts and superscripts |
| bold-letters | Bold letters |
| shapes-in-papers | Shapes in papers |
| sums-over-sets | Sums over sets |
| everything-before | Notation for sequences |
| which-length | Norms |
| where-the-best-is | Argmax and argmin |
| hats-and-stars | Hats, stars and bars |
| other-ways-to-write | Equivalent notation |
| in-proportion | Proportional and approximate |
| under-the-e | Expected values in papers |
| log-likelihood | Log-likelihood |
| extra-surprise | KL divergence |
| order-matters | The order in KL divergence |
| slopes-for-theta | Gradients in papers |
| missing-lines | Missing steps in derivations |
| what-is-assumed | Assumptions |
| how-it-grows | Big O notation |
| read-the-results | Tables of results |
| read-attention | Reading the attention paper |
| read-lora | Reading LoRA |
| read-a-loss | Reading a training objective |
| memory-of-slopes | Momentum |
| memory-of-squares | Adaptive step sizes |
| fair-start | Bias correction |
| read-adam | Reading Adam |
| read-a-reward | Reading DPO |
| review-papers | Final review: diffusion |

The headings of steps follow the same rule: they name the thing. "A question and a label" becomes "Queries and keys".

## D. The texts of levels 1 to 7

| | Level 0 | Levels 1 to 7 |
|---|---|---|
| Sentences with six words or fewer | 14 % | 23 to 30 % |
| Feedback that begins a reason with "You may have" | 16 | 2452 |

Rewrite every story, question, feedback, goal, summary and symbol help in the style of Level 0 and the model lessons.

1. **Connected sentences with reasons.** Not "The short word for this is max. It is a function with two inputs."
2. **No riddles.** "“Mia” offers [2, 0, 0, −1]: a name, and early" cannot be understood. Say which number means what.
3. **No odd English**, such as "It stands there as you see it here", "the small T is no power", or "stands" where
   "is" is meant ("What stands in row 2?"). "Stand" and "stands" appear 487 times in these levels.
4. **Feedback explains this mistake with these numbers**, and then gives the next step. Leave out a reason that is only a guess.
5. **Read it aloud.** If a teacher would not say it to a student, write it again.
6. **Friendly means clear.** No praise, jokes, slogans or childish tone. The reader is an intelligent adult who never learned this.
7. **Length:** the steps of a lesson may become up to 10 % longer, because words are taught now. Its feedback becomes shorter.
   At most about 70 words on a screen. Split a crowded screen in two.
8. Close the open text points in `docs/STATE.md`, for example the hints of `corner-to-corner` 3, `no-looking-ahead` 6 and
   `long-chains` 7, and "in each large language model" in `layer-norm`.
9. The mathematics, numbers, answers and ids stay. If you find a real error, correct it, prove it, and list it in the report.

## E. Pictures that mean something

**472 of 909 question steps show only an empty number line.** Under "What does $p_\theta(\text{tea} \mid \text{I like})$ stand for?"
and "Let $y = (2x + 1)^3$. What is the slope at $x = 2$?", an empty line from 0 to 400 explains nothing. It looks like a
mistake, and it teaches the learner to ignore pictures.

Decide for each of them, in this order:

1. **A picture that carries the question:** the vectors, the matrix, the function, the tree of a calculation, the distribution, the text
   with its tokens. It never shows the answer.
2. **A number line that helps:** the learner really uses it to find the answer, mostly in Level 0.
3. **No picture.** The contract allows this for questions. The layout then looks intended, on a phone and on a laptop.

Prefer the kinds of pictures that exist. Add a new kind only if several lessons need it. After an answer, the picture may react when that explains
something, as the picture for sums of products does. Repeat `check:methods`, because a new picture can give an answer away.

## F. Lessons on a laptop

At 1366 × 768 the phone layout is only spread out:

- The picture is small, and the lower half of the screen is empty.
- In `cut-off`, step 5, the slider of the graph is cut off by the bottom bar.
- After an answer, the question slides under the top bar, while the left half is empty. The explaining picture stands in the right column.

Design it for the wide screen. The picture is large, and all its controls are visible at 1366 × 768 without scrolling. The question stays in sight with
the answer and the feedback. What explains the answer stands on the side of the picture. A step without a picture has one calm column
in the middle. Check 1024, 1366, 1440 and 1920 pixels, a tablet in both directions, and a window with a small height.

## G. Faults seen in the app

1. From about 1000 pixels, the sky is repeated as a mirror image, and one can see faces in it. Make a wide sky.
2. "Next lesson" after a lesson goes to the first unfinished lesson of the course. Whoever finishes a lesson of Level 6 is sent
   to "Adding on the number line". It should be the next unfinished lesson after this one, in the course or in the goal. Today keeps its rule.
3. On a phone, this button breaks "Next lesson" into two lines and cuts off the title. Put the title below it.
4. In Settings, "Automatic" and "No motion" touch the edges of their buttons at 412 pixels.
5. The app believes the browser when it says that there is no connection (`content.ts`, `offline.ts`, `LessonLoader.tsx`). Always try, with a
   time limit, and decide by the result.
6. The buttons for symbols end with " ?", as in "brackets ?". Find a clean form.
7. Then look at every page and state in `docs/SCREENS.md` at 320, 412, 768, 1366 and 1920 pixels, light and dark, as a stranger with a sharp eye. Fix whatever
   looks unfinished: spacing, alignment, cut text, contrast, empty areas, unclear labels, two words for one thing.

The formula on Today, the creature, the colours of the levels and the instruments of the Lab stay as they are.

## H. Trust and sharing

Small, and expected of a professional public app:

1. **Report a mistake.** A quiet link in each lesson step, and one in Settings. It opens a new issue on GitHub, already filled in with the lesson, the
   step and the version. Nothing is sent before the person sends it.
2. **Version and date** of the app in Settings.
3. **Share preview:** title, description and a picture of 1200 × 630 with the formula, so that the link looks good in chats and on social media.
4. **Install data:** screenshots for phone and laptop, and shortcuts to Continue, Practice and Lab.

## I. iPhone

Nobody has an iPhone for tests. GitHub has macOS runners with the iOS Simulator, and they are free for a public repository. With limited effort, open
the app there in Safari: first visit, a lesson, the Lab, the download, the light and dark theme, and take pictures. Fix what is broken. If it cannot be
automated, write down why. A simulator is not an iPhone: always say so, also in the README.

## J. The last attack

After all levels are done, fresh reviewers judge the whole, not only the changes:

1. **Beginners** read each level in order, with only the words taught before. They say where they were lost, bored or felt stupid.
2. **A reader of papers** knows only `docs/WORDS.md`. They open the eight papers of `docs/PAPER-NOTATION.md` and list each word and sign of the main
   method section that the course does not teach. Teach it if a small change is enough, or list it as out of scope.
3. **A mathematician and an AI researcher** look for anything false, too strong or without its condition.
4. **An editor** reads one lesson of each unit in a row and marks where the voice changes.
5. **An art director** sees every page and 40 random steps, on a phone and on a laptop: "Would a well-known company publish this?"
6. **An accessibility reviewer** checks the new layouts, titles and descriptions.

Fix every Critical, High and Medium finding, and repeat until they find nothing serious. All of them are AI: never write that a person has tested it.

## What must not change

- Lesson, step and symbol ids, numbers and answers. New steps get new ids. Afterwards run `make-glass.ts`.
- Saved progress and backups. A finished lesson stays finished, also when it gets a new step. Test the update from the version that is online now.
- No account, tracking, coins, lives or locked lessons. No runtime request to another host.
- Everything is original text. Nothing is copied or closely paraphrased from a book, course or website.
- Never push with force. Never publish in this stage.

## The end

1. All rows of the lesson gate are done for every changed lesson, with 0 missing reviews. The full check, Lean and all browser tests in three browsers pass on GitHub
   for the last commit.
2. Write `docs/FINAL-REVIEW.md`: one lesson of each level, old and new side by side, and the ten most important decisions.
3. Open the pull request to `main`. **Do not merge it and do not publish.**
4. Report, on one page: what changed, the measurements of parts B, D and E before and after, what the reviewers found, the size of the app, what is still
   weak, and how the user can look at it on the phone. Then stop.
