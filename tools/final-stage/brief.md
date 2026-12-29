# Instructions for writing one unit

You rewrite every text of one unit of AI Math Quest, a free offline course that takes an adult beginner from zero mathematics to AI research papers. Think like a great teacher, a
strict editor and a senior designer. A strict editor and three fresh reviewers will read every word after you, so do not deliver the first version that is only acceptable.

Project: the root of this repository (run every command there). Node: if `node -v` is below 24, put `$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin` first on PATH.
Scratch folder: `tools/final-stage` (called S below). Write your files into `S/w/`.

## Read first, completely

1. `docs/WRITING-STYLE.md`: "In lessons" and "The model lessons". This is how you write.
2. `docs/FINAL-STAGE.md`: the parts B, D and E and "What must not change". This is the order of the user, and it wins.
3. `docs/LESSON-STANDARD.md`: "Rules".
4. `docs/WORDS.md`: the introduction, and the tables up to the level of your unit. The third column says which lesson teaches a word. **Words of Level 0** and of all lessons before are known and used. Nicknames
   (last two columns) are gone. A word of a later lesson is not used before that lesson, not even in a feedback.
5. The three model lessons, as text: `npm run -s texts -- export S/w/<unit>-model.txt keep-the-balance rows-meet-columns three-views` (only those not above your level are known to your learner).
6. Your lessons: `npm run -s texts -- export S/w/<unit>.txt <slug> <slug> ...`, and the JSON files in `src/content/lessons/*/<slug>.json` for the pictures, answers and formulas. The export also has the
   summary of the lesson for the Library and the help for the symbols that it teaches: rewrite them too.
7. The lesson before the first one of your unit and the lesson after the last one, only to know what the learner has just read and will read.

## What you write

- **Every text**: headings of steps, stories, questions, choices, feedback, `whyCorrect`, goals, summary, the last page (`aiApplications`), symbol help, the summary in the Library, labels in pictures, and descriptions
  of pictures. Titles (`metadata.title` and the title of the section) are final: do not change them. `metadata.summary` is one sentence that says what the lesson teaches, in words that a newcomer understands, because it is
  read in the list before the lesson.
- **What stays**: ids, numbers, formulas, answers, which choice is right, the order of the steps. If you find a real error in the mathematics or an answer that the new text no longer fits, do not change it silently:
  report it.
- **New words**: each word that `docs/WORDS.md` lists for one of your lessons is explained in the body of a story step, first the thing, then the name in bold: `**word**`, exactly in the form of the table (a plural "s" or a capital at
  the start is fine). Nothing else is bold. At most one new word on a screen. If a lesson must teach a word and no story has room, give the job to the story where the idea first appears.
- **Length** (measured, see below): the steps of each lesson at most about 10 % longer than now, the feedback shorter than now. At most about 70 words in one story, a formula counts as one word. Cut what the picture already
  shows. A short text is not a row of short sentences: connect them with because, so, if, which.
- `misconception`: leave the text empty (`...misconception<TAB>` and nothing). What matters goes into the explanation. Exception: none.
- Feedback for each wrong answer: calculate it. "If you ..., you get ..." only when the slip gives exactly this number, otherwise say what this answer is or why it cannot be right. The hint is one small next step.
- Texts about pictures ("Tap the plus", "Move the dot") must fit what the picture really does. A picture with `"interactive": true` has buttons and can be dragged.
- `altText`: the same information as the picture, in words that are already taught, without the answer. Someone who cannot see must be able to answer the question from it.
- The model in level 6 (Mia, Tom, calls, helps) was made by hand: say what a number means when you use it.
- Do not write: "stands" for "is", "just", "simply", "easy", "obviously", "of course", praise, riddles, rhetorical headings, headings as questions, "You may have", "Think of it as magic", "learns" for a formula that nobody trained. No "not this, but that" where "that"
  is enough. British spelling as in the rest of the app (colour, metre), "calculate" and not "work out" from now on.

## Pictures (part E)

Look at every step, above all the questions. Many questions have an empty number line, which explains nothing. For each one choose, in this order: a picture that carries the question (the vectors, the matrix, the function, the distribution, the tokens)
and never shows the answer; a number line that the learner really uses; or none. "None" is a good choice for most questions that only need the text. Keep good pictures. Stories need a picture that shows what the text says; replace a picture
that does not. Write one line for each change into `S/w/<unit>.pics`, in the format that the top of `S/pics.py` explains, and run `python3 S/pics.py S/w/<unit>.pics`. Labels in pictures are short. Rules and limits of the kinds: `docs/PICTURES.md`.
Axes: at most ten boxes, true to scale, all marks inside the range.

## How you work

1. Write `S/w/<unit>.new.txt` in the format of the export: `where<TAB>text`, with the `@` line of the file above it, paragraphs joined with ` || `. Only lines that change are needed. Write it with a quoted heredoc or the Write tool, so that
   `$` and `\` survive.
2. `npm run -s texts -- apply S/w/<unit>.new.txt`, then the pictures.
3. `python3 S/len.py <slugs>` shows the length against the old version. `npm run -s validate:content` checks everything (other writers work on other units at the same time: ignore errors in files that are not yours). In your lessons there
   must be no error, and each word of WORDS.md must be bold in its lesson: `grep -o '\*\*[^*]*\*\*' <file>`.
4. **Read the whole result again from the start, as three people**: a beginner who hates feeling stupid (is every word known here? does every sentence follow from the one before?), a mathematician (is every sentence true, with its
   condition? is every number in the feedback right?), and an editor who reads aloud (would a teacher say this? can a sentence go?). Rewrite what fails. Then check again.

Edit only the lessons of your unit, their summaries in `src/content/book/`, and the symbol files in the export. Several writers share these folders: only use the two tools above to change files, never write a whole file yourself, never run `git checkout`, `git stash`,
`git add` or `git commit`, and start no server, build or browser.

## Your report

At most 250 words: the length of each lesson (output of len.py), steps that you think should be split or need a new picture kind, errors in the mathematics or in questions that you found, and words that you could not teach where WORDS.md wants it.
Do not repeat the texts.

## Words that the finished units have chosen (use the same)

- The x-axis and the y-axis (taught in `two-directions`). A line rises, falls or is horizontal. A graph crosses an axis. A point is on a graph; the height of a graph at $x = 2$.
- substitute $3$ for $x$; the output for the input $3$; "the equation of the line"; "the first coordinate", "the change in $y$".
- Below a function picture the app itself writes "Input 3, output 5". A dot is a drawn point; a ball is a point that can be moved.
- Prices in euros, sizes and other made-up numbers have a unit, and the text says that they are made up.

- **New: names for rows and columns in `matrix-grid`.** If a row or a column stands for something (a word, a day, rain or dry, person or film), the picture writes this name next to it: `rows clouds, clear ; columns rain, dry` in `pics.py`. The label above the matrix is
  then empty, or says what the numbers are ("days"). Never put several names into one label ("rain, dry"), and never let the learner match names to rows from the text alone, unless this is what the question asks. On a small phone there is room for about
  three columns with short names. Lists that stand below each other take the `columns` of the first one.
- Vectors and matrices: a vector has **entries** (not places, numbers or components); the number of entries is its dimension; $x_i$ is "the entry of $x$ with the index $i$"; the small letter is a subscript. A single number that multiplies a vector is a scalar.
  The dot product multiplies the entries with the same index and adds the products. The norm is the length of a vector. A matrix has a shape, "two by three", rows first; $a_{ij}$ is the entry in row $i$ and column $j$. In a weight matrix each row holds the weights of one
  neuron. For $AB$, the inner numbers must be equal. "The matrix product" is the result. "In the opposite direction", "it points in the same direction".
- A score says how well two vectors match. In attention, a word "takes in" more or less from another word.
- The first transformer is from 2017; most chatbots are transformers.

## Added on 29 December, valid for all units

- Write "usually" where "in most cases" is meant. "Mostly" can be read as "for the larger part" ("the loss is mostly an average"), so use it only for that.
- Colours in pictures: the first group or arrow is red, the second blue, the third green, the fourth violet. All bars and filled parts of a chart are red. Never name a thing "blue" that the picture draws in red: choose another word, or things without a colour.
- Narrow phones: a column name has room for about six letters (or `$x{=}0$`), a row name for about five, a circle of `neural-network` for four or five letters, and a label of `function-machine` for about eight characters ("$-\ 12$" for "minus 12").
  A negative number in a circle is written `$-6$`, so that it gets a real minus sign. Three columns with names fit, four often do not.
- "the current value", "at the current weights", not "present". "The right answer" is used until `prediction` (Level 5) teaches **target**; from there on it is "the target".
- Words of Level 4, all finished: slope between two points, tangent, limit, derivative, power rule, constant, a constant factor stays, sum rule, composition of two functions, the inner and the outer function, chain rule, all values first and then all
  slopes, vanishing gradient, partial derivative ("partial f, partial x"), paths (multiply along a path, add where paths meet), product rule, forward pass, backward pass, backpropagation, "a slope arrives at a", gradient, minimum, local minimum, saddle point.
  The bias $b$, the target $t$, the error is the prediction minus the target.
- Goals (`objectives`) must each be practised by a question of the lesson. If one is not, propose a new question in your report, with its choices and feedback.

## Added for Levels 6 and 7: what the learner knows from Level 5

- model, prediction $\hat{y}$, target $y$, error = prediction minus target, loss function, mean squared error, parameter, $\theta$ (all parameters as one vector), architecture (the way in which a model calculates), $f_\theta(x)$ and $p_\theta(\text{milk} \mid \text{The cat drinks})$,
  gradient descent, minimum, learning rate $\eta$, hyperparameter, update, training step (gradient + update), batch, epoch, stochastic gradient descent, sigmoid, activation function, hidden layer, "the slope that arrives" (never "signal" or "gate"),
  softmax, logits, temperature, one-hot vector, cross-entropy, "the prediction minus the target" as the slope of the loss for each logit.
- After Level 5 a "chance" is a probability, a "share" is a probability or a weight, "the largest score" is the largest logit where the numbers go into softmax at the end of a model. Never "work out", "walk back", "real word" (say "the word that really comes next" or "the target"),
  "moves" for updates.
- Before you write: for every story ask "what does the learner need to see here?" and check that the picture shows exactly this. Tables need names for rows and columns if a row or a column belongs to a word.
- The steps of a lesson may grow by 10 %, not more. If the lesson is already long, cut a sentence that repeats the picture.

## Added for Level 7: what the learner knows from Level 6

- token, token number, vocabulary, language model, context, embedding, the embedding matrix $E$, dimension $d$, sine and cosine as waves, positional encoding, $X$ (one row for each token), attention, attention weights ($\alpha_{ij}$: token $i$ looks at token $j$), "takes in
  information from", query, key, value, $Q$, $K$, $V$, $W^Q$, projection, attention score, $QK^{\top}$, $d_k$, $\operatorname{softmax}\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V$, causal mask, attention head, concatenation, residual connection, layer norm, feed-forward network,
  transformer block, autoregressive. The small model has 146 parameters (144 weights and 2 biases), so say "parameters" and not "weights" for 146.
- Level 7 teaches how to read papers. The learner has the mathematics already: each lesson shows a habit of papers, and the same thing in the words and signs that the learner knows. A quoted formula is compared with `docs/PAPER-NOTATION.md`: never change what a paper writes, and never change `paper`, `lines`
  or `letters` of a quoted equation except the plain words in `meaning`.
- Tables whose rows or columns belong to something (a model, a method, a word) have names for them in the picture. At 320 px there is room for about three columns with short names.
- `tools/final-stage/show.py <slug ...>` prints all texts and pictures of finished lessons in a short form. Run every script from the root of the repository.
