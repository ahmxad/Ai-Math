# The words of the course

Every standard word that a learner needs for research papers: what it means, which lesson teaches it, and which nickname it replaces. Lesson texts, titles, goals, feedback, symbol
help, descriptions for screen readers, Lab, Search and badges all use these words.

**How a word is taught.** First show the thing with an everyday picture and explain it in plain words. Then name it: "A letter that stands for a number is called a variable." At most one new word on a screen. After this lesson,
use the real word everywhere. The nickname may come back once, as a reminder. It is not a second name.
Where the word is explained, it is in bold, as in a textbook: `**variable**`, only there and only in the body of a step.

**What `npm run validate:content` checks:**

1. The lesson exists, and a step of it sets the word in bold. Nothing else is in bold.
2. No lesson before it uses the word. A word with `*` is not checked, because it also has an everyday meaning, or an example in Level 0 names and explains it: use it only in this way before.
3. No later lesson uses a phrase from the last column, and neither do later summaries and symbol help. An exception for one lesson is written as `phrase (lesson-id)`.

Words of Level 0 that are used from then on: add, subtract, multiply, divide, sum, product, quotient, negative number, fraction, numerator, denominator, average, decimal, round, power, base, exponent, square, square root.

## Level 1

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| variable | a letter that stands for a number | a-letter-for-a-number | letter for a number | `in the place of the letter` |
| substitute | put a number in the place of a variable | a-letter-for-a-number | put in | |
| input * | the number that goes into a program or a function | a-letter-for-a-number | what goes in | |
| expression | numbers, variables and signs that belong together and have a value, such as $2x + 1$ | short-writing | short writing, row | |
| coefficient | the number that multiplies a variable, such as $2$ in $2x$ | short-writing | number in front | |
| equation | two expressions with $=$ between them | keep-the-balance | balance | `keep the balance` |
| solve * | find every value that makes an equation true | keep-the-balance | | |
| term * | one of the parts that are added or subtracted in an expression | open-the-brackets | part | |
| expand | write a product with brackets as a sum | open-the-brackets | open the brackets | `open the bracket` |
| factor * | one of the numbers that are multiplied | open-the-brackets | number in front | |
| coordinates | the numbers that give the place of a point | two-directions | two directions | |
| axis | one of the two number lines on graph paper | two-directions | line | |
| origin | the point $(0, 0)$ | two-directions | | |
| function * | a rule that gives exactly one output for each input | machine | machine | `machine for numbers`, `the machine` |
| output | the number that a function gives back | machine | what comes out | |
| graph | all points whose second coordinate is the output for the first one | straight-line | picture of a function | `picture of a function` |
| linear function | a function whose graph is a straight line | how-steep | line | |
| slope | by how much the output changes when the input grows by one | how-steep | steepness | |
| intercept | the output for the input zero, where the graph crosses the upright axis | how-steep | start height | `start height` |
| weight * | the number that multiplies an input | weight-and-bias | | |
| bias * | the number that is added at the end | weight-and-bias | | |
| neuron | the smallest calculation of a network: multiply each input by a weight, add everything and a bias | weight-and-bias | | |
| parabola | the graph of $x^2$, and every curve of this shape | curves | valley curve | `valley curve` |
| absolute value | the distance of a number from zero | distance-from-zero | distance from zero | |
| maximum * | the largest of several numbers | cut-off | the larger one | |
| ReLU | the function $\max(0, x)$ | cut-off | cut-off | `the cut-off` |
| exponential function | a function with the variable in the exponent, such as $2^x$ | doubling | doubling | |
| exponential growth | growth by the same factor in every step | doubling | growth by multiplying | |
| logarithm | the exponent that gives a certain number, as in $\log_2 8 = 3$ | which-power | which power | |
| natural logarithm | the logarithm with the base $e$ | natural-log | log of AI papers | |
| composition | using the output of one function as the input of the next | chain-of-machines | chain of machines | `chain of machines` |
| layer * | many neurons that work on the same inputs | chain-of-machines | | |

## Level 2

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| vector | an ordered list of numbers, which can also be drawn as an arrow | arrow-and-list | arrow, list | |
| entry | one of the numbers in a vector or a matrix | arrow-and-list | number in the list | |
| dimension | how many entries a vector has | arrow-and-list | length of the list | |
| index | the number that says which entry is meant | one-of-many | place | |
| subscript | a small number or letter below the line, as in $x_2$ | one-of-many | small number below | `small number below` |
| scalar | a single number, as opposed to a vector | longer-and-shorter | number | |
| weighted sum | a sum in which each number is first multiplied by its weight | add-them-all | | |
| dot product | multiply two vectors entry by entry and add the results | matching-score | score | `matching score` |
| right angle | the angle in the corner of a sheet of paper | same-way-or-not | square corner | `square corner` |
| orthogonal | at a right angle, so the dot product is zero | same-way-or-not | | |
| Pythagorean theorem | for a right angle: the squares of the two short sides add up to the square of the long one | corner-to-corner | the straight way | |
| distance * | the length of the straight way between two points | corner-to-corner | | |
| norm | another word for the length of a vector | length | length | |
| cosine similarity | the dot product divided by both lengths: from $-1$ to $1$, for the direction only | direction-only | | |
| matrix | a table of numbers with rows and columns | table-of-numbers | table | |
| shape * | the number of rows and of columns, as in $2 \times 3$ | shape | size | |
| matrix product | the matrix of all dot products of rows and columns | rows-meet-columns | rows meet columns | |
| identity matrix | the matrix that changes nothing: ones on the diagonal, zeros elsewhere | changes-nothing | table that changes nothing | |
| diagonal | the entries from the top left to the bottom right | changes-nothing | | |
| transpose | the matrix whose rows are the columns of the first one | turn-the-table | turned table | `turned table` |
| set * | a collection of different things, without an order | one-of-a-set | | |
| element | one of the things in a set | one-of-a-set | what belongs to it | |
| real number | any number on the number line | where-it-lives | | |

## Level 3

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| probability | a number from 0 to 1 that says how likely something is | chance | chance | `chance`, `chances` |
| outcome | one of the things that can happen | chance | | |
| event * | one or more outcomes that we ask about | chance | | |
| distribution | the probabilities of all outcomes, which add up to 1 | shares-of-one | shares of one | |
| uniform distribution | every outcome has the same probability | shares-of-one | | |
| independent | knowing one event does not change the probability of the other | both-happen | | |
| conditional probability | the probability of something when we already know something else | when-we-know | what we know | |
| prior | the probability before we know anything new | turn-it-around | | |
| posterior | the probability after we have learned something | turn-it-around | | |
| sample | an outcome that was chosen at random from a distribution, and to choose it | drawing | draw, drawing | `draw one`, `drawn from` |
| random variable | a variable whose value depends on chance | drawing | | |
| mean * | the sum of all numbers divided by how many there are | balance-point | balance point | `balance point` |
| expected value | the mean of a random variable, worked out from the probabilities | what-to-expect | what to expect | |
| variance | the mean of the squared distances from the mean | spread | spread | |
| standard deviation | the square root of the variance | typical-distance | usual distance | `usual distance`, `typical distance` |
| z-score | how many standard deviations a number is above or below the mean | same-scale | | |
| normal distribution | the distribution with the shape of a bell | bell | bell curve | |
| Gaussian | another name for normal | bell | | |
| density * | the height of the curve: the area below it gives the probability | bell | height | |

## Level 4

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| tangent | the straight line that touches a curve at one point and has the same slope there | slope-at-a-place | touching line | |
| limit * | the number that a calculation comes closer and closer to | closer-and-closer | | |
| derivative | the function that gives the slope of another function at every point | derivative | slope for every place | `slope for every place` |
| differentiate | find the derivative | power-rule | | |
| power rule | the derivative of $x^n$ is $n x^{n-1}$ | power-rule | rule for powers | |
| constant * | a number that does not change when the variable changes | moved-and-stretched | | |
| sum rule | the derivative of a sum is the sum of the derivatives | slopes-add | slopes add | |
| chain rule | the derivative of a composition: multiply the derivatives of all its functions | chain-rule | slopes multiply | |
| vanishing gradient | in a deep network, many small derivatives are multiplied, so almost nothing is left | long-chains | | |
| partial derivative | the derivative for one variable while all others stay the same | one-at-a-time | one at a time | |
| product rule | the derivative of a product: $f'g + fg'$ | both-factors-move | both factors move | |
| forward pass | calculate from the input to the output | backwards | way forward | |
| backward pass | calculate the derivatives from the output back to the input | backwards | walk back | `walk back`, `way back` |
| backpropagation | calculate all derivatives of a network with one backward pass | backwards | walk back | |
| gradient * | the vector of all partial derivatives | gradient | all slopes in one list | `slopes in one list` |
| minimum * | the lowest point | lowest-place | valley, lowest place | `lowest place` |
| local minimum | lower than every point near it, but perhaps not the lowest of all | lowest-place | | |
| saddle point | the gradient is zero, but it is neither a minimum nor a maximum | all-slopes-zero | saddle | |

## Level 5

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| model * | a function with adjustable numbers that makes predictions | prediction | | |
| prediction * | the output of a model, written $\hat{y}$ | prediction | guess | |
| target * | the value that the prediction should have | prediction | right answer | |
| error * | the difference between the prediction and the target | prediction | | |
| loss function | the function that turns all errors into one number | how-wrong | how wrong | |
| mean squared error | the mean of all squared errors | how-wrong | | |
| parameter | one of the numbers that training changes: every weight and every bias | all-the-weights | one name for all numbers | |
| architecture | the way in which a model calculates, without the numbers in its parameters | model-with-its-weights | | |
| gradient descent | move all parameters a little against the gradient, again and again | downhill | downhill, move | |
| learning rate * | the number that sets the size of each update | size-of-the-move | size of the move | `size of the move` |
| hyperparameter | a number that people choose before training, such as the learning rate | size-of-the-move | | |
| update * | one change of all parameters | now-and-next | move | |
| training step | one update, together with the calculation of its gradient | now-and-next | move | |
| batch | the examples that are used for one update | a-few-at-a-time | a few examples | |
| epoch | one pass through all training examples | a-few-at-a-time | | |
| sigmoid | the function that turns any number into one between 0 and 1 | squash | squash | |
| activation function | the function that is not linear between two layers | why-a-bend | bend | `the bend` |
| hidden layer | a layer between the input and the output | small-network | | |
| logits | the numbers that go into softmax | scores-to-shares | scores of the last layer | |
| softmax | the function that turns any list of numbers into a distribution | scores-to-shares | | |
| temperature * | the number that divides the logits before softmax | sharper-or-flatter | | |
| one-hot vector | one entry is 1 and all others are 0 | right-answer-as-list | right answer as a list | |
| cross-entropy | the loss for a predicted distribution: how surprised the model is by the target | cross-entropy | | |

## Level 6

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| token | a word or a part of a word | pieces-of-text | piece | `pieces of text` |
| vocabulary | all tokens that a model knows | pieces-of-text | language | |
| language model | a model that gives every token a probability to be the next one | next-word | | |
| context * | the tokens that the model reads before it predicts the next one | next-word | text before | |
| embedding | the vector of a token | text-to-vectors | vector for each token | |
| positional encoding | the vector that is added to say where a token is in the text | where-in-the-text | place vector | `place vector` |
| attention * | each token takes in information from other tokens | who-looks-at-whom | who looks at whom | |
| attention weights | the numbers that say how much each token takes in from each other one | who-looks-at-whom | shares | |
| query | the vector that stands for what a token looks for | query-and-key | what I look for | |
| key * | the vector that stands for what a token offers | query-and-key | what I offer | |
| value * | the vector that a token passes on | three-views | | |
| projection | multiplying by a matrix to get a new vector, as in $XW^Q$ | three-views | view | `three views` |
| attention score | the dot product of a query and a key | scores-in-a-table | score | |
| causal mask | hides the later tokens, so that each one only sees the past | no-looking-ahead | no looking ahead | |
| attention head | one attention with its own matrices for queries, keys and values | several-heads | | |
| concatenation | writing vectors or matrices one after the other as a longer one | side-by-side | side by side | `side by side` |
| residual connection | adding the input of a part to its output | keep-and-correct | keep and correct | |
| layer norm | brings every row to mean 0 and standard deviation 1, and then rescales it | layer-norm | back to one scale | |
| feed-forward network | a small network that works on each row on its own | each-row-by-itself | each row by itself | |
| transformer block | attention and a feed-forward network, each with a residual connection and a layer norm | one-block | | |
| autoregressive | each new token is added to the text and becomes part of the next input | mini-transformer-writes | the model writes | |

## Second names

Papers use these words for things that the course calls by another name. Each is said once, in one sentence, where the thing is taught, and it is not used
afterwards. A reader (AI) who knew only this list and the symbols missed them in the eight papers of [NOTATION.md](NOTATION.md).

- differentiable: has a slope at every point (lowest-place)
- parameterized by: has these parameters (all-the-weights)
- $f(x; \theta)$: $f_\theta(x)$ (model-with-its-weights)
- inference: using a model after training (model-with-its-weights)
- initialize: give the start values (model-with-its-weights)
- minibatch: batch (a-few-at-a-time)
- multilayer perceptron, MLP, fully connected: a network in which every neuron gets every input (small-network)
- representation: a learned vector for a token (text-to-vectors)
- generative: can sample new texts or images (mini-transformer-writes)
- $\{\ldots\}_{i=1}^{n}$: a set with $n$ elements (sums-over-sets)
- optimize: maximize or minimize (where-the-best-is)
- converge: the loss hardly changes any more (hats-and-stars)
- w.r.t., with respect to: the letter that changes (slopes-for-theta)
- empirical: from tests, not from a proof (read-the-results)
- magnitude, lower and upper bound, space, map, joint distribution, continuous, discrete: see the symbols (symbols $\lvert x \rvert$, $\le$, $\mathbb{R}$, $f(x)$, $P$, $p(x)$)

## Level 7

| Word | In plain words | Lesson | Nickname | Not after it |
|---|---|---|---|---|
| notation | the agreed way to write mathematics | five-questions | | |
| denote | "let $d$ denote the dimension" means that $d$ is its name | is-defined-as | | |
| superscript | a small number or letter above the line, as in $x^{(i)}$ | small-letters | small raised letter | `small letters` |
| Euclidean norm | the usual length, with squares and a root | which-length | | |
| argmax | the input for which a function has its maximum | where-the-best-is | where the best is | |
| estimate * | a value that was worked out from data and is close to the true one, often with a hat | hats-and-stars | | |
| optimal | the best possible one, often with a star | hats-and-stars | | |
| proportional | equal except for a constant factor | in-proportion | | |
| integral | a sum for a variable that can be any number on a line, written with $\int$. The course only reads it | under-the-e | | |
| likelihood | the probability of the data, seen as a function of the parameters | log-likelihood | | |
| KL divergence | how much longer a code gets, on average, when we use the wrong distribution | extra-surprise | extra surprise | |
| objective * | the function that training makes as small or as large as possible | slopes-for-theta | | |
| derivation | the steps that lead from one equation to another | missing-lines | | |
| assumption | something that must hold so that a result is true | what-is-assumed | | |
| big O | how fast the work grows when the input grows | how-it-grows | how it grows | |
| baseline | the older method that a new one is compared with | read-the-results | | |
| low-rank | a large matrix written as the product of two thin ones | read-lora | | |
| regularization | often an extra term in the loss that keeps a model from changing too much; in general, what helps a model with new data | read-a-loss | rein | `the rein` |
| momentum | a moving average of the gradients | memory-of-slopes | memory of slopes | `memory of` |
| moving average | an average in which older values count less and less | memory-of-slopes | memory | |
| bias correction | removes the pull towards zero at the start of a moving average | fair-start | fair start | |
