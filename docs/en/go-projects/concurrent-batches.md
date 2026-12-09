---
title: Concurrent batch processing
---

## Goroutine coordination

### Waiting for a batch { #waiting-for-a-batch }

**When is it safe to return the results of a batch started with `WaitGroup.Go`?**

Call `Wait` after submitting the jobs, then read or return the results. `WaitGroup.Go` registers each goroutine and tracks it through completion. This method is available from Go 1.25. [Go documentation for WaitGroup.Go](https://pkg.go.dev/sync#WaitGroup.Go)

### Capturing loop variables { #capturing-loop-variables }

**Which index and input does a goroutine capture in a `for i, image := range images` loop?**

Under Go 1.22 or later language rules, `:=` gives each iteration its own variables. A closure captures that iteration’s `i` and `image`. A loop that uses `=` assigns to previously declared variables, which are shared across iterations. [Go specification for range loops](https://go.dev/ref/spec#For_range)

## Result collection

### Keeping input order { #keeping-input-order }

**How can goroutines finish in any order while the result slice still follows the input order?**

Allocate the result slice at its final length. Each goroutine writes to the slot for its input index, so the first input ends up at index 0 even if it finishes last. In this example, the goroutines write to distinct elements, the slice header stays fixed, and the caller reads the results after `Wait`.

The implementation uses the `sync` package and the exercise’s supplied `applyWatermark` function.

```go
func ProcessImages(images []string) []string {
	results := make([]string, len(images))
	var wg sync.WaitGroup

	for i, image := range images {
		wg.Go(func() {
			results[i] = applyWatermark(image)
		})
	}

	wg.Wait()
	return results
}
```

## Performance

### Measuring CPU-bound work { #measuring-cpu-bound-work }

**What does a batch of `time.Sleep` calls tell you about the speed of real image processing?**

The sleeps overlap even on a single core because a sleeping goroutine yields execution. Real watermarking spends time on the CPU. Its batch latency depends on the work per image and the available parallelism. Benchmark the actual transformation to measure it. [Go FAQ on goroutines and CPU parallelism](https://go.dev/doc/faq#parallelism)

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/ordered-batches)
