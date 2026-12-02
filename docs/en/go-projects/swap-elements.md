---
title: SwapElements
---

## Problem

How do you safely exchange the elements at two indices through a slice pointer?

```go
func SwapElements(numbers *[]int, i, j int)
```

## Requirements

- Swap the elements at `i` and `j` in the existing backing array.
- Leave the slice unchanged if `numbers` is nil or either index is negative or at least the slice's length.

## Example

Starting with `values := []int{7, 2, 6}`, calling `SwapElements(&values, 0, 2)` leaves `values` equal to `[]int{6, 2, 7}`. Calling `SwapElements(&values, 0, 3)` leaves it unchanged.

## Solution

Check the pointer, then check both indices against the slice length before accessing either element. A simultaneous assignment exchanges the values in the existing backing array in O(1) time.

```go
--8<-- "go-projects/swap-elements.go"
```

[Solution on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/swap-elements/solution)
