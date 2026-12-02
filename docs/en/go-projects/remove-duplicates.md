---
title: RemoveDuplicates
---

## Problem

How do you remove repeated values in place and shorten the caller's slice?

```go
func RemoveDuplicates(numbers *[]int)
```

## Requirements

- Keep the first occurrence of each value in its original relative order.
- Store the retained values in the existing backing array and update the caller's slice length to the number of unique values.
- If `numbers` is nil, return without making changes.

## Example

Starting with `values := []int{4, 1, 4, 7, 1}`, calling `RemoveDuplicates(&values)` leaves `values` equal to `[]int{4, 1, 7}` with length `3`.

## Solution

Scan left to right and use a map as a set of values already seen. Each first occurrence goes into the next write position in the original backing array. That position never gets ahead of the element being read, so later input remains available. Reslice through the pointer to update the caller's length.

The scan takes expected O(n) time and O(k) extra space for k distinct values. Nil pointers and slices shorter than two elements return before creating the map.

```go
--8<-- "go-projects/remove-duplicates.go"
```

[Solution on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/remove-duplicates/solution)
