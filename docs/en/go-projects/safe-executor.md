---
title: Converting panics to errors with SafeExecutor
---

## Recovering from a panic

### Calling recover directly { #direct-recover }

**Where should `SafeExecutor` call `recover()`?**

Register a deferred function before running `task()`. Call `recover()` directly inside that function, so it can intercept a panic while the stack unwinds. When recovery succeeds, `SafeExecutor` returns to its caller. [Go specification on handling panics](https://go.dev/ref/spec#Handling_panics)

### Handling panics in a worker { #goroutine-boundary }

**Where should you put the guard if the task runs in a new goroutine?**

Call `SafeExecutor` inside the goroutine that runs the task. Each goroutine handles its own panics. For a worker that sends its result back, the worker can send the error returned by its own `SafeExecutor` call. [Go specification on handling panics](https://go.dev/ref/spec#Handling_panics)

## Returning an error

### Assigning the named result { #named-error-result }

**How does the deferred function pass an error back to the caller?**

The signature names the result `err`. The deferred function assigns to that same result variable after it recovers a panic. If `task()` finishes normally, `recover()` yields `nil` and the function returns `nil`. [Go specification on defer](https://go.dev/ref/spec#Defer_statements)

### Formatting the recovered value { #formatting-panic-values }

**How does the wrapper turn a string or integer from `panic` into an `error`?**

Use `fmt.Errorf("%v", r)` on the recovered value `r`. For example, `panic("task failed")` yields an error with the text `task failed`, and `panic(42)` yields `42`. The function creates a new error from the formatted text. [Go documentation for fmt.Errorf](https://pkg.go.dev/fmt#Errorf)

## Implementation

```go
package main

import "fmt"

func SafeExecutor(task func()) (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("%v", r)
		}
	}()

	task()
	return nil
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/errors/safe-executor)
