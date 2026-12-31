# Beginner test, sweep 2

"Read" means: whole file once from the start, then the named steps slowly.

## Lessons

- groups: read step 9. No problem.
- how-often-it-fits: read step 8. No problem.
- root: read step 10. No problem.
- review-functions: read step 9. No problem.
- which-shapes-fit: read page. No problem.
- turn-it-around: read step 4. 1 Low.
- spreads-add: read step 4 and page. No problem.
- bell: read step 11. No problem.
- derivative: read step 10. No problem.
- power-rule: read step 7. 1 Low.
- moved-and-stretched: read step 8. No problem.
- slope-of-the-log: read step 8. No problem.
- model-with-its-weights: read step 5. No problem.
- squash: read step 2. 1 Medium.
- small-network: read steps 4 and 6. No problem.
- small-network-back: read steps 3, 4 and 10. No problem.
- sharper-or-flatter: read step 9. No problem.
- cross-entropy: read step 2. No problem.
- prediction-minus-truth: read step 9. 1 Medium.
- next-word: read step 6. No problem.
- waves: read step 6. 1 Medium.
- where-in-the-text: read steps 9 and 10. Step 9: 1 Low. Step 10: no problem.
- three-views: read step 7. No problem.
- why-the-root: read steps 7 and 9. Step 7: 1 Low. Step 9: no problem.
- several-heads: read step 4. 1 Medium.
- layer-norm: read step 6. No problem.
- shapes-all-the-way: read step 3. No problem.
- review-attention: read steps 6, 11 and 12. No problem.
- is-defined-as: read steps 3 and 4. No problem.
- small-letters: read step 2. 1 Low.
- bold-letters: read step 5. No problem.
- which-length: read step 6. No problem.
- hats-and-stars: read step 7. 1 Low.
- other-ways-to-write: read steps 5 and 6. No problem.
- in-proportion: read step 9. No problem.
- under-the-e: read step 9. No problem.
- log-likelihood: read step 10. 1 Low.
- what-is-assumed: read step 3. No problem.
- how-it-grows: read step 7. No problem.
- read-a-loss: read step 3. No problem.
- fair-start: read steps 6, 7, 9 and 10. Step 6: 1 Medium. Steps 7, 9 and 10: no problem.
- read-adam: read step 3. No problem.

Total: 42 lessons, 12 findings: 0 High, 5 Medium, 7 Low.

Limits: I read the picture descriptions, not the pictures. The symbol help repeats in most files, so I read each symbol once and then only skimmed it. The files do not mark which symbols are new. In squash:2, I judge the place of the formula from the file, not from the app.

## Findings

### turn-it-around:4 (Low)
- Words: "You can calculate “both” in two ways, and the results must be equal."
- What I thought: Both what? Both probabilities? Only at "These are the same 8 emails" did I see that it is the probability that an email is spam and also has the word.
- Would help: "The probability that both happen can be calculated in two ways, and the results must be equal."

### power-rule:7 (Low)
- Words: "In x · x · x, all three factors grow by h. The growth of one factor adds h · x · x"
- What I thought: Before, I saw strips in a picture. Now there are factors and no picture. I had to find out myself that the two strips of the square also came from its two factors, one strip each.
- Would help: end the first paragraph with "Each of the two factors has added one strip." Then the three factors follow by themselves.

### squash:2 (Medium)
- Words: "e^(-x) is always above zero, so the denominator is always larger than 1. … If you multiply the numerator and the denominator by e^x, you get e^x over 1 + e^x"
- What I thought: Which denominator? The formula stands only at the bottom, after "Read it aloud", so I had to scroll down and start again. Then I tried the multiplication: the lower part gives e^x + e^(-x) times e^x. Nobody says that this last product is 1. I had to remember that exponents are added and that e^0 is 1.
- Would help: "In the formula below, e^(-x) is always above zero, so the denominator is larger than 1." And: "If you multiply the numerator and the denominator by e^x, then e^(-x) becomes e^0 = 1, and you get …"

### prediction-minus-truth:9 (Medium)
- Words: "If only its own logit changes, the curve of p is a sigmoid, only further to the left or right, because the other powers in the softmax stay the same."
- What I thought: I read this three times. Two times "only", then a curve that I do not see in the picture (the picture shows two bars), and the reason comes last. After it, the numbers were easy again.
- Would help: "Let only the logit of this word change. Then the other powers in the softmax stay the same, and p follows the curve of the sigmoid, moved to the left or right."

### waves:6 (Medium)
- Words: "You know the cosine of two vectors. It is this function too. … The input is the distance along the edge of the wheel from one tip to the other."
- What I thought: What is "it"? The cosine of vectors was a dot product divided by norms, and now it is a wave? I read it several times and still only believed it. There is no example that I could check with what I know.
- Would help: "The cosine of two vectors is the same function. … If both arrows have the same direction, this distance is 0, and cos(0) = 1, as you know from the vectors."

### where-in-the-text:9 (Low)
- Words: "and two slow ones, sin(pos/100) and cos(pos/100). The formula says this for every d."
- What I thought: In the formula I see 10000, and here 100. Did I miss something? I looked for the 100 in this step and felt stupid. The next step explains it, but I did not know that.
- Would help: add "The next step shows where the 100 comes from."

### why-the-root:7 (Low)
- Words: "If only its own score changes, the curve of an attention weight p is a sigmoid, only further to the left or right, because the other powers in the softmax stay the same."
- What I thought: The same heavy sentence as in "The gradient of cross-entropy". The second time I knew it a little, but the picture shows another curve (a hill, not the S of the sigmoid), so I looked for the sigmoid in the wrong place.
- Would help: "Let only its own score change. Then the other powers in the softmax stay the same, and p follows the curve of the sigmoid, moved to the left or right. So its slope is p(1 − p). The picture shows this slope."

### several-heads:4 (Medium)
- Words: question: "From which token does the last “Tom” take in the most in head 2?", with the picture "X. Tom: 2, 0, minus 1, minus 1. helps: 0, 2, minus 1, 0. Tom: 2, 0, minus 1, 1." Hint: "What is the first entry of the key at position 1, and at position 3?"
- What I thought: The step before said that only the first entry of a key counts. In the picture the first entries are 2, 0 and 2, so I took "The same from both names". The hint sends me to the same column again. But the picture shows X, not the keys, and the keys 2, 0 and -2 are only in the step before.
- Would help: show the three keys in the picture instead of X, or add to the question: "The picture shows X. Its last entry says the position, and the keys come from it as in the last step."

### small-letters:2 (Low)
- Words: feedback: "x is a vector, so the 4 is the index of one of its entries." And: "Is it a vector, a plain number, a matrix or the parameters?"
- What I thought: But I learned that theta is one vector too, with all weights in it. So theta with a 4 could also be the fourth weight. The reason "x is a vector" does not separate the two for me.
- Would help: "For theta, papers usually count the updates with this number. For another vector, such as x, it is the index of an entry."

### hats-and-stars:7 (Low)
- Words: hint: "Begin with the hat. What does it mean in ŷ?"
- What I thought: In ŷ it means the prediction. But no choice says "prediction". I had to go back to the step about the hat to find the word "estimate", and nobody told me that a prediction is an estimate.
- Would help: "Begin with the hat. What did you calculate from the heights of a few adults?"

### log-likelihood:10 (Low)
- Words: feedback for "negative log-likelihood" with "a goal": "One of these names belongs to a number, and the other one to a goal."
- What I thought: Which two names? I had joined one name with one description, so I saw only one name. I guessed that "maximum likelihood" is the other one.
- Would help: "The negative log-likelihood is a number that you can calculate. Only one of the four names is a goal."

### fair-start:6 (Medium)
- Words: "With β = 0.9, it has the factor 0.81 after two updates, and the two slopes have 0.09 and 0.1. Together, this is 1."
- What I thought: 0.81 is 0.9 times 0.9, good. But where does 0.09 come from, and why do two slopes have different factors? I read it several times until I saw that the first slope got 0.1 and was then multiplied by 0.9.
- Would help: "After two updates with β = 0.9, it has the factor 0.9 · 0.9 = 0.81. The first slope has 0.1 · 0.9 = 0.09, and the new one has 0.1. Together, this is 1."
