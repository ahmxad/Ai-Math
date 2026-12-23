module

public import Mathlib.Analysis.SpecialFunctions.Pow.Real

/-! Rules of algebra, exponents and logarithms. -/

@[expose] public section

namespace AiMath

/-- `(a + b)² = a² + 2ab + b²` -/
theorem square_of_sum (a b : ℝ) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by
  ring

/-- Multiplying the top and the bottom of a fraction by the same `c ≠ 0` keeps its value. -/
theorem fraction_same_value (a b c : ℝ) (_hb : b ≠ 0) (hc : c ≠ 0) : (c * a) / (c * b) = a / b :=
  mul_div_mul_left a b hc

/-- `ax + b = 0` has exactly one solution when `a ≠ 0`. -/
theorem linear_equation (a b x : ℝ) (ha : a ≠ 0) : a * x + b = 0 ↔ x = -b / a := by
  rw [eq_div_iff ha]
  constructor <;> intro h <;> linarith

/-- `eᵃ⁺ᵇ = eᵃ eᵇ` -/
theorem exp_of_sum (a b : ℝ) : Real.exp (a + b) = Real.exp a * Real.exp b :=
  Real.exp_add a b

/-- `log (ab) = log a + log b` for positive `a` and `b`. -/
theorem log_of_product (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    Real.log (a * b) = Real.log a + Real.log b :=
  Real.log_mul ha.ne' hb.ne'

/-- `a (b + c) = ab + ac` -/
theorem open_brackets (a b c : ℝ) : a * (b + c) = a * b + a * c :=
  mul_add a b c

/-- `|a - b| = |b - a|` -/
theorem distance_comm (a b : ℝ) : |a - b| = |b - a| :=
  abs_sub_comm a b

/-- `log (a / b) = log a - log b` for positive `a` and `b`. -/
theorem log_of_quotient (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    Real.log (a / b) = Real.log a - Real.log b :=
  Real.log_div ha.ne' hb.ne'

/-- `log aⁿ = n log a` for positive `a` and every real `n`. -/
theorem log_of_power (a n : ℝ) (ha : 0 < a) : Real.log (a ^ n) = n * Real.log a :=
  Real.log_rpow ha n

/-- `log eˣ = x` for every `x`, and `e^(log x) = x` for positive `x`. -/
theorem log_undoes_exp (x : ℝ) : Real.log (Real.exp x) = x ∧ (0 < x → Real.exp (Real.log x) = x) :=
  ⟨Real.log_exp x, Real.exp_log⟩

end AiMath
