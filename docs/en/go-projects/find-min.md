---
title: FindMin
---

## Problem

How do you read a slice through a pointer and return its smallest integer?

```go
func FindMin(numbers *[]int) int
```

## Requirements

- Return the smallest element without modifying the slice.
- Return `0` if `numbers` is nil or the slice is empty.

## Example

For `values := []int{6, -4, 9, -2}`, `FindMin(&values)` returns `-4`.

## Solution

Return zero for a nil pointer or an empty slice. Use the first element as the initial minimum and scan the remaining elements for smaller values. This takes O(n) time and O(1) extra space and leaves the slice unchanged.

```go
--8<-- "go-projects/find-min.go"
```

[Solution on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/find-min/solution)
