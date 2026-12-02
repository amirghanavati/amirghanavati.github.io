---
title: TrimCapacity
---

## Problem

How do you replace a slice through a pointer when its capacity exceeds its length?

```go
func TrimCapacity(numbers *[]int)
```

## Requirements

- If the slice is non-empty and its capacity exceeds its length, replace it with a slice whose capacity equals its length and whose backing array is independent of the original.
- Preserve all elements and their order.
- If `numbers` is nil, the slice is empty, or capacity already equals length, return without making changes.

## Example

For a slice with values `[]int{3, 1, 8}`, length `3`, and capacity `9`, calling `TrimCapacity(&values)` preserves the three values and leaves both length and capacity equal to `3`.

## Solution

When a non-empty slice has spare capacity, allocate a new slice with capacity equal to its current length and copy the elements into it. Assign the new slice through the pointer. The resulting backing array is independent, so changes through aliases of the old slice cannot affect it.

The copy takes O(n) time and O(n) space. A nil pointer, an empty slice, or a slice with no spare capacity returns without allocating.

```go
--8<-- "go-projects/trim-capacity.go"
```

[Solution on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/trim-capacity/solution)
