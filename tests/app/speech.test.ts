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
    ['\\max(0, wx + b)', 'the maximum of, open bracket, 0, w x plus b, close bracket'],
    ['\\lvert -3 \\rvert = 3', 'the absolute value of negative 3 equals 3'],
    ['\\frac{\\Delta y}{\\Delta x}', 'the change in y over the change in x'],
    ['\\log_2 8 = 3', 'log base 2 of 8 equals 3'],
    ['\\log_{10} 0.01 = -2', 'log base 10 of 0.01 equals negative 2'],
    ['-\\log 0.5', 'negative log of 0.5'],
    ['\\log(ab) = \\log a + \\log b', 'log of, open bracket, a b, close bracket equals log of a plus log of b'],
    ['e^{-1}', 'e to the power of negative 1'],
    ['\\sum_{i=1}^{3} x_i', 'the sum from i equals 1 to 3 of x sub i'],
    ['\\sum_i w_i x_i', 'the sum over i of w sub i x sub i'],
    ['\\sum_{i \\notin S} x_i', 'the sum over i not in S of x sub i'],
    ['u \\cdot v = -2', 'u dot v equals negative 2'],
    ['u_1 \\cdot v_1', 'u sub 1 times v sub 1'],
    ['2 \\cdot v', '2 times v'],
    ['\\lVert v \\rVert = 5', 'the norm of v equals 5'],
    ['\\operatorname{softmax}\\left(\\frac{s}{T}\\right) V', 'softmax of, open bracket, s over T, close bracket V'],
    ['Q = XW^Q', 'Q equals X W Q'],
    ['e^{-\\infty}', 'e to the power of negative infinity'],
    ['\\operatorname{Concat}(Z_1, Z_2)', 'Concat of Z sub 1, Z sub 2'],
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
    ['f(w, x)', 'f of w and x'],
    ['P_{\\Phi}(y_t \\mid x, y_{<t})', 'P sub Phi of y sub t given x and y before t'],
    ['-\\log p(x)', 'negative log of p of x'],
    ['\\prod_{i=1}^{n} p(x_i)', 'the product from i equals 1 to n of p of x sub i'],
    ['x \\sim p', 'x is sampled from p'],
    ['\\mu - 2', 'mu minus 2'],
    ['\\sigma^2 = 4', 'sigma squared equals 4'],
    // Without the brackets, these would sound like false sentences.
    ['\\frac{x - \\mu}{\\sigma}', 'open bracket x minus mu close bracket over sigma'],
    ['\\frac{4 + 1}{2} = 2.5', 'open bracket 4 plus 1 close bracket over 2 equals 2.5'],
    ['\\frac{4}{4 + 1}', '4 over open bracket 4 plus 1 close bracket'],
    ['\\frac{24}{5 \\cdot 5}', '24 over open bracket 5 times 5 close bracket'],
    ['\\frac{\\sqrt{x + 1}}{2}', 'the square root of open bracket x plus 1 close bracket over 2'],
    ['x^{n - 1}', 'x to the power of open bracket n minus 1 close bracket'],
    ['2^{3 \\cdot 4}', '2 to the power of open bracket 3 times 4 close bracket'],
    ['(-3)^2', 'open bracket, negative 3, close bracket squared'],
    ['-3^2', 'negative 3 squared'],
    ['4 \\cdot (-3)', '4 times negative 3'],
    ['\\hat{y} = 9', 'y hat equals 9'],
    ['w \\leftarrow w - \\eta \\cdot L\'(w)', 'w becomes w minus eta times L prime of w'],
    ['f_\\theta(x)', 'f sub theta of x'],
    ['p_\\theta(y \\mid x)', 'p sub theta of y given x'],
    ['\\nabla L(\\theta_t)', 'the gradient of L of theta sub t'],
    ['\\sum_{i \\in \\mathcal{B}} L_i', 'the sum over i in the batch B of L sub i'],
    ["\\sigma'(x)", 'sigma prime of x'],
    ['\\operatorname{softmax}(s / T)', 'softmax of, open bracket, s over T, close bracket'],
    ['H(y, p)', 'H of y and p'],
    ['\\mathbb{E}[x] = 3', 'the expected value of x equals 3'],
    ['\\mathbb{E}_{x \\sim p}[f(x)]', 'the expected value, where x is sampled from p, of f of x'],
    ['P(x_i \\mid x_1, \\dots, x_{i-1})', 'P of x sub i given x sub 1, and so on, x sub open bracket i minus 1 close bracket'],
    ['x \\sim \\mathcal{N}(0, 1)', 'x is sampled from the normal distribution with mean 0 and variance 1'],
    ['\\mathcal{N}(\\mu, \\sigma^2)', 'the normal distribution with mean mu and variance sigma squared'],
    ["f'(x) = 2x", 'f prime of x equals 2 x'],
    ["f'(g(x)) \\cdot g'(x)", 'f prime of, open bracket, g of x, close bracket times g prime of x'],
    ['\\lim_{h \\to 0} (6 + h) = 6', 'the limit, as h goes to 0, of, open bracket, 6 plus h, close bracket equals 6'],
    ['\\frac{\\partial f}{\\partial w_1}', 'partial f, partial w sub 1'],
    ['\\nabla f = [4, 3]', 'the gradient of f equals the vector 4, 3'],
    ['\\nabla_\\theta L(\\theta)', 'the gradient, for theta, of L of theta'],
    ['\\lVert v \\rVert_2^2', 'the squared 2 norm of v'],
    ['\\lVert v \\rVert^2', 'the squared norm of v'],
    ['\\lvert S \\rvert = 3', 'the size of S equals 3'],
    ['x^{(3)}_2', 'x number 3 sub 2'],
    ['\\mathbf{x} \\cdot \\mathbf{1}', 'bold x dot bold 1'],
    // Only the capital letter says that it is a matrix.
    ['\\mathbf{h} = \\mathbf{W} \\mathbf{x}', 'bold h equals bold capital W bold x'],
    ['\\sim 100', 'about 100'],
    ['\\sqrt{2} \\approx 1.4, \\quad \\sim 100', 'the square root of 2 is about 1.4, about 100'],
    ['3 \\times ?', '3 by ?'],
    ['f(a, \\sqrt{1 - a} \\, b, t)', 'f of a and the square root of open bracket 1 minus a close bracket b, t'],
    ['\\sqrt{a + b}', 'the square root of open bracket a plus b close bracket'],
    ['\\sqrt{9 + 16} = 5', 'the square root of open bracket 9 plus 16 close bracket equals 5'],
    ['\\sqrt{x_1} \\, \\mathbf{x}', 'the square root of open bracket x sub 1 close bracket bold x'],
    ['\\sqrt{x_1} + 2', 'the square root of open bracket x sub 1 close bracket plus 2'],
    ['\\sqrt{x_1} = 2', 'the square root of x sub 1 equals 2'],
    ['q \\cdot k', 'q dot k'],
    ['\\theta_{t-1} - 1', 'theta sub open bracket t minus 1 close bracket minus 1'],
    ['f(a + b, t)', 'f of, open bracket, a plus b, t, close bracket'],
    ['x_{1:T}', 'x sub 1 to T'],
    ['\\mathbf{x} \\in \\mathbb{R}^d', 'bold x is in R d'],
    ['\\theta^* = \\argmin_\\theta L(\\theta)', 'theta star equals the arg min, over theta, of L of theta'],
    ['\\hat{m}_t \\coloneqq \\bar{\\alpha}_t', 'm hat sub t is defined as alpha bar sub t'],
    ['D_{\\mathrm{KL}}(p \\,\\|\\, q)', 'the K L divergence of p and q'],
    ['\\int p(x) \\cdot x^2 \\, dx', 'the integral of p of x times x squared d x'],
    ['\\mathcal{N}(\\mathbf{x}; \\boldsymbol{\\mu}, \\sigma^2 \\mathbf{I})', 'the normal distribution of bold x, with mean bold mu and variance sigma squared bold capital I'],
    ['\\{(x^{(i)}, y^{(i)})\\}_{i=1}^{n}', 'the set of the pair x number i, y number i, for i equals 1 to n'],
    ['\\operatorname{softmax}(QK^T)', 'softmax of, open bracket, Q K transposed, close bracket'],
    ['\\min(d, k)', 'the smaller of d and k'],
    [
      '\\max_{\\Phi} \\sum_{(x,y) \\in \\mathcal{Z}} \\sum_{t=1}^{\\lvert y \\rvert} \\log(P_\\Phi(y_t \\mid x, y_{<t}))',
      'the largest value, over Phi, of the sum over the pair x, y in curly Z of the sum from t equals 1 to the size of y of log of, open bracket, P sub Phi of y sub t given x and y before t, close bracket',
    ],
    [
      '\\mathbb{E}_{t, \\mathbf{x}_0}[\\lVert \\boldsymbol{\\epsilon} - \\boldsymbol{\\epsilon}_\\theta(\\mathbf{x}_0, t) \\rVert^2]',
      'the expected value over t, bold x sub 0, of the squared norm of, open bracket, bold epsilon minus bold epsilon sub theta of bold x sub 0 and t, close bracket',
    ],
  ];
  for (const [latex, spoken] of cases) expect(speak(latex)).toBe(spoken);
});

test('text with formulas becomes one sentence', () => {
  expect(speakText('At $-2$, because $\\frac{1}{2}$')).toBe('At negative 2, because one half');
  expect(speakText('A **matrix** has the size $2$')).toBe('A matrix has the size 2');
});

test('waves, and the formula for the places in a text, are read in words', () => {
  expect(speak('\\sin(0) = 0, \\quad \\cos(0) = 1')).toBe('the sine of 0 equals 0, the cosine of 0 equals 1');
  expect(speak('\\text{PE}_{(\\text{pos}, 2i)} = \\sin(\\text{pos} / 100)')).toBe('PE sub the pair pos, 2 i equals the sine of pos over 100');
});

test('a listener hears where an absolute value, a maximum and a logarithm end', () => {
  expect(speak('\\lvert -4 + 1 \\rvert = 5')).toBe('the absolute value of open bracket negative 4 plus 1 close bracket equals 5');
  expect(speak('\\lvert -4 \\rvert + 1 = 5')).toBe('the absolute value of negative 4 plus 1 equals 5');
  expect(speak('\\max(0, x + 1)')).toBe('the maximum of, open bracket, 0, x plus 1, close bracket');
  expect(speak('\\max(0, x) + 1')).toBe('the maximum of 0 and x plus 1');
  expect(speak('\\sin(x + 6.28)')).toBe('the sine of, open bracket, x plus 6.28, close bracket');
  expect(speak('p(1 - p)')).toBe('p, open bracket, 1 minus p, close bracket');
  expect(speak('p(x)')).toBe('p of x');
  expect(speak('q(x)')).toBe('q of x');
  expect(speak('\\log_2 \\frac{8}{2}')).toBe('log base 2 of open bracket 8 over 2 close bracket');
  expect(speak('\\log \\frac{1}{2}')).toBe('log of one half');
});

test('a command without a spoken form is reported, not guessed', () => {
  expect(unspokenCommands('\\cdot \\wobble')).toEqual(['\\wobble']);
});
