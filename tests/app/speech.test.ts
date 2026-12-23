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
  ];
  for (const [latex, spoken] of cases) expect(speak(latex)).toBe(spoken);
});

test('text with formulas becomes one sentence', () => {
  expect(speakText('At $-2$, because $\\frac{1}{2}$')).toBe('At negative 2, because one half');
});

test('a command without a spoken form is reported, not guessed', () => {
  expect(unspokenCommands('\\cdot \\wobble')).toEqual(['\\wobble']);
});
