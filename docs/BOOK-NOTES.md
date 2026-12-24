# Notes for the Book

The Book screen has one short summary per lesson for now. This is the list of topics that need more depth
when the longer sections are written. Add a line when a lesson leaves something out on purpose.

## Level 1, Functions

| Section | Needs more depth |
|---|---|
| A letter for a number | Which letters papers use for what: x and y for data, a to d for fixed numbers, i, j, n for counting, Greek letters |
| Short writing | When a missing dot can be misread: 2x, x2, f(x) and x(y + 1); the order of −x² and (−x)² |
| Keep the balance | Equations with x on both sides; equations with no solution, or with every number as a solution |
| Open the brackets | (a + b)² and why it is not a² + b² (proved as `claim.square-of-sum`); taking out a common factor |
| Two directions | More than two numbers: a point with three or a thousand coordinates, as a bridge to vectors |
| The machine | Which inputs are allowed, and which outputs can come out (domain and range); functions given as a table |
| A straight line | Reading a graph backwards, from output to input; where two lines meet |
| How steep? | Why the slope is the same between any two points of a line; units of a slope |
| Weight and bias | Many inputs in one formula, as a bridge to the dot product; "affine" and "linear" in papers |
| Curves | The valley of ax² + bx + c; powers of three and more; why squared errors are smooth |
| Distance from zero | Mean absolute error and mean squared error side by side; what an outlier does to each |
| The cut-off | Other activation functions (sigmoid, tanh, GELU) and why a network needs one at all |
| Doubling | Percent growth as a factor; how scales with powers of ten are read |
| The number e | Where e comes from (growth in ever smaller moves); exp(x) as another way to write it |
| Which power? | Changing the base: log₂ x = log x / log 2; bits and nats |
| The natural log | "ln" and "log" in papers and programs; why the loss is minus a log |
| Times becomes plus | Log-likelihood of a whole text; underflow with real number formats |
| Divide becomes minus | Log-odds, and why a difference of losses compares two models; perplexity |
| A chain of machines | The sign ∘ for a chain; undoing a chain in the reverse order, as a bridge to the chain rule |
| Review | A page that shows all graphs of this level side by side |

## Level 2, Vectors and matrices

| Section | Needs more depth |
|---|---|
| Arrow and list | An arrow that does not start at zero; "vector", "embedding" and "feature" in papers |
| One of many | Counting from 0 in programs and from 1 in papers; x_i for an entry and x^(i) for an example |
| Trip after trip | Why adding a position works at all; other ways to bring in the place of a word |
| Longer and shorter | All lists that can be made from two vectors (span), and why some directions add nothing new |
| Add them all | Rules for sums: taking a factor out, splitting a sum; a sum inside a sum; the sign for a product |
| The matching score | Why the rule u · v = ‖u‖ ‖v‖ cos holds; what a single place of a word vector means, and what not |
| Same way or not | Why a score of zero means a square corner; many directions at square corners in long lists, and why random long vectors are nearly at one |
| Corner to corner | A proof of a² + b² = c² by moving four triangles in a square; why it goes on with a third direction |
| Length | Other lengths (the sum of the sizes, the largest entry); vectors of length 1; regularisation |
| Direction only | Angles in degrees and where cosine comes from; when to use the dot product, and when cosine |
| A table of numbers | Tables with three or more directions (tensors) |
| Shape | Stretching a small table to a larger shape (broadcasting), which programs do and mathematics does not |
| Row, then column | Special tables: all zeros, ones on the diagonal; the identity matrix I |
| Rows meet a vector | A matrix as a mix of its columns; what it does to a picture: turning, stretching, flattening |
| Rows meet columns | Multiplying entry by entry (⊙) next to the matrix product; the cost of a product |
| Which shapes fit? | Undoing a matrix (inverse); why two layers without a bend are one layer |
| Turn the table | (AB)ᵀ = BᵀAᵀ; the outer product u vᵀ; several heads of attention |
| What belongs to it | "All numbers with this property" in curly brackets; both, either, and the empty set |
| Where numbers live | Intervals such as [0, 1] and (0, 1); a function written f: ℝⁿ → ℝᵐ |

## Level 3, Chance

| Section | Needs more depth |
|---|---|
| How likely? | Two ways to read a chance: a share of many cases, and how sure somebody is |
| Shares of one | "Or" when both can happen: P(A or B) = P(A) + P(B) − P(A, B) |
| Both at once | Independent in pairs and all together; how many answers a model needs until one is right |
| When we know | Two conditions at once: P(A given B and C) |
| Word after word | The chain rule of chance for three and more things; perplexity |
| Bayes' rule | P(B) as a sum over all cases; several signs one after the other; “likelihood”, “prior” and “posterior” in papers; naive Bayes |
| Draw one | How a random number is made; temperature, top-k and top-p; the law of large numbers |
| The balance point | Mean and median; a moving mean |
| What to expect | Why the mean of a sum is the sum of the means, also without independence; f of a mean against the mean of f |
| How far they spread | Dividing by n − 1; the short form E[x²] − μ² |
| Spreads add | Covariance and correlation; why the product of two independent entries has the variance 1 |
| The usual distance | The standard deviation next to the mean distance; the mean of a sample and its σ / √n |
| On the same scale | Layer norm, batch norm and RMS norm side by side; numbers in a test set |
| The bell curve | The formula of the curve; the central limit theorem and when it fails; a normal distribution for lists of numbers |
| Surprise | The base of the log: bits and nats. The mean surprise of a distribution (entropy), as a bridge to level 5 |

## Level 0, Numbers

Written before this rule and longer already. Nothing noted.

## Level 4, Change

| Section | Needs more depth |
|---|---|
| The slope between two points | The name "difference quotient" |
| The slope at one place | Left and right slopes at a corner; what programs do with ReLU at 0 |
| The limit | Limits as x grows without end; a limit that does not exist; errors of tiny h in a computer |
| The derivative | Second derivatives: how the slope itself changes |
| The power rule | Any number on top, also roots; why it holds for whole numbers below zero |
| A number added, a factor | Losses with weights in front of their parts |
| The slope of a sum | Batches: the mean over a few examples as an estimate of the full mean |
| The slope of e to the x | Why a base with this property exists; the slope of 2^x is log 2 times 2^x |
| The slope of the log | log of the size of x, for x below zero |
| Slopes multiply | Activation functions and their slopes side by side |
| The chain rule | The quotient rule, as chain rule and product rule together |
| Long chains | Shortcuts around layers (residual connections) and why they help the slopes |
| Partial derivatives | The matrix of all partial derivatives for several outputs (Jacobian) |
| The slope for a weight | The same with a matrix of weights: error times input, as an outer product |
| Two paths | The chain rule as a product of matrices |
| The product rule | Products of three and more factors |
| Backpropagation | How programs build the graph of a calculation; memory for the way forward |
| The gradient | Level lines on a map; the gradient of functions such as v · v |
| The steepest way | Why the dot product decides the steepness (the proof in words); other ways to measure a step |
| The lowest place | Convex functions, where each local minimum is the global one |
| All slopes zero | Second derivatives in several directions (Hessian): how to tell a saddle from a valley |

## Level 5, Learning

| Section | Needs more depth |
|---|---|
| A prediction | Models with many inputs; data that a model has not seen: training and test data, and overfitting |
| The loss | Mean absolute error; why the squared error belongs to normally distributed mistakes |
| All parameters | How the first values are chosen; how many bytes a number takes (precision) |
| The model and its numbers | Architecture, parameters and hyperparameters side by side; fine-tuning |
| Gradient descent | When it finds the lowest place, and when it does not |
| The learning rate | Schedules with warm-up; momentum and Adam, the rule most papers use |
| Batches | Noise as a help; how gradients from many chips are put together |
| The sigmoid | The logit as the log of p over 1 − p; tanh; the cross-entropy for yes or no |
| Why a bend | GELU and SiLU; what a network with one hidden layer can draw |
| Forward | A batch as a table: many examples at the same time |
| Backward | The slopes of a whole weight table as signal times input |
| Softmax | Very large scores in a computer, and the trick of taking the largest one away first |
| The temperature | Top-k and top-p: drawing only from the likely words |
| One-hot lists | Label smoothing: a right answer that is not quite one |
| Cross-entropy | Entropy, and the Kullback-Leibler divergence as the difference of both; perplexity |
| Prediction minus truth | The proof for any number of words; the same rule for sigmoid with its cross-entropy |

## Level 6, Attention

| Section | Needs more depth |
|---|---|
| Tokens | How a tokenizer is made (byte pair encoding); why spelling and long numbers are hard for a model |
| The next token | Models that fill gaps instead of going on (BERT); beam search |
| Embeddings | Famous examples of directions between words, and why they are often overstated |
| Similar tokens | Bias that comes from the texts |
| Places | The formula with sines and cosines; rotary positions |
| Attention as shares | What pictures of attention can and cannot show |
| Queries, keys and values | A worked example with d_k smaller than d; cross-attention for translation |
| The table of scores | Cheaper forms: sliding windows; keeping keys and values while writing (KV cache) |
| Dividing by the root | The variance of a product, with its proof; the slopes of softmax for the other scores: −pᵢpⱼ |
| The mask | Padding for texts of different length in one batch |
| Heads | Fewer keys than queries (grouped-query attention) |
| Residual connections | The view of one long stream to which every part adds |
| Layer norm | RMSNorm; batch norm and why it does not suit text |
| The feed-forward layer | GELU and gated layers; mixture of experts |
| Blocks | Why the norm first is easier to train; how depth and width are chosen |
| Shapes | How batches add a third number to each shape |
| The whole path | The complete model once on two pages, all tables with exact and rounded numbers |
| The loss of a text | Perplexity; how the 146 weights would change in one step of training |
| Writing | Drawing only from the most likely tokens (top-k, top-p) |

## Level 7, Papers

| Section | Needs more depth |
|---|---|
| The five questions | A whole page of a paper read slowly, not only one equation; what to skip at the first reading |
| Letters and shapes | The identity matrix, if it does not get a lesson; tables of covariances |
| Length | The norm of a table; weight decay as a squared length |
| Marks | Letters that mean different things in different papers, side by side |
| Best place | Several best places; why training looks for a good place and not for the best |
| Log-likelihood | Why the log changes the value and not the best place; maximum a posteriori |
| KL divergence | Why it is never below zero, with a proof; forward and reverse in training |
| Slopes for some letters | When the slope may not move into the expected value, and what is done then |
| How it grows | Memory and time apart; what the constant factor hides on a real chip |
| Results | Standard error and confidence intervals; tests on many data sets |
| Adam | Weight decay (AdamW); the correction at the start with its full calculation |
| Learning from a reward | The step from the goal to the loss of the paper; PPO in one page |
| Pictures from noise | The way from noise back to a picture; integrals, which the course leaves out |
