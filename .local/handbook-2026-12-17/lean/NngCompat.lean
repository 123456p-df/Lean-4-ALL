import Lean
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-!
Compatibility vocabulary for the active NNG4 worlds.

These names retain the old game spelling while every value and theorem uses
Lean's standard `Nat`. The game-specific engine and `MyNat` type are not
imported.
-/
namespace NNG

abbrev zero : Nat := Nat.zero
-- An abbreviation gives rw a different head constant to search for.
-- Export the constructor itself so Nat.succ, NNG.succ and succ all match.
export Nat (succ)
abbrev one : Nat := 1

def pred : Nat → Nat
  | 0 => 37
  | Nat.succ n => n

def is_zero : Nat → Prop
  | 0 => True
  | Nat.succ _ => False

abbrev ofNat (n : Nat) : Nat := n
abbrev toNat (n : Nat) : Nat := n

theorem one_eq_succ_zero : (1 : Nat) = succ 0 := rfl
theorem two_eq_succ_one : (2 : Nat) = succ 1 := rfl
theorem three_eq_succ_two : (3 : Nat) = succ 2 := rfl
theorem four_eq_succ_three : (4 : Nat) = succ 3 := rfl

theorem pred_succ (n : Nat) : pred (succ n) = n := rfl
theorem is_zero_zero : is_zero 0 = True := rfl
theorem is_zero_succ (n : Nat) : is_zero (succ n) = False := rfl

theorem succ_inj (a b : Nat) (h : succ a = succ b) : a = b := Nat.succ.inj h
theorem zero_ne_succ (a : Nat) : (0 : Nat) ≠ succ a := by
  intro h
  cases h
theorem zero_ne_one : (0 : Nat) ≠ 1 := by decide
theorem one_ne_zero : (1 : Nat) ≠ 0 := by decide
theorem le_succ_self (n : Nat) : n ≤ succ n := Nat.le_succ n

export Nat (
  succ_eq_add_one add_zero add_succ zero_add succ_add add_comm add_assoc
  add_right_comm add_left_comm add_right_cancel add_left_cancel
  succ_ne_zero succ_ne_succ
  le_refl zero_le le_trans le_zero le_antisymm le_total
  le_of_succ_le_succ
  mul_one mul_zero mul_succ zero_mul succ_mul mul_comm one_mul two_mul
  mul_add add_mul mul_assoc
  pow_zero pow_succ pow_one one_pow pow_two pow_add mul_pow
)

theorem add_left_eq_self (x y : Nat) (h : x + y = y) : x = 0 := by
  have same : x + y = 0 + y := by simpa using h
  exact Nat.add_right_cancel same

theorem add_right_eq_self (x y : Nat) (h : x + y = x) : y = 0 := by
  have same : x + y = x + 0 := by simpa using h
  exact Nat.add_left_cancel same

theorem add_right_eq_zero (a b : Nat) (h : a + b = 0) : a = 0 := by
  cases a with
  | zero => rfl
  | succ a =>
    have impossible : Nat.succ (a + b) = 0 := by
      rw [Nat.succ_add] at h
      exact h
    cases impossible

theorem add_left_eq_zero (a b : Nat) (h : a + b = 0) : b = 0 := by
  cases b with
  | zero => rfl
  | succ b =>
    have impossible : Nat.succ (a + b) = 0 := by
      change Nat.succ (a + b) = 0 at h
      exact h
    cases impossible

theorem le_one (x : Nat) (h : x ≤ 1) : x = 0 ∨ x = 1 := by
  cases x with
  | zero => exact Or.inl rfl
  | succ x =>
    cases x with
    | zero => exact Or.inr rfl
    | succ x =>
      have impossible : Nat.succ x ≤ 0 := Nat.le_of_succ_le_succ h
      cases impossible

theorem le_two (x : Nat) (h : x ≤ 2) : x = 0 ∨ x = 1 ∨ x = 2 := by
  cases x with
  | zero => exact Or.inl rfl
  | succ x =>
    cases x with
    | zero => exact Or.inr (Or.inl rfl)
    | succ x =>
      cases x with
      | zero => exact Or.inr (Or.inr rfl)
      | succ x =>
        have h1 : Nat.succ (Nat.succ x) ≤ 1 := Nat.le_of_succ_le_succ h
        have impossible : Nat.succ x ≤ 0 := Nat.le_of_succ_le_succ h1
        cases impossible

theorem mul_left_ne_zero (a b : Nat) (h : a * b ≠ 0) : b ≠ 0 := by
  intro hb
  apply h
  simp [hb]

theorem eq_succ_of_ne_zero (a : Nat) (ha : a ≠ 0) : ∃ n, a = succ n := by
  cases a with
  | zero => exact False.elim (ha rfl)
  | succ n => exact ⟨n, rfl⟩

theorem one_le_of_ne_zero (a : Nat) (ha : a ≠ 0) : 1 ≤ a := by
  cases a with
  | zero => exact False.elim (ha rfl)
  | succ n => exact Nat.succ_le_succ (Nat.zero_le n)

theorem mul_le_mul_right (a b t : Nat) (h : a ≤ b) : a * t ≤ b * t := by
  calc
    a * t = t * a := Nat.mul_comm _ _
    _ ≤ t * b := Nat.mul_le_mul_left t h
    _ = b * t := Nat.mul_comm _ _

theorem le_mul_right (a b : Nat) (h : a * b ≠ 0) : a ≤ a * b := by
  have hb : 1 ≤ b := one_le_of_ne_zero b (mul_left_ne_zero a b h)
  calc
    a = a * 1 := by simp
    _ ≤ a * b := Nat.mul_le_mul_left a hb

theorem mul_right_eq_one (x y : Nat) (h : x * y = 1) : x = 1 := by
  cases x with
  | zero => simp at h
  | succ x =>
    cases y with
    | zero => simp at h
    | succ y =>
      have xzero : x = 0 := by nlinarith [h]
      simp [xzero]

theorem mul_ne_zero (a b : Nat) (ha : a ≠ 0) (hb : b ≠ 0) : a * b ≠ 0 :=
  _root_.mul_ne_zero ha hb

theorem mul_eq_zero (a b : Nat) (h : a * b = 0) : a = 0 ∨ b = 0 :=
  Nat.mul_eq_zero.mp h

theorem mul_left_cancel (a b c : Nat) (ha : a ≠ 0) (h : a * b = a * c) : b = c := by
  exact mul_left_cancel₀ ha h

theorem mul_right_eq_self (a b : Nat) (ha : a ≠ 0) (h : a * b = a) : b = 1 := by
  apply mul_left_cancel a b 1 ha
  simpa using h

theorem zero_pow_zero : (0 : Nat) ^ 0 = 1 := rfl

theorem zero_pow_succ (m : Nat) : (0 : Nat) ^ succ m = 0 := by simp

theorem pow_pow (a m n : Nat) : (a ^ m) ^ n = a ^ (m * n) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [pow_succ, ih, Nat.mul_succ, pow_add]

theorem add_sq (a b : Nat) : (a + b) ^ 2 = a ^ 2 + b ^ 2 + 2 * a * b := by ring

end NNG

/-!
The source game converts between its private `MyNat` and Lean's `Nat`. In this
course both sides are the same standard type, so preserve the conversion names
as identity functions without reintroducing a second natural-number type.
-/
namespace MyNat

abbrev ofNat (n : Nat) : Nat := n
abbrev toNat (n : Nat) : Nat := n

end MyNat

macro "simp_add" : tactic => `(tactic| simp [NNG.add_assoc, NNG.add_left_comm, NNG.add_comm])
