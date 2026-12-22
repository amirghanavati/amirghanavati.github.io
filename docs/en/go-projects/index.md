---
title: Go Projects
---

Short Go concept notes and exercises with worked solutions.

## Concept notes

<div class="kb-project-links" markdown="1">

### Types and collections

- [Structs, pointers, and numeric results](struct-pointer-notes.md)
- [Struct composition and slice operations](structs-and-slices.md)
- [Maps, method receivers, and state](maps-and-methods.md)

### Concurrency

- [Concurrent batch processing](concurrent-batches.md)
- [Atomic counters for concurrent metrics](atomic-counters.md)
- [Concurrent purchases with a mutex](inventory-mutex.md)
- [First reply with select and a timeout](select-timeout.md)
- [Gutex with a buffered channel](channel-mutex.md)

### Error handling

- [Withdrawal validation and errors](withdrawal-errors.md)
- [Converting panics to errors with SafeExecutor](safe-executor.md)

</div>

## Pointers and slices

<div class="kb-exercises" markdown="1">

- [AddElement](add-element.md)

    Append an integer through a slice pointer.

- [FindMin](find-min.md)

    Find the smallest integer.

- [ReverseSlice](reverse-slice.md)

    Reverse the elements in place.

- [SwapElements](swap-elements.md)

    Swap two elements after checking the indices.

- [RemoveDuplicates](remove-duplicates.md)

    Keep first occurrences in the original backing array.

- [TrimCapacity](trim-capacity.md)

    Copy into an independent array with no spare capacity.

</div>

[go_projects on GitHub](https://github.com/amirghanavati/go_projects)
