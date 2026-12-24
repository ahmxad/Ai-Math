"""Proves the answer keys in the curriculum with SymPy.

    .venv/bin/python scripts/verify-answers.py [--strict] [content directory]
    .venv/bin/python scripts/verify-answers.py --smoke

Expressions are JSON trees (`Expr` in src/contracts/curriculum.ts). They are translated
through a fixed table of operations; content is never evaluated as code.
"""

import json
import os
import random
import sys
from multiprocessing import Pool
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
if Path(sys.prefix).resolve() != REPO / ".venv":
    sys.exit("verify-answers must run from this checkout's .venv. Run: npm run setup")

import sympy as sp  # noqa: E402  (after the .venv check, so a global SymPy is never used)

# Keeps a typo such as 9^9^9 from hanging the check.
MAX_EXPONENT = 1000
# The same numbers in every run, so that a failure can be repeated.
SEED = 20261223

UNARY = {
    "neg": lambda a: -a,
    "sqrt": sp.sqrt,
    "abs": sp.Abs,
    "exp": sp.exp,
    "sin": sp.sin,
    "cos": sp.cos,
    "tan": sp.tan,
    "tanh": sp.tanh,
}
NARY = {"add": sp.Add, "mul": sp.Mul, "max": sp.Max, "min": sp.Min}
CONSTANTS = {"pi": sp.pi, "e": sp.E}


class SpecError(Exception):
    """The answer specification itself is malformed."""


class Mismatch(Exception):
    """The specification is well formed but mathematically wrong."""

    def __init__(self, expected, actual):
        super().__init__(f"expected {expected}, verification gives {actual}")


# --------------------------------------------------------------- parsing


def fields(node, required, optional=()):
    """Returns the required fields of an object, rejecting missing or unknown ones."""
    if not isinstance(node, dict):
        raise SpecError(f"expected an object, got {node!r}")
    missing = set(required) - node.keys()
    unknown = node.keys() - set(required) - set(optional)
    if missing or unknown:
        raise SpecError(f"missing fields {sorted(missing)}, unknown fields {sorted(unknown)} in {node}")
    return [node[name] for name in required]


def symbol(name, positive):
    if not isinstance(name, str) or not name.isidentifier():
        raise SpecError(f"invalid variable name {name!r}")
    return sp.Symbol(name, real=True, positive=True if name in positive else None)


def parse(node, positive=()):
    """Translates an expression tree into a finite, real SymPy expression."""
    op = node.get("op") if isinstance(node, dict) else None
    if op == "rat":
        _, num, den = fields(node, ["op", "num", "den"])
        # `type` rather than isinstance: bool is an int, and floats are never exact.
        if type(num) is not int or type(den) is not int or den < 1:
            raise SpecError(f"a rational needs integer num and positive integer den: {node}")
        return sp.Rational(num, den)
    if op == "var":
        return symbol(fields(node, ["op", "name"])[1], positive)
    if op == "const":
        name = fields(node, ["op", "name"])[1]
        if name not in CONSTANTS:
            raise SpecError(f"unknown constant {name!r}")
        return CONSTANTS[name]
    if op in NARY:
        args = fields(node, ["op", "args"])[1]
        if not isinstance(args, list) or len(args) < 2:
            raise SpecError(f"{op} needs at least two args")
        result = NARY[op](*(parse(arg, positive) for arg in args))
    elif op in ("sub", "div"):
        _, left, right = fields(node, ["op", "left", "right"])
        left, right = parse(left, positive), parse(right, positive)
        if op == "div" and sp.simplify(right) == 0:
            raise SpecError("division by zero")
        result = left - right if op == "sub" else left / right
    elif op == "pow":
        _, base, exponent = fields(node, ["op", "base", "exponent"])
        base, exponent = parse(base, positive), parse(exponent, positive)
        if exponent.is_number and abs(exponent) > MAX_EXPONENT:
            raise SpecError(f"exponent larger than {MAX_EXPONENT}")
        result = base**exponent
    elif op in UNARY:
        result = UNARY[op](parse(fields(node, ["op", "arg"])[1], positive))
    elif op == "log":
        arg = parse(fields(node, ["op", "arg"], ["base"])[1], positive)
        base = parse(node["base"], positive) if "base" in node else sp.E
        if base == 1 or base.is_nonpositive or arg.is_nonpositive:
            raise SpecError("log needs a positive argument and a positive base other than 1")
        result = sp.log(arg, base)
    else:
        raise SpecError(f"unknown operation {op!r}")
    if result.has(sp.nan, sp.zoo, sp.oo, -sp.oo) or result.is_real is False:
        raise SpecError(f"{op} does not give a finite real number")
    return result


# ------------------------------------------------------------- comparing


def equivalent(a, b):
    difference = sp.simplify(a - b)
    # `equals` returns None when it cannot decide; an unproven answer counts as wrong.
    return difference == 0 or difference.equals(0) is True


def require_equal(expected, actual):
    if not equivalent(expected, actual):
        raise Mismatch(expected, sp.simplify(actual))


def try_numbers(expected, actual):
    """Compares two formulas at random numbers: a second opinion that does not trust `simplify`."""
    variables = sorted(expected.free_symbols | actual.free_symbols, key=str)
    if not variables:
        return
    numbers = random.Random(SEED)
    tried = 0
    for _ in range(60):
        at = {
            v: sp.Rational(numbers.randint(1 if v.is_positive else -30, 30), numbers.randint(1, 6)) for v in variables
        }
        left, right = (sp.N(side.subs(at, simultaneous=True), 40) for side in (expected, actual))
        if not (left.is_real and right.is_real and left.is_finite and right.is_finite):
            continue  # For example a division by zero: the formula says nothing here.
        if abs(left - right) > sp.Float("1e-25", 40) * (1 + abs(left)):
            raise Mismatch(f"{left} at {at}", right)
        tried += 1
    if tried < 10:
        raise SpecError(f"only {tried} of 60 random numbers could be tried, list the variables in `positive`")


def run_check(check):
    """Verifies one AnswerCheck and returns the proven answer."""
    kind = check.get("kind") if isinstance(check, dict) else None
    positive = check.get("positive", ()) if kind else ()

    def expr(name):
        return parse(check[name], positive)

    if kind in ("numeric", "symbolic"):
        fields(check, ["kind", "expression", "expected"], ["positive"])
        expected, actual = expr("expected"), expr("expression")
        if kind == "numeric" and (expected.free_symbols or actual.free_symbols):
            raise SpecError("a numeric check cannot contain variables")
    elif kind == "substitution":
        fields(check, ["kind", "expression", "at", "expected"], ["positive"])
        expression = expr("expression")
        at = {symbol(name, positive): parse(value, positive) for name, value in check["at"].items()}
        unused = at.keys() - expression.free_symbols
        if not at or unused:
            raise SpecError(f"`at` must list variables of the expression, unused: {sorted(map(str, unused))}")
        expected, actual = expr("expected"), expression.subs(at, simultaneous=True)
    elif kind == "derivative":
        fields(check, ["kind", "expression", "variable", "expected"], ["positive", "at"])
        variable = symbol(check["variable"], positive)
        expression = expr("expression")
        expected, actual = expr("expected"), sp.diff(expression, variable)
        if "at" in check:
            require_differentiable(expression, variable, expr("at"))
            actual = actual.subs(variable, expr("at"))
    elif kind == "equation":
        fields(check, ["kind", "left", "right", "variable", "solutions"], ["positive"])
        return check_equation(check, positive)
    else:
        raise SpecError(f"unknown check kind {kind!r}")
    if actual.has(sp.nan, sp.zoo, sp.oo, -sp.oo):
        raise SpecError("the expression is undefined at this point")
    require_equal(expected, actual)
    try_numbers(expected, actual)
    return expected


def require_differentiable(expression, variable, point):
    """SymPy reports 0 for the slope of |x| at its corner; compare both one-sided slopes instead."""
    if not expression.has(sp.Abs, sp.Max, sp.Min):
        return
    # limit() cannot take Max or Min, and goes wrong on their Piecewise form; Abs is reliable.
    expression = expression.rewrite(sp.Abs)
    h = sp.Symbol("h", positive=True)
    here = expression.subs(variable, point)
    right = sp.limit((expression.subs(variable, point + h) - here) / h, h, 0, "+")
    left = sp.limit((here - expression.subs(variable, point - h)) / h, h, 0, "+")
    if not equivalent(left, right):
        raise SpecError(f"not differentiable at {point}: slope {left} from the left, {right} from the right")


def check_equation(check, positive):
    variable = symbol(check["variable"], positive)
    difference = parse(check["left"], positive) - parse(check["right"], positive)
    expected = [parse(solution, positive) for solution in check["solutions"]]
    domain = sp.Interval.open(0, sp.oo) if variable.is_positive else sp.S.Reals
    found = sp.solveset(difference, variable, domain)
    if found is not sp.S.EmptySet and not isinstance(found, sp.FiniteSet):
        raise Mismatch(expected, found)
    # The same number can be written in different ways, so match pairwise.
    same_size = len(found) == len(expected)
    if not same_size or not all(any(equivalent(e, f) for e in expected) for f in found):
        raise Mismatch(expected, list(found))
    return expected[0] if len(expected) == 1 else expected


# ------------------------------------------------------------ lesson steps


def require_single(proven):
    if isinstance(proven, list):
        raise SpecError("the answer is one number, so the equation must have exactly one solution")
    return proven


def check_close(answer, proven, tolerance):
    """The learner-facing answer must be the proven one, or within the stated rounding."""
    if tolerance is None:
        require_equal(proven, answer)
    elif not sp.Abs(answer - proven) <= tolerance:
        raise Mismatch(f"{proven} ± {tolerance}", answer)


def verify_mcq(step):
    if step["verification"]["kind"] != "machine":
        return 0
    check = step["verification"]["check"]
    proven = require_single(run_check(check))
    for choice in step["choices"]:
        if "value" not in choice:
            raise SpecError(f"choice {choice['id']!r} has no value")
        value = parse(choice["value"], check.get("positive", ()))
        if equivalent(value, proven) != choice["correct"]:
            state = "correct" if choice["correct"] else "wrong"
            raise Mismatch(f"choice {choice['id']!r} to be {state}", f"choice value {value}, answer {proven}")
    return 1


def verify_tap_build(step):
    # shortcut: proves the statements, not that the tokens spell them; the reviewer compares the two.
    if step["verification"]["kind"] != "machine":
        return 0
    run_check(step["verification"]["check"])
    for mistake in step.get("mistakes", ()):
        if mistake["check"] is None:
            continue
        try:
            run_check(mistake["check"])
        except Mismatch:
            continue
        raise Mismatch(f"mistake {mistake['order']} to be false", "a true statement")
    return 1


def verify_match_pairs(step):
    if step["verification"]["kind"] != "pairs":
        return 0
    pairs = [(p["id"], parse(p.get("leftValue")), parse(p.get("rightValue"))) for p in step["pairs"]]
    for left_id, left, _ in pairs:
        for right_id, _, right in pairs:
            if equivalent(left, right) != (left_id == right_id):
                raise Mismatch(f"{left_id!r} to match only its own right side", f"{left_id!r} = {left}, {right_id!r} = {right}")
    return 1


def verify_fill_number(step):
    proven = require_single(run_check(step["check"]))
    tolerance = parse(step["tolerance"]) if "tolerance" in step else None
    check_close(parse(step["answer"]), proven, tolerance)
    for mistake in step["mistakes"]:
        value = parse(mistake["value"])
        accepted = equivalent(value, proven) if tolerance is None else sp.Abs(value - proven) <= tolerance
        if accepted:
            raise Mismatch(f"mistake {value} to be wrong", f"the correct answer {proven}")
    return 1


def verify_slider_lab(step):
    for parameter in step["parameters"]:
        low, high, size, initial = (parse(parameter[name]) for name in ("min", "max", "step", "initial"))
        if not (low < high and size > 0 and low <= initial <= high):
            raise SpecError(f"slider {parameter['id']!r} needs min < max, step > 0 and initial in range")
    goal = step["goal"]
    if goal is None:
        return 0
    sliders = {p["id"]: tuple(parse(p[name]) for name in ("min", "max", "step")) for p in step["parameters"]}

    def reaches(parameter_id, value, tolerance):
        low, high, size = sliders[parameter_id]
        nearest = low + size * sp.floor((value - low) / size + sp.Rational(1, 2))
        return low <= nearest <= high and sp.Abs(nearest - value) <= tolerance

    targets = {}
    for goal_target in goal["targets"]:
        proven = require_single(run_check(goal_target["check"]))
        target = parse(goal_target["target"])
        tolerance = parse(goal_target["tolerance"]) if "tolerance" in goal_target else None
        check_close(target, proven, tolerance)
        if not reaches(goal_target["parameterId"], target, tolerance or 0):
            raise SpecError(f"the slider cannot reach its target {target}")
        targets[goal_target["parameterId"]] = (proven, tolerance or 0)
    for mistake in goal["mistakes"]:
        values = {name: parse(value) for name, value in mistake["values"].items()}
        for name, value in values.items():
            if not reaches(name, value, 0):
                raise SpecError(f"the slider cannot reach the mistake {name} = {value}")
        # Wrong only if some named value misses its target; the others may be anywhere.
        if all(name not in targets or sp.Abs(value - targets[name][0]) <= targets[name][1] for name, value in values.items()):
            raise Mismatch(f"mistake {values} to be wrong", "it can be the right position")
    return 1


def verify_spot_error(step):
    if step["verification"]["kind"] != "lines":
        return 0
    for line in step["lines"]:
        try:
            run_check(line.get("check"))
            holds, found = True, "a true statement"
        except Mismatch as mismatch:
            holds, found = False, str(mismatch)
        if holds == line["isError"]:
            raise Mismatch(f"line {line['id']!r} to be {'false' if line['isError'] else 'true'}", found)
        if line["isError"]:
            run_check(line["corrected"].get("check"))
    return 1


VERIFIERS = {
    "story": lambda step: 0,
    "mcq": verify_mcq,
    "tap-build": verify_tap_build,
    "match-pairs": verify_match_pairs,
    "fill-number": verify_fill_number,
    "slider-lab": verify_slider_lab,
    "spot-error": verify_spot_error,
}


def verify_step(step):
    """Returns the number of machine-checked answers in a step (0 or 1)."""
    if step["type"] not in VERIFIERS:
        raise SpecError(f"unknown step type {step['type']!r}")
    return VERIFIERS[step["type"]](step)


def verify_rule(rule):
    run_check(rule["check"])
    return 1


def verify_example(block):
    if "check" not in block:
        return 0
    run_check(block["check"])
    return 1


# --------------------------------------------------------------- reporting


def questions(content):
    """Yields (file, unit id, lesson id, question id, verify function, data) for all content."""

    def read(pattern):
        for path in sorted(content.glob(pattern)):
            yield path, json.loads(path.read_text(encoding="utf-8"))

    for path, lesson in read("lessons/**/*.json"):
        for step in lesson["steps"]:
            yield path, lesson["unitId"], lesson["id"], step["id"], verify_step, step
        for index, rule in enumerate(lesson.get("rules", ())):
            yield path, lesson["unitId"], lesson["id"], f"rules/{index}", verify_rule, rule
    for path, boss in read("bosses/**/*.json"):
        for step in boss["steps"]:
            yield path, "-", boss["id"], step["id"], verify_step, step
    for path, test in read("placement-test.json"):
        for group in test["groups"]:
            for question in group["questions"]:
                yield path, "-", "placement-test", question["step"]["id"], verify_step, question["step"]
    for path, chapter in read("book/**/*.json"):
        for section in chapter["sections"]:
            for index, block in enumerate(section["blocks"]):
                if block["kind"] == "example":
                    yield path, chapter["unitId"], section["id"], f"blocks/{index}", verify_example, block


def attempt(job):
    """Runs one verifier. Returns the number of verified answers, and what went wrong."""
    verify, data = job
    try:
        return verify(data), None
    except Exception as error:  # Whatever goes wrong, report it and keep checking the rest.
        return 0, str(error) if isinstance(error, (SpecError, Mismatch)) else f"{type(error).__name__}: {error}"


def verify_content(content, strict):
    verified = failures = 0
    asked = list(questions(content))
    # Each question stands alone, so they are shared between the cores. `imap` keeps their order.
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        results = pool.imap(attempt, [(verify, data) for *_, verify, data in asked], chunksize=4)
        for (path, unit_id, lesson_id, question_id, *_), (count, reason) in zip(asked, results):
            verified += count
            if reason is None:
                continue
            failures += 1
            print(
                f"error {path.relative_to(content)}\n"
                f"  unit {unit_id}, lesson {lesson_id}, question {question_id}\n"
                f"  {reason}",
                file=sys.stderr,
            )
    if failures:
        print(f"Answer verification failed: {failures} question(s), {verified} verified", file=sys.stderr)
        return 1
    if verified == 0:
        print("No machine-checkable answers found, nothing to verify.")
        return 1 if strict else 0
    print(f"Answer verification passed: {verified} answer(s)")
    return 0


def smoke():
    pinned = dict(
        line.split("==") for line in (REPO / "requirements-dev.txt").read_text().splitlines() if "==" in line
    )
    if sp.__version__ != pinned["sympy"]:
        sys.exit(f"SymPy {sp.__version__} is installed but {pinned['sympy']} is pinned. Run: npm run setup")
    x = sp.Symbol("x", real=True)
    assert sp.solveset(x + 2 - 5, x, sp.S.Reals) == {3}
    assert sp.Rational(1, 10) + sp.Rational(2, 10) == sp.Rational(3, 10)
    assert sp.diff(x**2, x) == 2 * x
    print(f"SymPy {sp.__version__} works on Python {sys.version.split()[0]} in {sys.prefix}")
    return 0


def main(args):
    if args == ["--smoke"]:
        return smoke()
    strict = "--strict" in args
    paths = [arg for arg in args if arg != "--strict"]
    content = Path(paths[0]) if paths else REPO / "src/content"
    if not content.is_dir():
        sys.exit(f"{content}: content directory does not exist")
    return verify_content(content, strict)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
