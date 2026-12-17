---
title: Go Projects
---

Short Go concept notes and exercises with worked solutions.

## Concept notes

- [Structs, pointers, and numeric results](struct-pointer-notes.md)
- [Struct composition and slice operations](structs-and-slices.md)
- [Maps, method receivers, and state](maps-and-methods.md)
- [Concurrent batch processing](concurrent-batches.md)
- [Atomic counters for concurrent metrics](atomic-counters.md)
- [Concurrent purchases with a mutex](inventory-mutex.md)
- [First reply with select and a timeout](select-timeout.md)
- [Withdrawal validation and errors](withdrawal-errors.md)
- [Converting panics to errors with SafeExecutor](safe-executor.md)
- [Gutex with a buffered channel](channel-mutex.md)

## Pointers and slices

| Exercise | What you’ll practice |
| --- | --- |
| [AddElement](add-element.md) | Append an integer through a slice pointer. |
| [FindMin](find-min.md) | Find the smallest integer. |
| [ReverseSlice](reverse-slice.md) | Reverse the elements in place. |
| [SwapElements](swap-elements.md) | Swap two elements after checking the indices. |
| [RemoveDuplicates](remove-duplicates.md) | Keep first occurrences in the original backing array. |
| [TrimCapacity](trim-capacity.md) | Copy into an independent array with no spare capacity. |

[go_projects on GitHub](https://github.com/amirghanavati/go_projects)
