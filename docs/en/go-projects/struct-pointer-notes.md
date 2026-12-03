---
title: Structs, pointers, and numeric results
---

## Returning a pointer

**Can a Go function return a pointer to a struct it just created?**

Yes. In `return &Counter{Value: 3}`, the returned pointer stays valid after the function returns. Go keeps the value alive while it is reachable.

## Selecting a field through a pointer

**Do you need to write `(*p).Value` to read a field through a struct pointer?**

No. Go lets you write `p.Value` for the same field access. Both forms require `p` to point to a struct. Accessing a field through a nil pointer panics.

## Returning a field by value

**Will an `int` returned from a field change if the field is updated later?**

No. Returning `p.Value` copies the integer. If `before := p.Value` reads `3` and you then set `p.Value = 8`, `before` is still `3`. The struct pointer gives you access to the field, and the return type determines what the caller receives.

## Updating caller-owned data

**Can a function with no return values update the caller’s struct?**

Yes. If `p` points to the caller’s struct, `p.Value += 2` changes the original field. Assigning a different pointer to the local parameter `p` only changes that parameter.

## Preserving fractional results

**How do you divide two integers and return a string with exactly two decimal places?**

Convert the operands before division. With integer variables `total = 7` and `count = 4`, `fmt.Sprintf("%.2f", float64(total)/float64(count))` returns `"1.75"`. Integer division first would discard the fraction. Check that the divisor is nonzero when it comes from input.

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-structs)
