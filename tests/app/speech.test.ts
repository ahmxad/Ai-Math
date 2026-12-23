import { expect, test } from 'vitest';
import { speak, speakText, unspokenCommands } from '../../src/services/speech.ts';

test('formulas are read the way a teacher reads them', () => {
  const cases: [string, string][] = [
    ['-3', 'negative 3'],
    ['1 - 5 = -4', '1 minus 5 equals negative 4'],
    ['\\frac{3}{4}', 'three quarters'],
    ['-\\frac{1}{2}', 'negative one half'],
    ['\\frac{4}{2} = 2', '4 over 2 equals 2'],
    ['\\frac{dy}{dx} = 2 \\cdot x', 'd y, d x equals 2 times x'],
    ['[3, 1]', 'the vector 3, 1'],
    ['[-2, 1]', 'the vector negative 2, 1'],
    ['[3, 1] \\cdot [2, 1] = 7', 'the vector 3, 1 dot the vector 2, 1 equals 7'],
    ['2 \\cdot (-3)', '2 times negative 3'],
    ['2 \\times (x + 1)', '2 times, open bracket, x plus 1, close bracket'],
    ['x^2 + x^{3}', 'x squared plus x cubed'],
    ['x_i', 'x sub i'],
    ['x = 2\\text{: } \\; 2 \\cdot 2 = 4', 'x equals 2: 2 times 2 equals 4'],
    ['−2', 'negative 2'],
    ['f(x) = 2x + 1', 'f of x equals 2 x plus 1'],
    ['f(-2) = 4', 'f of negative 2 equals 4'],
    ['f(g(3))', 'f of, open bracket, g of 3, close bracket'],
    ['a(b + c)', 'a, open bracket, b plus c, close bracket'],
    ['(3, -2)', 'the point 3, negative 2'],
    ['\\max(0, wx + b)', 'the larger of 0 and w x plus b'],
    ['\\lvert -3 \\rvert = 3', 'the absolute value of negative 3 equals 3'],
    ['\\frac{\\Delta y}{\\Delta x}', 'the change in y over the change in x'],
    ['\\log_2 8 = 3', 'log base 2 of 8 equals 3'],
    ['\\log_{10} 0.01 = -2', 'log base 10 of 0.01 equals negative 2'],
    ['-\\log 0.5', 'negative log of 0.5'],
    ['\\log(ab) = \\log a + \\log b', 'log of, open bracket, a b, close bracket equals log of a plus log of b'],
    ['e^{-1}', 'e to the power of negative 1'],
    ['\\sum_{i=1}^{3} x_i', 'the sum from i equals 1 to 3 of x sub i'],
    ['\\sum_i w_i x_i', 'the sum over i of w sub i x sub i'],
    ['u \\cdot v = -2', 'u dot v equals negative 2'],
    ['u_1 \\cdot v_1', 'u sub 1 times v sub 1'],
    ['2 \\cdot v', '2 times v'],
    ['\\lVert v \\rVert = 5', 'the length of v equals 5'],
    ['\\cos(u, v) = 1', 'the cosine of u and v equals 1'],
    ['\\begin{bmatrix} 1 & -2 \\\\ 3 & 4 \\end{bmatrix}', 'the matrix with rows 1, negative 2, then 3, 4'],
    ['QK^{\\top}', 'Q K transposed'],
    ['2 \\times 3', '2 by 3'],
    ['m \\times n', 'm by n'],
    ['3 \\times 10^{-4}', '3 times 10 to the power of negative 4'],
    ['x_1, x_2, \\dots, x_n', 'x sub 1, x sub 2, and so on, x sub n'],
    ['2 \\in \\{1, 2\\}', '2 is in the set of 1, 2'],
    ['v \\in \\mathbb{R}^3', 'v is in R 3'],
    ['W \\in \\mathbb{R}^{2 \\times 3}', 'W is in R 2 by 3'],
    ['P(\\text{rain}) = 0.3', 'P of rain equals 0.3'],
    ['p(x \\mid y)', 'p of x given y'],
    ['P(A, B)', 'P of A and B'],
    ['-\\log p(x)', 'negative log of p of x'],
    ['\\prod_{i=1}^{n} p(x_i)', 'the product from i equals 1 to n of p of x sub i'],
    ['x \\sim p', 'x is drawn from p'],
    ['\\mu - 2', 'mu minus 2'],
    ['\\sigma^2 = 4', 'sigma squared equals 4'],
    ['\\frac{x - \\mu}{\\sigma}', 'x minus mu over sigma'],
    ['\\mathbb{E}[x] = 3', 'the expected value of x equals 3'],
    ['\\mathbb{E}_{x \\sim p}[f(x)]', 'the expected value, where x is drawn from p, of f of x'],
    ['P(x_i \\mid x_1, \\dots, x_{i-1})', 'P of x sub i given x sub 1, and so on, x sub i minus 1'],
    ['x \\sim \\mathcal{N}(0, 1)', 'x is drawn from the normal distribution with mean 0 and variance 1'],
    ['\\mathcal{N}(\\mu, \\sigma^2)', 'the normal distribution with mean mu and variance sigma squared'],
    ["f'(x) = 2x", 'f prime of x equals 2 x'],
    ["f'(g(x)) \\cdot g'(x)", 'f prime of, open bracket, g of x, close bracket times g prime of x'],
    ['\\lim_{h \\to 0} (6 + h) = 6', 'the limit, as h goes to 0, of, open bracket, 6 plus h, close bracket equals 6'],
    ['\\frac{\\partial f}{\\partial w_1}', 'partial f, partial w sub 1'],
    ['\\nabla f = [4, 3]', 'the gradient of f equals the vector 4, 3'],
  ];
  for (const [latex, spoken] of cases) expect(speak(latex)).toBe(spoken);
});

test('text with formulas becomes one sentence', () => {
  expect(speakText('At $-2$, because $\\frac{1}{2}$')).toBe('At negative 2, because one half');
});

test('a command without a spoken form is reported, not guessed', () => {
  expect(unspokenCommands('\\cdot \\wobble')).toEqual(['\\wobble']);
});
