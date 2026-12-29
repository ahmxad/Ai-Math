# Level 6, read by a beginner (an AI playing one)

"0 0 0" means: no problem in this lesson.

| Lesson | High | Medium | Low |
|---|---|---|---|
| pieces-of-text | 0 | 0 | 1 |
| next-word | 0 | 0 | 1 |
| text-to-vectors | 0 | 0 | 0 |
| close-in-meaning | 0 | 0 | 1 |
| waves | 0 | 1 | 1 |
| where-in-the-text | 0 | 1 | 1 |
| who-looks-at-whom | 0 | 0 | 0 |
| query-and-key | 0 | 0 | 0 |
| three-views | 0 | 0 | 1 |
| scores-in-a-table | 0 | 0 | 0 |
| why-the-root | 0 | 1 | 0 |
| shares-in-every-row | 0 | 0 | 0 |
| mix-the-values | 0 | 0 | 0 |
| whole-formula | 0 | 0 | 0 |
| no-looking-ahead | 0 | 0 | 0 |
| several-heads | 0 | 0 | 0 |
| side-by-side | 0 | 0 | 1 |
| keep-and-correct | 0 | 0 | 1 |
| layer-norm | 0 | 0 | 1 |
| each-row-by-itself | 0 | 0 | 1 |
| one-block | 0 | 0 | 0 |
| shapes-all-the-way | 0 | 0 | 1 |
| mini-transformer | 0 | 1 | 0 |
| loss-at-every-place | 0 | 0 | 0 |
| mini-transformer-writes | 0 | 0 | 0 |
| review-attention | 0 | 0 | 2 |
| **All** | 0 | 4 | 13 |

The files of Levels 1 to 4 were not in `rev/`, only those of Level 5. Where a finding depends on what an earlier level taught, it says so.

## pieces-of-text

- **Low, pieces-of-text:10.** "They were chosen with the help of a computer search, and not by training. So they are small whole numbers, and each one has a clear purpose."
  I thought: Why "so"? A search does not tell me why the numbers are whole or have a purpose. Later I read "We chose the weights" (side-by-side:10), "chosen by hand" (several-heads:11) and "A program tried many small whole numbers" (loss-at-every-place:9), and I no longer knew who had chosen what.
  Would help: "Training did not find them. We gave each one a clear purpose, and a program searched for small whole numbers that work."

## next-word

- **Low, next-word:1.** "“Tom” gets the highest probability, about 0.85, because in our small language the other name must follow here."
  I thought: If it *must* follow, why not 1? And why does "Mia" still get 0.13? I looked for my mistake.
  Would help: one more sentence: "Our model is not perfect, so a small part still goes to “Mia”."

## text-to-vectors

No problem in this lesson. That the rows are only looked up, and nothing is calculated, took away my fear of the matrix.

## close-in-meaning

- **Low, close-in-meaning, last page.** "Many search tools turn texts into vectors and compare them with dot products or cosines."
  I thought: One lesson ago, a text became a matrix with one row for each token. Is it a vector now?
  Would help: "Many search tools turn each whole text into a single vector, and compare these vectors with dot products or cosines."

## waves

- **Medium, waves:6.** "You know the cosine of two vectors. It is the cosine of the angle between them. Here the input can be any number."
  I thought: Up to here, the input was the distance that a seat has travelled. Where is an angle on the wheel? I read it three times and did not know whether this is the same cosine or another one with the same name. The step from the distance to the angle is missing.
  Would help: "You know the cosine of two vectors. It is the same function: its input is then the angle between the two arrows, measured as the way of the seat from one arrow to the other."

- **Low, waves:2.** "On a calculator, choose RAD and not DEG."
  I thought: I have never seen these letters. Is this something that I should know?
  Would help: "Calculators can measure a turn in two ways. Choose RAD here, because DEG gives other numbers."

## where-in-the-text

- **Medium, where-in-the-text:9.** "i: the number of a pair of entries, counted from 0" and "The entries 0, 2, 4 and so on have the index 2i and use the sine."
  I thought: Which pair? Nobody has said that entries belong together in pairs. And up to now, the first entry had the index 1, but here there is an entry 0. With pos, 2i, 2i + 1 and the fraction in the exponent, I read this step four times. Step 10 saved me, because it shows i = 0 and i = 1. After it, I could answer step 11.
  Would help: "Here the entries are counted from 0, and two neighbours are a pair. Pair i has the entries 2i and 2i + 1: a sine and a cosine with waves of the same length. For i = 1, these are the entries 2 and 3."

- **Low, where-in-the-text:6.** "training can still find vectors in which later layers can tell token and position apart"
  I thought: Vectors in which layers can tell something? I read it twice.
  Would help: "With so many entries, the vectors that training finds can still keep token and position apart."

## who-looks-at-whom

No problem in this lesson. "The token that looks" and "the token that is looked at" made the two subscripts easy.

## query-and-key

No problem in this lesson. The library helped me, and step 9 answered my question why one vector is not enough.

## three-views

- **Low, three-views:3.** "This 2 is multiplied by every weight in row 2 of W^Q"
  I thought: In step 2, I calculated with a row of X and a *column* of W^Q. Now a number is multiplied by a *row* of W^Q. Is this another calculation? (I could not look up whether Level 2 taught this view.)
  Would help: one more sentence: "This is the same product as in the last step, calculated for all columns at once."

## scores-in-a-table

No problem in this lesson.

## why-the-root

- **Medium, why-the-root:3.** "Suppose that all entries of the query and the key are independent, with the mean 0 and the variance 1."
  I thought: The entries of our queries are fixed numbers, such as 2, 0, 0 and −2. How can one number have a mean and a variance? What is random here? The answer comes ten steps later, in step 13: before training, the weights are random numbers. (I could not look at the lesson "The variance of a sum", which this step names.)
  Would help: "Before training, the weights are random, so the entries of queries and keys are random numbers too. Suppose that they are independent, with the mean 0 and the variance 1."

The rest of this long lesson was easy to follow, because step 2 told me where it goes.

## shares-in-every-row

No problem in this lesson.

## mix-the-values

No problem in this lesson. Step 5 was the first time that I saw what attention is good for.

## whole-formula

No problem in this lesson. I could read the famous formula, and I was a little proud.

## no-looking-ahead

No problem in this lesson. The question why the mask is needed is answered before the mask comes.

## several-heads

No problem in this lesson.

## side-by-side

- **Low, side-by-side:1.** "For “Mia”, this is [0, 1] in head 1"
  I thought: In "The attention formula", the row of "Mia" was [1.57, 0.79]. Why is it [0, 1] now? After a while I remembered the mask. No step shows the result of head 1 again after the mask came.
  Would help: "With the causal mask, “Mia” takes in only its own value in head 1, [0, 1]. In head 2, its row is [2, 1]."

## keep-and-correct

- **Low, keep-and-correct:2.** "A residual is what is left over: the part only calculates the change from its input to the result."
  I thought: Left over from what? The two halves of the sentence did not fit together for me.
  Would help: "A residual is what is left over if you subtract the input from the result. Only this difference has to be calculated by the part."

## layer-norm

- **Low, layer-norm:1.** "This is called layer norm."
  I thought: I know the word "norm": it is the length of a vector, and I used it in this level (close-in-meaning:8). So is a length calculated here? No, it is the z-score.
  Would help: one more sentence: "Here, “norm” is short for “normalization” and does not mean the length of a vector."

## each-row-by-itself

- **Low, each-row-by-itself:3.** "The second neuron has 2, −1, 0 and 0, so it gives a high number for a name if no verb was found."
  I thought: Why "so"? The 2 is for a name, but where do I see "if no verb was found"? The reason comes only at the end of the step.
  Would help: "The second neuron has 2 for the entry “name” and −1 for the entry “verb”. When attention has found a verb, the entry “name” is small. So only a name without a verb before it gets a high number."

## one-block

No problem in this lesson.

## shapes-all-the-way

- **Low, shapes-all-the-way:5.** "W_1 is 4 × 2, so the hidden layer is 3 × 2."
  I thought: Three steps before, W_1^Q was a matrix of head 1. So does W_1 belong to head 1 too? Here the 1 means the first matrix of the feed-forward network.
  Would help: "In the feed-forward network, the 1 and the 2 are not heads: W_1 is the first matrix and W_2 the second one. W_1 is 4 × 2, ..."

## mini-transformer

- **Medium, mini-transformer:8, the help for the symbol P** (also in loss-at-every-place). "The probability of an event, as a number from 0 to 1. The event is written in the brackets. P is a function, so the brackets do not mean a multiplication."
  I thought: The step says that P is a matrix. I tap on the help because I am not sure, and it says that P is a function with brackets. But there are no brackets after P here. Who is right? Z, N and Y have a help for their meaning in this level, and P does not.
  Would help, at the end of the help: "In the lessons about the whole transformer, P is a matrix: each row holds the probabilities of all tokens for the next place."

The lesson itself was clear. To see all parts work one after the other was the best moment of the level.

## loss-at-every-place

No problem in the steps. The help for P is the same as above.

## mini-transformer-writes

No problem in this lesson. Step 10 and the last page told me something useful for my life.

## review-attention

- **Low, review-attention:7.** "Someone removes the positional encodings and the causal mask from a transformer."
  I thought: What does the mask have to do with it? The last token sees all tokens anyway. I looked for a trick and read the question three times.
  Would help: "Someone removes the positional encodings from a transformer with one block. For which two texts does attention then give the last token the same result?"

- **Low, review-attention, last page.** "If a paper says that a model has “12 layers, 12 heads, d = 768”, you know that it has 12 blocks."
  I thought: I did not know that. For me, a layer was a row of neurons, and nobody has said that papers also call a block a layer.
  Would help: "Papers often call a block a layer. So “12 layers, 12 heads, d = 768” means that the model has 12 blocks."
