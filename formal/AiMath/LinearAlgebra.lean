module

public import Mathlib.Data.Matrix.Mul
public import Mathlib.Basic.Real.Basic

/-! Dot products and matrices of any size. -/

@[expose] public section

namespace AiMath

open Matrix

/-- The order of the vectors in a dot product does not matter. -/
theorem dot_product_comm {n : ℕ} (u v : Fin n → ℝ) : u ⬝ᵥ v = v ⬝ᵥ u :=
  dotProduct_comm u v

/-- `(AB)ᵀ = BᵀAᵀ` -/
theorem transpose_of_product {m n p : ℕ} (A : Matrix (Fin m) (Fin n) ℝ)
    (B : Matrix (Fin n) (Fin p) ℝ) : (A * B)ᵀ = Bᵀ * Aᵀ :=
  Matrix.transpose_mul A B

end AiMath
