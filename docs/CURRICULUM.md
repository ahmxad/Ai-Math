# Curriculum map

The plan of the whole course: one row per lesson, in teaching order. Every lesson needs all the lessons
above it, so nothing is used before its row. Each has at most one new symbol, with a Symbol Decoder entry.
The rules for a lesson are in [LESSON-STANDARD.md](LESSON-STANDARD.md).

**What the learner brings:** counting, and adding and subtracting small whole numbers in the head. Nothing
else: not the number line, not the word "equation".

**Where it leads:** the learner reads the attention formula, a loss with an expected value, and an update
rule, from real papers. An idea is in the course only if one of those needs it, or if most
papers use it, such as cosine similarity.

**Values of $e^x$, logarithms and roots** are never asked from memory. The step shows a small table or a graph
with rounded values, and says that a calculator gives them.

**A sign with a second meaning** ($\sigma$, $\cdot$, $\times$, $\lvert\ \rvert$, $\mid$, $d$, $\alpha$, $B$, the hat, brackets after a
letter) gets one sentence in the later lesson that names both meanings, and the Symbol Decoder explains both.

A level is one unit. Its last lesson is a mixed review: only questions, in mixed order, also about
earlier levels.

## Level 0. Numbers (`unit.numbers`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `steps-to-the-right` | A number is a place on a line. Adding is moving right | $+$ | Picture brightness is a number |
| `same-number` | Both sides are the same number, whatever is written on them | $=$ | A program checks its result against the right one |
| `steps-to-the-left` | Taking away is moving left, also past zero. Numbers below zero | $-$ | A weight below zero counts against |
| `smaller-or-larger` | Further left is smaller, also below zero. $<$ and its mirror $>$ | $<$ | The largest score wins |
| `groups` | Repeated adding | $\cdot$ | Counting the weights of a layer |
| `brackets-first` | What belongs together: brackets, then times, then plus | $(\ )$ | Weigh first, then add up |
| `below-zero-sums` | Adding and taking away numbers below zero |  | Scores for and against add up |
| `turn-around` | Multiplying numbers below zero. Two turns cancel |  | A negative weight on a negative input counts for |
| `equal-parts` | A fraction: parts of one whole, and one place on the line | $\frac{3}{4}$ | A share of attention |
| `same-place` | Different fractions for one place | | Shares are compared in equal parts |
| `add-the-parts` | Adding and taking away fractions: first make equal parts |  | Shares add up to the whole |
| `sharing` | The fraction bar also divides. Never by zero | | An average shares a total equally |
| `part-of` | Times a fraction: one quarter of 8, and half of a quarter |  | A small part of a correction |
| `after-the-point` | Decimals: tenths and hundredths | $0.1$ | Weights are stored as decimals |
| `decimal-sums` | Adding and taking away decimals |  | Updating a weight |
| `decimal-times` | Multiplying decimals |  | A learning rate times a slope |
| `how-often-it-fits` | Dividing by a fraction or a decimal |  | The temperature of a chatbot |
| `close-enough` | Rounding: near enough, and how near | $\approx$ | Results in papers are rounded |
| `powers` | Repeated multiplying | $2^3$ | Memory sizes are powers of 2 |
| `power-moves` | Same base: multiply by adding the exponents |  | Counting combinations |
| `power-zero-and-below` | Power 0 is 1. A power below zero divides |  | Very small steps and chances |
| `very-big-very-small` | Powers of ten for huge and tiny numbers | $\times 10^{n}$ | Billions of weights, a learning rate of 0.0001 |
| `root` | Which number times itself gives this? | $\sqrt{\ }$ | Attention divides by a root |
| `at-most` | Smaller or equal, larger or equal | $\le$ | Limits in a formula |
| `review-numbers` | Mixed review | | |

## Level 1. Functions (`unit.functions`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `a-letter-for-a-number` | A letter holds a place for a number | $x$ | An input that changes |
| `short-writing` | $2x$ is $2 \cdot x$. Put a number in the place of a letter | | A formula runs with new inputs |
| `keep-the-balance` | Find the number: do the same on both sides | | Working back from a result |
| `open-the-brackets` | $a(b + c) = ab + ac$ | | The same result with less work |
| `two-directions` | A point has two numbers | $(x, y)$ | Plotting data |
| `machine` | A function: one input gives one output | $f(x)$ | A model is one big function |
| `straight-line` | The graph of a function. $y = 2x + 1$ | | The simplest prediction |
| `how-steep` | Slope: climb for one step right. Start height | $\Delta$ | How strongly an input counts |
| `weight-and-bias` | $wx + b$: two numbers that shape a line | $w$ | One artificial neuron, before its bend |
| `curves` | $x^2$ and its valley | | Errors are often squared |
| `distance-from-zero` | How far, without the direction | $\lvert x \rvert$ | How wrong, in either direction |
| `cut-off` | The larger of two. A line with a bend | $\max$ | ReLU |
| `doubling` | $2^x$ grows by a factor in each step | | Growth of computing in training |
| `the-number-e` | The base that AI uses. $e^x$ is always above zero | $e$ | Softmax makes scores positive |
| `which-power` | The logarithm asks for the exponent. Base 2 first | $\log$ | Counting yes-or-no questions |
| `natural-log` | Base $e$, the $\log$ of AI papers. Below zero for numbers between 0 and 1. It undoes $e^x$ |  | Loss is measured with it |
| `times-becomes-plus` | $\log(ab) = \log a + \log b$, for numbers above zero |  | Many small chances without rounding to zero |
| `divide-becomes-minus` | $\log\frac{a}{b} = \log a - \log b$ |  | Comparing two models |
| `chain-of-machines` | $f(g(x))$: the output of one is the input of the next | | Layers |
| `review-functions` | Mixed review | | |

## Level 2. Vectors and matrices (`unit.vectors`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `arrow-and-list` | A list of numbers is an arrow | $[3, 1]$ | A word as a list |
| `one-of-many` | Number the entries | $x_i$ | Naming one of thousands of inputs |
| `trip-after-trip` | Add vectors entry by entry | | Word and position are added |
| `longer-and-shorter` | A number times a vector | | The size of an update |
| `add-them-all` | A short way to write a long sum | $\sum$ | The weighted sum in a layer |
| `matching-score` | Dot product: multiply and add up | $u \cdot v$ | How well two lists match |
| `same-way-or-not` | Above zero, zero, below zero | | Related and unrelated |
| `corner-to-corner` | In a square corner: $a^2 + b^2 = c^2$ |  | How far apart two points are |
| `length` | The length of an arrow | $\lVert v \rVert$ | Making vectors comparable |
| `direction-only` | Cosine similarity: the score without the lengths. $\cos$ is only a name here | $\cos$ | Search by meaning |
| `table-of-numbers` | Matrix, rows, columns | $W$ | The weights of a layer |
| `shape` | Rows times columns: the shape of a table | $m \times n$ | The first thing to check in code |
| `row-and-column` | One entry of a matrix | $a_{ij}$ | How much word i looks at word j |
| `rows-meet-vector` | Matrix times vector: one score for each row | | A layer without its bend |
| `rows-meet-columns` | Matrix times matrix: every row meets every column |  | Many inputs at once |
| `which-shapes-fit` | The inner numbers must agree. The order matters |  | Most errors in AI code |
| `changes-nothing` | The identity matrix gives back what it meets | $I$ | A layer that starts by passing everything on |
| `turn-the-table` | Rows become columns. A list as a row or a column, $u^{\top} v$ | $A^{\top}$ | $QK^{\top}$ |
| `one-of-a-set` | A set, and what belongs to it | $\in$ | All words of a language model |
| `where-it-lives` | $\mathbb{R}^3$ and $\mathbb{R}^{2 \times 3}$: lists and tables of real numbers | $\mathbb{R}^n$ | Shapes in papers |
| `review-vectors` | Mixed review | | |

## Level 3. Probability (`unit.chance`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `chance` | A number from 0 to 1. Percent | $P$ | Chance of the next word |
| `shares-of-one` | A distribution: all outcomes together make 1 | $p(x)$ | A choice over all words |
| `both-happen` | Independent events: multiply the chances |  | Drawing several times |
| `when-we-know` | Chance when something is known | $\mid$ | The next word, given the text |
| `word-after-word` | Not independent: multiply each chance, given what came before | $\prod$ | The chance of a sentence |
| `turn-it-around` | Bayes’ rule: from $P(B \mid A)$ to $P(A \mid B)$ | | A spam filter |
| `drawing` | Drawing from a distribution | $\sim$ | Why answers differ each time |
| `balance-point` | The mean of data | $\mu$ | Centring data |
| `what-to-expect` | The mean of a distribution | $\mathbb{E}$ | Average loss |
| `spread` | Variance: the mean squared distance from the mean | $\sigma^2$ | How different the numbers in a layer are |
| `spreads-add` | Add independent numbers, and their variances add |  | Why scores spread wider with more entries |
| `typical-distance` | Standard deviation: the root of the variance | $\sigma$ | The usual size of a difference |
| `same-scale` | Rescaling to mean 0 and standard deviation 1 | $z$ | Layer norm |
| `bell` | The normal distribution. For numbers on a line, chance is an area under the curve | $\mathcal{N}$ | Starting weights, noise |
| `surprise` | $-\log p$: rare is surprising | | The loss of one word |
| `review-chance` | Mixed review | | |

## Level 4. Calculus (`unit.change`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `slope-between` | The slope between two points of a curve | | How a loss reacts |
| `slope-at-a-place` | Zoom in: the curve becomes a line | | The exact direction of a change |
| `closer-and-closer` | What the slopes come close to: the limit | $\lim$ | The slope at one weight |
| `derivative` | A function that gives the slope everywhere | $\frac{dy}{dx}$ | What training computes |
| `power-rule` | $x^n$ has slope $n x^{n-1}$. The short way to write it | $f'(x)$ | Slope of a squared error |
| `moved-and-stretched` | A number added changes no slope, a factor stays | | Halving a loss halves its slopes |
| `slopes-add` | The slope of a sum is the sum of the slopes | | Many losses add up |
| `its-own-slope` | $e^x$ is its own slope | | Softmax and sigmoid |
| `slope-of-the-log` | $\log x$ (base $e$) has slope $\frac{1}{x}$, for $x$ above zero | | Why bad guesses are corrected strongly |
| `slopes-multiply` | A small change goes through a chain of machines | | How a weight reaches the loss |
| `chain-rule` | $f'(g(x)) \cdot g'(x)$ | | Slope of a squared error |
| `long-chains` | Three and more steps, with names for the numbers in between | | Deep networks |
| `one-at-a-time` | Several inputs, only one moves | $\partial$ | One weight among many |
| `slope-for-a-weight` | The squared error of one prediction, for the weight and for the bias | | Who gets corrected, and how much |
| `two-paths` | One number acts along two paths: add the slopes | | A weight that is used many times |
| `both-factors-move` | The slope of a product | | A share times a value |
| `backwards` | Two layers, worked out from the end | | The backward half of training |
| `gradient` | All slopes as one vector | $\nabla$ | One slope for each weight |
| `steepest-way` | The gradient points the steepest way up | | Training moves the opposite way |
| `lowest-place` | Slope 0: a valley, a top, or a flat step | | Where training slows down |
| `all-slopes-zero` | Several inputs: the gradient is zero. Saddles | | What training looks for |
| `review-change` | Mixed review | | |

## Level 5. How models learn (`unit.learning`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `prediction` | A model with its numbers. The prediction | $\hat{y}$ | Predict a price |
| `how-wrong` | Loss: the mean squared error | $L$ | The one number training lowers |
| `all-the-weights` | One name for all numbers of a model | $\theta$ | Billions of them |
| `model-with-its-weights` | A function that depends on its weights: $f_\theta$, $p_\theta$ | $f_\theta$ | A language model is $p_\theta$ |
| `downhill` | Gradient descent: the rule for one move, with a fixed 0.1 | $\leftarrow$ | Training |
| `size-of-the-move` | The learning rate: too small, good, too big | $\eta$ | The first setting to choose |
| `now-and-next` | Numbering the moves: $\theta_{t+1} = \theta_t - \eta \nabla L$ | $\theta_t$ | How papers write an update |
| `a-few-at-a-time` | Batches: a rough gradient is good enough | $\mathcal{B}$ | How large data sets are used |
| `squash` | The sigmoid: any score becomes a chance | $\sigma(x)$ | Yes or no answers |
| `why-a-bend` | Without a bend, two layers are one | | Why networks need ReLU |
| `small-network` | A whole network by hand, forward | $h$ | Hidden layers |
| `small-network-back` | The same network, backward. The slope of ReLU is 0 or 1 |  | One training step by hand |
| `scores-to-shares` | Softmax | $\operatorname{softmax}$ | The last layer of a chatbot |
| `sharper-or-flatter` | Larger differences between the scores make softmax sharper; the temperature | $T$ | Careful or varied answers. Why attention divides its scores |
| `right-answer-as-list` | One-hot vectors | | The target of training |
| `cross-entropy` | Loss: the surprise about the right answer | $H(y, p)$ | The loss of language models |
| `prediction-minus-truth` | The gradient of softmax with cross-entropy | | The first step backwards |
| `review-learning` | Mixed review | | |

## Level 6. Transformers (`unit.attention`)

One mini transformer runs through the whole level. Each lesson adds one part. Why it is built this way: [DECISIONS.md](DECISIONS.md).

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `pieces-of-text` | Tokens, the vocabulary, and the small language of the model |  | The first thing a chatbot does with a text |
| `next-word` | A chance for each token to come next, again and again |  | How a chatbot writes |
| `text-to-vectors` | A table that gives each token its vector | $d$ | The input of a language model |
| `close-in-meaning` | Compare all tokens with dot products and the cosine | $E$ | Words that are used alike |
| `waves` | Sine and cosine as waves, fast and slow. Only what the formula for the places needs | $\sin$ | A pattern of heights for each place |
| `where-in-the-text` | A vector for each place, added to the token. The formula of the first transformer | $X$ | Why order counts |
| `who-looks-at-whom` | A token collects from other tokens, by shares | $\alpha_{ij}$ | What attention is for |
| `query-and-key` | What I look for, what I offer | $Q$ | How a token finds what it needs |
| `three-views` | One row, three tables of weights: $Q = XW^Q$. A raised letter can be a label | $W^Q$ | What attention learns |
| `scores-in-a-table` | $QK^{\top}$: every score at once | $K$ | Why long texts are expensive |
| `why-the-root` | More entries spread the scores wider, and softmax gets too sharp. Divide by the root | $d_k$ | Why training starts well |
| `shares-in-every-row` | Softmax acts on each row by itself |  |  |
| `mix-the-values` | Shares times values | $V$ | What attention hands over |
| `whole-formula` | $\operatorname{softmax}(QK^{\top}/\sqrt{d_k})V$ with numbers | $\operatorname{Attention}$ | The best-known formula of the field |
| `no-looking-ahead` | The mask | $-\infty$ | Training on whole texts at once |
| `several-heads` | Several questions at once, each with its own tables |  |  |
| `side-by-side` | The results next to each other, then mixed by $W^O$ | $\operatorname{Concat}$ |  |
| `keep-and-correct` | Residual connection: keep the input, add a correction |  | Why deep models can learn |
| `layer-norm` | Rescale each row, then stretch and shift. A tiny number avoids dividing by zero | $\epsilon$ |  |
| `each-row-by-itself` | The feed-forward layer: a small network for each row | $\operatorname{FFN}$ | Where most weights of many models are |
| `one-block` | All parts in order. Stack them. Newer models put the norm first |  |  |
| `shapes-all-the-way` | The shape of every table, and all 146 weights |  |  |
| `mini-transformer` | From text to chances |  |  |
| `loss-at-every-place` | Each row predicts its next token. The loss is the mean surprise |  | How language models are trained |
| `mini-transformer-writes` | From chances to the next token, and again. When to stop |  |  |
| `review-attention` | Mixed review |  |  |

## Level 7. Reading papers (`unit.papers`)

Planned from the notation of eight papers, see [PAPER-NOTATION.md](PAPER-NOTATION.md). The method of the first lesson
comes back in every lesson: find what the letters mean, check the shapes, say it in words, try small numbers, ask what it is for.

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| `five-questions` | A method for any formula, tried on one the learner knows | | Reading a paper |
| `is-defined-as` | “Let”, “where”, “denotes”: the sentence around a formula says what the letters mean | $\coloneqq$ | Loss of a batch |
| `small-letters` | Place, power, label, time, number of an example: five jobs for a small letter | $x^{(i)}$ | Training data |
| `bold-letters` | Bold for lists and tables, thin for one number | $\mathbf{x}$ | A layer in a paper |
| `shapes-in-papers` | Shapes out of a sentence, and which product can exist | | Two thin tables |
| `sums-over-sets` | A sum over a set, two sums in a row, the size of a set | $\lvert S \rvert$ | Mean loss of a batch |
| `everything-before` | All tokens before place $t$ | $x_{<t}$ | What a language model may see |
| `which-length` | The squared length, and the small 2 | $\lVert x \rVert_2$ | Error of a predicted list |
| `where-the-best-is` | The input that gives the most or the least, not the value | $\arg\max$ | Picking a token. Picking weights |
| `hats-and-stars` | Marks on a letter: best, guessed, corrected, mean | $\theta^*$ | Best weights |
| `other-ways-to-write` | The same thing in other signs | $\exp$ | Softmax in papers |
| `in-proportion` | The same up to a fixed factor, and “about” | $\propto$ | Loss and size of a model |
| `under-the-e` | What is drawn stands below the E. A mean of a batch is a guess for it | | Goals in papers |
| `log-likelihood` | One number for how well a model fits all data | | Training a language model |
| `extra-surprise` | The extra surprise from using the wrong distribution | $D_{\mathrm{KL}}$ | Learning from a larger model |
| `order-matters` | Swapping the two changes it, so it is no distance | | Which model is held near which |
| `slopes-for-theta` | Which letters change, and which stay fixed | $\nabla_\theta$ | Freezing part of a model |
| `missing-lines` | What to write between two lines of a paper | | From product to sum of logs |
| `what-is-assumed` | “Assume”, “independent”, “for large $n$” | | Why attention divides by $\sqrt{d_k}$ |
| `how-it-grows` | Cost when the input grows | $O$ | Why long texts are expensive |
| `read-the-results` | Mean, $\pm$, and what a table does not show | $\pm$ | Comparing models |
| `read-attention` | Guided reading: “Attention Is All You Need”, equation (1) | | |
| `read-lora` | Guided reading: “LoRA”, equation (3). A big change as a product of two thin tables | $\ll$ | |
| `read-a-loss` | Guided reading: “LoRA”, equation (1). The goal of a language model | $\Phi$ | |
| `memory-of-slopes` | A moving average: mostly the old value, a bit of the new | $\beta$ | Smoother moves |
| `memory-of-squares` | The same for squares, place by place | $\odot$ | Each weight gets its own move |
| `fair-start` | A memory that starts at 0 is corrected |  | The first moves of a training |
| `read-adam` | Guided reading: “Adam”, algorithm 1 | | |
| `read-a-reward` | Guided reading: “Direct Preference Optimization”, equation (3) | $\pi_\theta$ | |
| `review-papers` | Final review: an equation from “Denoising Diffusion Probabilistic Models” that the course never showed. Help only on request | | |
