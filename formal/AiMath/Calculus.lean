module

public import Mathlib.Analysis.Calculus.Deriv.Inv
public import Mathlib.Analysis.Calculus.Deriv.Pow
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv

/-! Derivatives, and gradient descent on the simplest loss. -/

@[expose] public section

namespace AiMath

/-- The derivative of `xⁿ` is `n xⁿ⁻¹`. -/
theorem power_rule (n : ℕ) (x : ℝ) : HasDerivAt (fun y => y ^ n) (n * x ^ (n - 1)) x :=
  hasDerivAt_pow n x

/-- The derivative of `f (g x)` is `f' (g x) * g' x`. -/
theorem chain_rule (f g : ℝ → ℝ) (f' g' x : ℝ) (hf : HasDerivAt f f' (g x))
    (hg : HasDerivAt g g' x) : HasDerivAt (fun y => f (g y)) (f' * g') x :=
  hf.comp x hg

/-- The logistic sigmoid, `1 / (1 + e⁻ˣ)`. -/
noncomputable def sigmoid (x : ℝ) : ℝ := 1 / (1 + Real.exp (-x))

/-- The derivative of the sigmoid is `sigmoid x * (1 - sigmoid x)`. -/
theorem sigmoid_derivative (x : ℝ) :
    HasDerivAt sigmoid (sigmoid x * (1 - sigmoid x)) x := by
  have hpos : 1 + Real.exp (-x) ≠ 0 := by positivity
  have hexp : HasDerivAt (fun y : ℝ => 1 + Real.exp (-y)) (-Real.exp (-x)) x := by
    simpa using ((hasDerivAt_neg x).exp).const_add 1
  have h := hexp.inv hpos
  have hfun : sigmoid = (fun y : ℝ => 1 + Real.exp (-y))⁻¹ := by
    funext y
    simp [sigmoid]
  rw [hfun]
  convert h using 1
  simp only [Pi.inv_apply]
  field_simp
  ring

/-- One gradient descent step on the loss `x²`, whose derivative is `2x`. -/
def descentStep (rate x : ℝ) : ℝ := x - rate * (2 * x)

/-- After `n` steps the starting point has been multiplied by `(1 - 2 * rate)ⁿ`. -/
theorem descent_after_steps (rate x : ℝ) (n : ℕ) :
    (descentStep rate)^[n] x = (1 - 2 * rate) ^ n * x := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', ih, descentStep]
    ring

end AiMath
