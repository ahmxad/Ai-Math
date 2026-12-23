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
| When we know | Turning a condition around (Bayes' rule), and how common the illness is |
| Word after word | The chain rule of chance for three and more things; perplexity |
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
