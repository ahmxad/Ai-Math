# Curriculum map

The whole course: one row per lesson, in teaching order, with its title in the app and its id. Nothing is used before its row.
What each lesson really rests on is in `src/content/course-map.json`, as `needs`. Each has at most one new symbol, with a Symbol Decoder entry.
The rules for a lesson are in [LESSONS.md](LESSONS.md).

**What the learner brings:** counting, and adding and subtracting small whole numbers in the head. Nothing
else: not the number line, not the word "equation".

**Where it leads:** the learner reads the attention formula, a loss with an expected value, and an update
rule, from real papers. An idea is in the course only if one of those needs it, or if most
papers use it, such as cosine similarity.

**Values of $e^x$, logarithms and roots** are never asked from memory. The step shows a small table or a graph
with rounded values, and says that a calculator gives them.

**A sign with a second meaning** ($\sigma$, $\cdot$, $\times$, $\lvert\ \rvert$, $\mid$, $d$, $\alpha$, $B$, the hat, brackets after a
letter) gets one sentence in the later lesson that names both meanings, and the Symbol Decoder explains both.

In the files, a level is called `unit`, and a unit inside a level `part`. The last lesson of a level is a mixed review: almost only questions, in mixed order, also about
earlier levels.

## Level 0. Numbers (`unit.numbers`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Adding on the number line, `steps-to-the-right` | A number is a place on a line. Adding is moving right | $+$ | Picture brightness is a number |
| The equals sign, `same-number` | Both sides are the same number, whatever is written on them | $=$ | A program checks its result against the right one |
| Subtraction and negative numbers, `steps-to-the-left` | Taking away is moving left, also past zero. Numbers below zero | $-$ | A weight below zero counts against |
| Comparing numbers, `smaller-or-larger` | Further left is smaller, also below zero. $<$ and its mirror $>$ | $<$ | The largest score wins |
| Multiplication, `groups` | Repeated adding | $\cdot$ | Counting the weights of a layer |
| Order of operations, `brackets-first` | What belongs together: brackets, then times, then plus | $(\ )$ | Weigh first, then add up |
| Adding and subtracting negative numbers, `below-zero-sums` | Adding and subtracting numbers below zero |  | Scores for and against add up |
| Multiplying negative numbers, `turn-around` | Multiplying numbers below zero. Two turns cancel |  | A negative weight on a negative input counts for |
| Fractions, `equal-parts` | A fraction: parts of one whole, and one place on the line | $\frac{3}{4}$ | A share of attention |
| Equal fractions, `same-place` | Different fractions for one place | | Shares are compared in equal parts |
| Adding and subtracting fractions, `add-the-parts` | Adding and subtracting fractions: first make equal parts |  | Shares add up to the whole |
| Division, `sharing` | The fraction bar also divides. Never by zero | | An average shares a total equally |
| Multiplying fractions, `part-of` | Times a fraction: one quarter of 8, and half of a quarter |  | A small part of a correction |
| Decimals, `after-the-point` | Decimals: tenths and hundredths | $0.1$ | Weights are stored as decimals |
| Adding and subtracting decimals, `decimal-sums` | Adding and subtracting decimals |  | Updating a weight |
| Multiplying decimals, `decimal-times` | Multiplying decimals |  | A learning rate times a slope |
| Dividing by fractions and decimals, `how-often-it-fits` | Dividing by a fraction or a decimal |  | The temperature of a chatbot |
| Rounding, `close-enough` | Rounding: near enough, and how near | $\approx$ | Results in papers are rounded |
| Powers, `powers` | Repeated multiplying | $2^3$ | Memory sizes are powers of 2 |
| Multiplying and dividing powers, `power-moves` | Same base: multiply by adding the exponents |  | Counting combinations |
| Zero and negative numbers in powers, `power-zero-and-below` | Power 0 is 1. A power below zero divides |  | Very small steps and chances |
| Very large and very small numbers, `very-big-very-small` | Powers of ten for huge and tiny numbers | $\times 10^{n}$ | Billions of weights, a learning rate of 0.0001 |
| Square roots, `root` | Which number times itself gives this? | $\sqrt{\ }$ | Attention divides by a root |
| At most and at least, `at-most` | Smaller or equal, larger or equal | $\le$ | Limits in a formula |
| Review of numbers, `review-numbers` | Mixed review | | |

## Level 1. Functions (`unit.functions`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Variables, `a-letter-for-a-number` | A letter holds a place for a number | $x$ | An input that changes |
| Algebraic expressions, `short-writing` | $2x$ is $2 \cdot x$. Put a number in the place of a letter | | A formula runs with new inputs |
| Solving equations, `keep-the-balance` | Find the number: do the same on both sides | | Working back from a result |
| Expanding brackets, `open-the-brackets` | $a(b + c) = ab + ac$ | | The same result with less work |
| Points and coordinates, `two-directions` | A point has two numbers | $(x, y)$ | Plotting data |
| Functions, `machine` | A function: one input gives one output | $f(x)$ | A model is one big function |
| Graphs of functions, `straight-line` | The graph of a function. $y = 2x + 1$ | | The simplest prediction |
| Slope and intercept, `how-steep` | Slope: climb for one step right. Start height | $\Delta$ | How strongly an input counts |
| Weight and bias, `weight-and-bias` | $wx + b$: two numbers that shape a line | $w$ | One artificial neuron, before its bend |
| Parabolas, `curves` | $x^2$ and its valley | | Errors are often squared |
| Absolute value, `distance-from-zero` | How far, without the direction | $\lvert x \rvert$ | How wrong, in either direction |
| Maximum and ReLU, `cut-off` | The larger of two. A line with a bend | $\max$ | ReLU |
| Exponential growth, `doubling` | $2^x$ grows by a factor in each step | | Growth of computing in training |
| The number e, `the-number-e` | The base that AI uses. $e^x$ is always above zero | $e$ | Softmax makes scores positive |
| Logarithms, `which-power` | The logarithm asks for the exponent. Base 2 first | $\log$ | Counting yes-or-no questions |
| The natural logarithm, `natural-log` | Base $e$, the $\log$ of AI papers. Below zero for numbers between 0 and 1. It undoes $e^x$ |  | Loss is measured with it |
| The logarithm of a product, `times-becomes-plus` | $\log(ab) = \log a + \log b$, for numbers above zero |  | Many small chances without rounding to zero |
| The logarithm of a quotient, `divide-becomes-minus` | $\log\frac{a}{b} = \log a - \log b$ |  | Comparing two models |
| Composition of functions, `chain-of-machines` | $f(g(x))$: the output of one is the input of the next | | Layers |
| Review of functions, `review-functions` | Mixed review | | |

## Level 2. Vectors and matrices (`unit.vectors`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Vectors, `arrow-and-list` | A list of numbers is an arrow | $[3, 1]$ | A word as a list |
| Entries and subscripts, `one-of-many` | Number the entries | $x_i$ | Naming one of thousands of inputs |
| Adding vectors, `trip-after-trip` | Add vectors entry by entry | | Word and position are added |
| Scaling vectors, `longer-and-shorter` | A number times a vector | | The size of an update |
| The sum sign, `add-them-all` | A short way to write a long sum | $\sum$ | The weighted sum in a layer |
| The dot product, `matching-score` | Dot product: multiply and add up | $u \cdot v$ | How well two lists match |
| The sign of the dot product, `same-way-or-not` | Above zero, zero, below zero | | Related and unrelated |
| The Pythagorean theorem, `corner-to-corner` | In a square corner: $a^2 + b^2 = c^2$ |  | How far apart two points are |
| The length of a vector, `length` | The length of an arrow | $\lVert v \rVert$ | Making vectors comparable |
| Cosine similarity, `direction-only` | Cosine similarity: the score without the lengths. $\cos$ is only a name here | $\cos$ | Search by meaning |
| Matrices, `table-of-numbers` | Matrix, rows, columns | $W$ | The weights of a layer |
| The shape of a matrix, `shape` | Rows times columns: the shape of a table | $m \times n$ | The first thing to check in code |
| The entries of a matrix, `row-and-column` | One entry of a matrix | $a_{ij}$ | How much word i looks at word j |
| Matrix times vector, `rows-meet-vector` | Matrix times vector: one score for each row | | A layer without its bend |
| Matrix multiplication, `rows-meet-columns` | Matrix times matrix: every row meets every column |  | Many inputs at once |
| Shapes of matrix products, `which-shapes-fit` | The inner numbers must agree. The order matters |  | Most errors in AI code |
| The identity matrix, `changes-nothing` | The identity matrix gives back what it meets | $I$ | A layer that starts by passing everything on |
| The transpose, `turn-the-table` | Rows become columns. A list as a row or a column, $u^{\top} v$ | $A^{\top}$ | $QK^{\top}$ |
| Sets, `one-of-a-set` | A set, and what belongs to it | $\in$ | All words of a language model |
| Real numbers and shapes, `where-it-lives` | $\mathbb{R}^3$ and $\mathbb{R}^{2 \times 3}$: lists and tables of real numbers | $\mathbb{R}^n$ | Shapes in papers |
| Review of vectors and matrices, `review-vectors` | Mixed review | | |

## Level 3. Probability (`unit.chance`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Probability, `chance` | A number from 0 to 1. Percent | $P$ | Chance of the next word |
| Probability distributions, `shares-of-one` | A distribution: all outcomes together make 1 | $p(x)$ | A choice over all words |
| Independent events, `both-happen` | Independent events: multiply the chances |  | Drawing several times |
| Conditional probability, `when-we-know` | Chance when something is known | $\mid$ | The next word, given the text |
| The probability of a text, `word-after-word` | Not independent: multiply each chance, given what came before | $\prod$ | The chance of a sentence |
| Bayes’ rule, `turn-it-around` | Bayes’ rule: from $P(B \mid A)$ to $P(A \mid B)$ | | A spam filter |
| Sampling, `drawing` | Drawing from a distribution | $\sim$ | Why answers differ each time |
| The mean, `balance-point` | The mean of data | $\mu$ | Centring data |
| The expected value, `what-to-expect` | The mean of a distribution | $\mathbb{E}$ | Average loss |
| Variance, `spread` | Variance: the mean squared distance from the mean | $\sigma^2$ | How different the numbers in a layer are |
| The variance of a sum, `spreads-add` | Add independent numbers, and their variances add |  | Why scores spread wider with more entries |
| Standard deviation, `typical-distance` | Standard deviation: the root of the variance | $\sigma$ | The usual size of a difference |
| The z-score, `same-scale` | Rescaling to mean 0 and standard deviation 1 | $z$ | Layer norm |
| The normal distribution, `bell` | The normal distribution. For numbers on a line, chance is an area under the curve | $\mathcal{N}$ | Starting weights, noise |
| Surprise, `surprise` | $-\log p$: rare is surprising | | The loss of one word |
| Review of probability, `review-chance` | Mixed review | | |

## Level 4. Calculus (`unit.change`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| The slope between two points, `slope-between` | The slope between two points of a curve | | How a loss reacts |
| The tangent, `slope-at-a-place` | Zoom in: the curve becomes a line | | The exact direction of a change |
| Limits, `closer-and-closer` | What the slopes come close to: the limit | $\lim$ | The slope at one weight |
| The derivative, `derivative` | A function that gives the slope everywhere | $\frac{dy}{dx}$ | What training computes |
| The power rule, `power-rule` | $x^n$ has slope $n x^{n-1}$. The short way to write it | $f'(x)$ | Slope of a squared error |
| Constants and factors, `moved-and-stretched` | A number added changes no slope, a factor stays | | Halving a loss halves its slopes |
| The sum rule, `slopes-add` | The slope of a sum is the sum of the slopes | | Many losses add up |
| The derivative of eˣ, `its-own-slope` | $e^x$ is its own slope | | Softmax and sigmoid |
| The derivative of log x, `slope-of-the-log` | $\log x$ (base $e$) has slope $\frac{1}{x}$, for $x$ above zero | | Why bad guesses are corrected strongly |
| Slopes of composed functions, `slopes-multiply` | A small change goes through a chain of machines | | How a weight reaches the loss |
| The chain rule, `chain-rule` | $f'(g(x)) \cdot g'(x)$ | | Slope of a squared error |
| Longer chains, `long-chains` | Three and more steps, with names for the numbers in between | | Deep networks |
| Partial derivatives, `one-at-a-time` | Several inputs, only one moves | $\partial$ | One weight among many |
| The derivative for a weight, `slope-for-a-weight` | The squared error of one prediction, for the weight and for the bias | | Who gets corrected, and how much |
| Derivatives along two paths, `two-paths` | One number acts along two paths: add the slopes | | A weight that is used many times |
| The product rule, `both-factors-move` | The slope of a product | | A share times a value |
| Backpropagation, `backwards` | Two layers, worked out from the end | | The backward half of training |
| The gradient, `gradient` | All slopes as one vector | $\nabla$ | One slope for each weight |
| The direction of the gradient, `steepest-way` | The gradient points the steepest way up | | Training moves the opposite way |
| Minimum and maximum, `lowest-place` | Slope 0: a valley, a top, or a flat step | | Where training slows down |
| Minima and saddle points, `all-slopes-zero` | Several inputs: the gradient is zero. Saddles | | What training looks for |
| Review of calculus, `review-change` | Mixed review | | |

## Level 5. How models learn (`unit.learning`)

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Models and predictions, `prediction` | A model with its numbers. The prediction | $\hat{y}$ | Predict a price |
| Mean squared error, `how-wrong` | Loss: the mean squared error | $L$ | The one number training lowers |
| Parameters, `all-the-weights` | One name for all numbers of a model | $\theta$ | Billions of them |
| Models and their parameters, `model-with-its-weights` | A function that depends on its weights: $f_\theta$, $p_\theta$ | $f_\theta$ | A language model is $p_\theta$ |
| Gradient descent, `downhill` | Gradient descent: the rule for one move, with a fixed 0.1 | $\leftarrow$ | Training |
| The learning rate, `size-of-the-move` | The learning rate: too small, good, too big | $\eta$ | The first setting to choose |
| The update rule, `now-and-next` | Numbering the moves: $\theta_{t+1} = \theta_t - \eta \nabla L$ | $\theta_t$ | How papers write an update |
| Batches, `a-few-at-a-time` | Batches: a rough gradient is good enough | $\mathcal{B}$ | How large data sets are used |
| The sigmoid, `squash` | The sigmoid: any score becomes a chance | $\sigma(x)$ | Yes or no answers |
| Activation functions, `why-a-bend` | Without a bend, two layers are one | | Why networks need ReLU |
| The forward pass, `small-network` | A whole network by hand, forward | $h$ | Hidden layers |
| The backward pass, `small-network-back` | The same network, backward. The slope of ReLU is 0 or 1 |  | One training step by hand |
| Softmax, `scores-to-shares` | Softmax | $\operatorname{softmax}$ | The last layer of a chatbot |
| Temperature, `sharper-or-flatter` | Larger differences between the scores make softmax sharper; the temperature | $T$ | Careful or varied answers. Why attention divides its scores |
| One-hot vectors, `right-answer-as-list` | One-hot vectors | | The target of training |
| Cross-entropy, `cross-entropy` | Loss: the surprise about the right answer | $H(y, p)$ | The loss of language models |
| The gradient of cross-entropy, `prediction-minus-truth` | The gradient of softmax with cross-entropy | | The first step backwards |
| Review of training, `review-learning` | Mixed review | | |

## Level 6. Transformers (`unit.attention`)

One mini transformer runs through the whole level. Each lesson adds one part. Why it is built this way: [DECISIONS.md](../DECISIONS.md#content).

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Tokens, `pieces-of-text` | Tokens, the vocabulary, and the small language of the model |  | The first thing a chatbot does with a text |
| Predicting the next token, `next-word` | A chance for each token to come next, again and again |  | How a chatbot writes |
| Embeddings, `text-to-vectors` | A table that gives each token its vector | $d$ | The input of a language model |
| Similarity of embeddings, `close-in-meaning` | Compare all tokens with dot products and the cosine | $E$ | Words that are used alike |
| Sine and cosine, `waves` | Sine and cosine as waves, fast and slow. Only what the formula for the places needs | $\sin$ | A pattern of heights for each place |
| Positional encoding, `where-in-the-text` | A vector for each place, added to the token. The formula of the first transformer | $X$ | Why order counts |
| Attention weights, `who-looks-at-whom` | A token collects from other tokens, by shares | $\alpha_{ij}$ | What attention is for |
| Queries and keys, `query-and-key` | What I look for, what I offer | $Q$ | How a token finds what it needs |
| Computing Q, K and V, `three-views` | One row, three tables of weights: $Q = XW^Q$. A raised letter can be a label | $W^Q$ | What attention learns |
| The score matrix, `scores-in-a-table` | $QK^{\top}$: every score at once | $K$ | Why long texts are expensive |
| Scaling the scores, `why-the-root` | More entries spread the scores wider, and softmax gets too sharp. Divide by the root | $d_k$ | Why training starts well |
| Softmax for each row, `shares-in-every-row` | Softmax acts on each row by itself |  |  |
| Combining the values, `mix-the-values` | Shares times values | $V$ | What attention hands over |
| The attention formula, `whole-formula` | $\operatorname{softmax}(QK^{\top}/\sqrt{d_k})V$ with numbers | $\operatorname{Attention}$ | The best-known formula of the field |
| The causal mask, `no-looking-ahead` | The mask | $-\infty$ | Training on whole texts at once |
| Multi-head attention, `several-heads` | Several questions at once, each with its own tables |  |  |
| Joining the heads, `side-by-side` | The results next to each other, then mixed by $W^O$ | $\operatorname{Concat}$ |  |
| Residual connections, `keep-and-correct` | Residual connection: keep the input, add a correction |  | Why deep models can learn |
| Layer norm, `layer-norm` | Rescale each row, then stretch and shift. A tiny number avoids dividing by zero | $\epsilon$ |  |
| The feed-forward network, `each-row-by-itself` | The feed-forward layer: a small network for each row | $\operatorname{FFN}$ | Where most weights of many models are |
| The transformer block, `one-block` | All parts in order. Stack them. Newer models put the norm first |  |  |
| Shapes and parameter count, `shapes-all-the-way` | The shape of every table, and all 146 weights |  |  |
| A complete transformer, `mini-transformer` | From text to chances |  |  |
| The loss of a language model, `loss-at-every-place` | Each row predicts its next token. The loss is the mean surprise |  | How language models are trained |
| Generating text, `mini-transformer-writes` | From chances to the next token, and again. When to stop |  |  |
| Review of transformers, `review-attention` | Mixed review |  |  |

## Level 7. Reading papers (`unit.papers`)

It teaches the notation of eight papers, see [NOTATION.md](NOTATION.md). The method of the first lesson
comes back in every lesson: find what the letters mean, check the shapes, say it in words, try small numbers, ask what it is for.

| Lesson | Idea | New symbol | AI |
|---|---|---|---|
| Five questions for a formula, `five-questions` | A method for any formula, tried on one the learner knows | | Reading a paper |
| Definitions in papers, `is-defined-as` | “Let”, “where”, “denotes”: the sentence around a formula says what the letters mean | $\coloneqq$ | Loss of a batch |
| Subscripts and superscripts, `small-letters` | Place, power, label, time, number of an example: five jobs for a small letter | $x^{(i)}$ | Training data |
| Bold letters, `bold-letters` | Bold for lists and tables, thin for one number | $\mathbf{x}$ | A layer in a paper |
| Shapes in papers, `shapes-in-papers` | Shapes out of a sentence, and which product can exist | | Two thin tables |
| Sums over sets, `sums-over-sets` | A sum over a set, two sums in a row, the size of a set | $\lvert S \rvert$ | Mean loss of a batch |
| Notation for sequences, `everything-before` | All tokens before place $t$ | $x_{<t}$ | What a language model may see |
| Norms, `which-length` | The squared length, and the small 2 | $\lVert x \rVert_2$ | Error of a predicted list |
| Argmax and argmin, `where-the-best-is` | The input that gives the most or the least, not the value | $\arg\max$ | Picking a token. Picking weights |
| Hats, stars and bars, `hats-and-stars` | Marks on a letter: best, guessed, corrected, mean | $\theta^*$ | Best weights |
| Equivalent notation, `other-ways-to-write` | The same thing in other signs | $\exp$ | Softmax in papers |
| Proportional and approximate, `in-proportion` | The same up to a fixed factor, and “about” | $\propto$ | Loss and size of a model |
| Expected values in papers, `under-the-e` | What is drawn stands below the E. A mean of a batch is a guess for it | | Goals in papers |
| Log-likelihood, `log-likelihood` | One number for how well a model fits all data | | Training a language model |
| KL divergence, `extra-surprise` | The extra surprise from using the wrong distribution | $D_{\mathrm{KL}}$ | Learning from a larger model |
| The order in KL divergence, `order-matters` | Swapping the two changes it, so it is no distance | | Which model is held near which |
| Gradients in papers, `slopes-for-theta` | Which letters change, and which stay fixed | $\nabla_\theta$ | Freezing part of a model |
| Missing steps in derivations, `missing-lines` | What to write between two lines of a paper | | From product to sum of logs |
| Assumptions, `what-is-assumed` | “Assume”, “independent”, “for large $n$” | | Why attention divides by $\sqrt{d_k}$ |
| Big O notation, `how-it-grows` | Cost when the input grows | $O$ | Why long texts are expensive |
| Tables of results, `read-the-results` | Mean, $\pm$, and what a table does not show | $\pm$ | Comparing models |
| Reading the attention paper, `read-attention` | Guided reading: “Attention Is All You Need”, equation (1) | | |
| Reading LoRA, `read-lora` | Guided reading: “LoRA”, equation (3). A big change as a product of two thin tables | $\ll$ | |
| Reading a training objective, `read-a-loss` | Guided reading: “LoRA”, equation (1). The goal of a language model | $\Phi$ | |
| Momentum, `memory-of-slopes` | A moving average: mostly the old value, a bit of the new | $\beta$ | Smoother moves |
| Adaptive step sizes, `memory-of-squares` | The same for squares, place by place | $\odot$ | Each weight gets its own move |
| Bias correction, `fair-start` | A memory that starts at 0 is corrected |  | The first moves of a training |
| Reading Adam, `read-adam` | Guided reading: “Adam”, algorithm 1 | | |
| Reading DPO, `read-a-reward` | Guided reading: “Direct Preference Optimization”, equation (3) | $\pi_\theta$ | |
| Final review: diffusion, `review-papers` | Final review: an equation from “Denoising Diffusion Probabilistic Models” that the course never showed. Help only on request | | |
