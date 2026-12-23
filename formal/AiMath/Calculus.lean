module

public import Mathlib.Analysis.Calculus.Deriv.Inv
public import Mathlib.Analysis.Calculus.Deriv.Mul
public import Mathlib.Analysis.Calculus.Deriv.Pow
public import Mathlib.Analysis.InnerProductSpace.PiL2
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv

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

/-- The derivative of a sum is the sum of the derivatives. -/
theorem sum_rule (f g : ℝ → ℝ) (f' g' x : ℝ) (hf : HasDerivAt f f' x) (hg : HasDerivAt g g' x) :
    HasDerivAt (fun y => f y + g y) (f' + g') x :=
  hf.add hg

/-- A fixed factor stays: the derivative of `c * f x + d` is `c * f' x`. -/
theorem factor_rule (f : ℝ → ℝ) (f' c d x : ℝ) (hf : HasDerivAt f f' x) :
    HasDerivAt (fun y => c * f y + d) (c * f') x :=
  (hf.const_mul c).add_const d

/-- The derivative of `f x * g x` is `f' x * g x + f x * g' x`. -/
theorem product_rule (f g : ℝ → ℝ) (f' g' x : ℝ) (hf : HasDerivAt f f' x)
    (hg : HasDerivAt g g' x) : HasDerivAt (fun y => f y * g y) (f' * g x + f x * g') x :=
  hf.mul hg

/-- `eˣ` is its own derivative. -/
theorem exp_derivative (x : ℝ) : HasDerivAt Real.exp (Real.exp x) x :=
  Real.hasDerivAt_exp x

/-- The derivative of the natural logarithm at a positive `x` is `1 / x`. -/
theorem log_derivative (x : ℝ) (hx : 0 < x) : HasDerivAt Real.log (1 / x) x := by
  simpa using Real.hasDerivAt_log hx.ne'

/-- Of all moves `v` of length `r`, the one along the gradient `g` has the largest dot product with `g`,
and the opposite one has the smallest. -/
theorem steepest_direction (n : ℕ) (g v : EuclideanSpace ℝ (Fin n)) (r : ℝ) (hg : g ≠ 0) (hv : ‖v‖ = r) :
    inner ℝ g v ≤ inner ℝ g ((r / ‖g‖) • g) ∧ inner ℝ g (-((r / ‖g‖) • g)) ≤ inner ℝ g v := by
  have hn : ‖g‖ ≠ 0 := norm_ne_zero_iff.mpr hg
  have hmove : inner ℝ g ((r / ‖g‖) • g) = ‖g‖ * r := by
    rw [real_inner_smul_right, real_inner_self_eq_norm_sq]
    field_simp
  have hbound := abs_le.mp (abs_real_inner_le_norm g v)
  rw [hv] at hbound
  rw [inner_neg_right, hmove]
  exact ⟨hbound.2, hbound.1⟩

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
