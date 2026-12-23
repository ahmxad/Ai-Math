module

public import Mathlib.Algebra.BigOperators.Field
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Mathlib.Analysis.SpecialFunctions.Exp

/-! Functions used inside neural networks and attention. -/

@[expose] public section

namespace AiMath

open Finset

/-- Turns any `n` scores into probabilities: `eˣⁱ / ∑ⱼ eˣʲ`. -/
noncomputable def softmax {n : ℕ} (x : Fin n → ℝ) (i : Fin n) : ℝ :=
  Real.exp (x i) / ∑ j, Real.exp (x j)

/-- Every softmax output is positive. -/
theorem softmax_pos {n : ℕ} (x : Fin n → ℝ) (i : Fin n) : 0 < softmax x i :=
  div_pos (Real.exp_pos _) (sum_pos (fun j _ => Real.exp_pos (x j)) ⟨i, mem_univ i⟩)

/-- Softmax outputs add up to 1, as long as there is at least one score. -/
theorem softmax_sum {n : ℕ} [NeZero n] (x : Fin n → ℝ) : ∑ i, softmax x i = 1 := by
  have h : ∑ j, Real.exp (x j) ≠ 0 :=
    (sum_pos (fun j _ => Real.exp_pos (x j)) univ_nonempty).ne'
  simp only [softmax, ← sum_div]
  exact div_self h

end AiMath
