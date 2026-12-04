---
title: Struct composition and slice operations
---

## Structs and pointers

### Embedded fields { #embedded-fields }

**When can you write `cart.Max` instead of `cart.Limits.Max`?**

If `Cart` embeds `Limits` and the selector is unambiguous, Go promotes `Max` to the outer selector. The field still belongs to `Limits`.

```go
type Limits struct{ Max int }
type Cart struct{ Limits }

cart := Cart{Limits: Limits{Max: 20}}
fmt.Println(cart.Max) // 20
```

### Struct equality { #struct-equality }

**When can you compare two values of the same struct type with `==`?**

Every field type must be comparable. Equality compares each corresponding field. For example, two locations with the same integer identifier and different string names compare unequal. Adding a slice field makes the struct type non-comparable.

### Sharing a pointer { #sharing-a-pointer }

**What does assigning a pointer to a struct field copy?**

It copies the address. After `ticket.Owner = person`, a change to `person.Name` is visible through `ticket.Owner.Name` because both pointers refer to the same person.

## Validation before mutation

### Capacity without overflow { #capacity-check }

**How can you check whether an extra weight fits without adding two large integers?**

With a valid running total, check that the used weight is within capacity, then compare the extra weight with `limit - used`. The guards ensure the subtraction is safe. For instance, a limit of 20 with 17 used can accept 3 more.

```go
func fits(used, limit, extra int) bool {
	return used >= 0 && used <= limit && extra >= 0 && extra <= limit-used
}
```

### Transfer order { #safe-transfer-order }

**Which collection should a move operation update first when the destination can reject an item?**

Let the destination accept the item before removing it from the source. If a full destination rejects the item, it stays in the source and can be retried later.

## Slice traversal and deletion

### Nil elements in a pointer slice { #nil-slice-elements }

**How do you sum values from a slice that can contain nil pointers?**

Check each element before dereferencing it. For example, summing `[]*int{&a, nil, &b}` with `a = 3` and `b = 5` yields 8 when the loop skips nil.

```go
total := 0
for _, p := range values {
	if p != nil {
		total += *p
	}
}
```

### Deleting a pointer in order { #ordered-pointer-deletion }

**How do you delete one element from a slice of pointers while preserving order?**

Assign the result of `slices.Delete(items, i, i+1)` back to `items`. For a valid index in Go 1.22 or later, it shifts later elements left and clears the obsolete tail slot. Clearing that slot drops the reference held there.

### One result per group { #one-result-per-group }

**How do you collect one result per group when several items in it match?**

Append the group identifier after the first match and `break` out of the inner loop. If the second and third items match, the second is enough. The outer loop continues with the next group.

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/structs-and-slices)
