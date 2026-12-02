---
title: ReverseSlice
---

## Problem

How do you reverse a slice in place through a pointer?

```go
func ReverseSlice(numbers *[]int)
```

## Requirements

- Reverse the order of the elements in the existing backing array.
- If `numbers` is nil, return without making changes. Empty and single-element slices remain unchanged.

## Example

Starting with `values := []int{2, 8, 4, 9}`, calling `ReverseSlice(&values)` leaves `values` equal to `[]int{9, 4, 8, 2}`.

## Solution

After checking the pointer, swap elements from opposite ends of the slice and move both indices toward the middle. Reading the slice through the pointer preserves access to the caller's backing array. The reversal takes O(n) time and O(1) extra space.

```go
--8<-- "go-projects/reverse-slice.go"
```

[Solution on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/reverse-slice/solution)
