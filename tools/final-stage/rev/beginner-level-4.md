# Level 4, read as a beginner (an AI playing one)

| Lesson | High | Medium | Low |
|---|---|---|---|
| slope-between | 0 | 0 | 0 |
| slope-at-a-place | 0 | 0 | 0 |
| closer-and-closer | 0 | 1 | 1 |
| derivative | 0 | 0 | 1 |
| power-rule | 0 | 1 | 0 |
| moved-and-stretched | 0 | 0 | 1 |
| slopes-add | 0 | 0 | 1 |
| its-own-slope | 0 | 0 | 2 |
| slope-of-the-log | 0 | 1 | 0 |
| slopes-multiply | 0 | 0 | 0 |
| chain-rule | 0 | 1 | 0 |
| long-chains | 0 | 0 | 1 |
| one-at-a-time | 0 | 1 | 0 |
| slope-for-a-weight | 0 | 0 | 0 |
| two-paths | 0 | 0 | 0 |
| both-factors-move | 0 | 0 | 1 |
| backwards | 0 | 0 | 0 |
| gradient | 0 | 0 | 0 |
| steepest-way | 0 | 1 | 1 |
| lowest-place | 0 | 0 | 0 |
| all-slopes-zero | 0 | 0 | 2 |
| review-change | 0 | 0 | 1 |
| **Sum** | **0** | **6** | **12** |

No problem in: slope-between, slope-at-a-place, slopes-multiply, slope-for-a-weight, two-paths, backwards, gradient, lowest-place.

## Medium

### closer-and-closer:8 (question)
- Words: “What is lim h→0 ((5 + h)² − 25)/h?”
- I thought: This is the whole question, without one word around it. The only limit that I had seen was the short one, lim (2 + h) = 2. Where do 5 and 25 come from? Only after an answer do I read that this is “the slope of y = x² at x = 5”. Before that, it looked like an exam, and I wanted to stop.
- Would help: “Now take the point of y = x² at x = 5, where the height is 25. What is the slope there, lim h→0 ((5 + h)² − 25)/h?”

### power-rule:7
- Words: “In x · x · x, each of the three factors grows by h. Each time, this adds about x² · h, which is h times the other two.”
- I thought: Each time of what? The other two what? The square with its two strips was clear, but for three factors there is no picture and no calculation. I read it three times, and then I only believed it.
- Would help: “In x · x · x, first let only one factor grow by h. This adds h · x · x, which is x² · h. The same happens for each of the three factors, so together it is about 3x² · h, and the slope is 3x².”

### slope-of-the-log:4
- Words: “log x undoes eˣ, so inputs and outputs change places, and the curves are mirror images.”
- I thought: The parabola had two mirror images, left and right. These two curves are not left and right of each other. Where is the mirror? And why does the 4 up become 4 to the right? The numbers at the end are clear, but I had to find the reason for them myself.
- Would help: “log x undoes eˣ, so inputs and outputs change places. A step up on one curve is a step to the right on the other one.” Then the sentences with 4 and 1 follow by themselves.

### chain-rule:10
- Words: “At w = 3, the error is 3 · 3 − 7 = 2, so the slope is 2 · 2 · 3 = 12.” and, below it, “dy/dw”
- I thought: The input is 3 and the weight is 3 too. Is the last 3 in 2 · 2 · 3 the input or the weight? And which 2 is the error? The sentence before says that it is the input, but the numbers cannot show it. In question 11 I was not sure if I must multiply by 4 or by 3. A small thing on top: dw is new here. Until now it was always dx.
- Would help: four different numbers, for example the input 3, the right answer 11 and w = 4: “The error is 3 · 4 − 11 = 1, so the slope is 2 · 1 · 3 = 6: the 2 from the square, the error 1 and the input 3.” And: “The variable is w here, so we write dw instead of dx.”

### one-at-a-time:1 (and step 8)
- Words: “The function f(x, y) = x² + 3y has two inputs.”
- I thought: In all lessons of this level, y was the height, the result, as in dy/dx. Now y goes in. I looked for the equation y = ... and did not find it. In step 8 of the same lesson, y is the output of the neuron again. The symbol help for y says only “Often y is calculated from x”.
- Would help: in step 1, “The function f(x, y) = x² + 3y has two inputs. So y is not the height here, but a second input.” In step 8, “Here y is the output again: y = w₁x₁ + w₂x₂ + b.”

### steepest-way:7
- Words: “The gradient [3, 4] has the length 5, so in its direction, the slope is 5. This fits the score of the move [3, 4], which also has the length 5: 5 · 5 = 25.”
- I thought: Why “so”? What is a slope in a direction? I know a slope as “how much higher with one step to the right”, but here I walk diagonally. Then 5 · 5 has two different fives, and I could not see which is which. I can answer question 8 (calculate the length), but without knowing why.
- Would help: “The move [3, 4] is 5 steps long, and its score is 25. So with each step in this direction, you get 25/5 = 5 higher. This slope, 5, is exactly the length of the gradient.”

## Low

- **closer-and-closer:6**, “Because 2h/h is 2 and h²/h is h, the slope between the two points is 2 + h.” I did not remember that I may divide the two parts of a numerator one by one, and Levels 1 to 3 did not show it with letters. Question 10 depends on it. Better: “Divide each part of the numerator by h: 2h/h is 2, and h²/h is h. So the slope is 2 + h.”
- **derivative:4**, “Think of dx as a tiny step to the right [...] dy/dx looks like a fraction, but it is a single sign for the limit.” First I shall think of two things, then it is only one. In long-chains:3 I shall look at the “denominator” and the “numerator” of it again. Better: “dy/dx is a single sign for the limit. Its form reminds you where it comes from: a tiny change in y, divided by a tiny change in x.”
- **moved-and-stretched:9**, “If a loss is multiplied by 10 [...] Its lowest point stays at the same x, as here for half of a loss.” The text says 10 and the picture shows one half, so I looked for the 10. Better: “The picture shows a loss and half of it. All slopes are half as large, but the lowest point stays at the same x. With the factor 10, all slopes are 10 times as large.”
- **slopes-add:8**, “Which of these functions can you differentiate with the sum rule?” The right choice contains 2ˣ, and I have not learned its derivative. So I thought “none”. Better: “For which of these functions does the sum rule help?”
- **its-own-slope:2**, “For the base 3, this number is about 1.10.” Which number? I had to go back a step. Better: “For the base 2, the slope is the height times 0.69. For the base 3, it is the height times about 1.10.”
- **its-own-slope, last page**, “Explain why this saves work in training”. In a list, “this” has nothing before it. Better: “Explain why the slope of eˣ saves work in training”.
- **long-chains:6**, “eˣ divided by the sum of 1 and eˣ. Both are above zero”. Both of what: the 1 and the eˣ, or the eˣ and the sum? Better: “1 and eˣ are both above zero, so the result is the share of eˣ in their sum.”
- **both-factors-move:10**, “multiplies a share, which says how much, by a value, which says what.” “Says what” sounds as if the sentence stops too early. Better: “multiplies a share, which says how much the word takes in, by a value, which is the information itself.”
- **steepest-way:3**, “It follows from a rule about dot products, and a computer program has checked the proof.” Which rule? One step earlier, the reason was the cosine. I thought that this was a new reason that I had missed. Better: “The reason is the cosine from the last step. A computer program has checked the proof.”
- **all-slopes-zero:1**, “The numbers above the columns are the values of x.” And the numbers of the rows? They also go from 2 down to −2, the other way round than x. Better: add “and the numbers beside the rows are the values of y, with the largest at the top.” (I cannot see if the picture shows them.)
- **all-slopes-zero:10** (question), “A model always predicts the same number b [...] (b − 1)² + (b − 2)² + (b − 9)²”. The lesson is about two inputs and saddles, and suddenly there is one variable and three squares. No step showed such a sum. I can do it, but it is the longest calculation of the lesson. Better: one sentence before the question, “Here only b changes. Differentiate each square, add the three slopes, and ask where the sum is 0.”
- **review-change, title**, “Review of calculus”. This word is in no lesson of Levels 1 to 4 before this title. I got a small shock: did I miss a lesson? Better: “Review of slopes and derivatives”, or one sentence, “Everything in this level together is called calculus.”

## What was good

- The way from two points, to a point that comes closer, to 2x is slow enough. This was my big fear, and it was not terrible.
- The flour, the loaves and the cakes explain “multiply along a path, add where paths meet” better than any formula. The strips on the rectangle do the same for the product rule.
- backwards was the lesson that I feared most. The numbers 4, 24, 20 and 60 come one after the other, and I could do both questions alone.
- The feedback names the calculation that I really did (“If you use 2 as the input of both functions, you get 48”). None of it made me feel stupid.
- vanishing gradient: the first word is explained at once, the second one is promised for later, and the promise is kept in gradient:8.

## What I did not do

- I saw only the descriptions of the pictures, not the pictures, and could not move anything.
- The symbol help repeats in every lesson. I read it completely in the first two lessons, then only the new signs.
- I did not check the feedback for “anything else” against answers of my own.
