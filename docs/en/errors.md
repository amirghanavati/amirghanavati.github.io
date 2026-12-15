---
title: Errors
---

In Go, an error is a value that a function can return to its caller. The caller decides whether to handle it locally or pass it up with more detail. In this chapter, you'll learn to keep your program's behavior predictable when something fails and preserve the information you need to diagnose the problem.

## What you'll learn

- Compare Go's approach to error handling with **exceptions** in other languages.
- Create a basic error with `errors.New` and format an error message with `fmt.Errorf`.
- Distinguish **syntax errors**, **logic errors**, and **runtime errors**.
- Define **sentinel errors** and custom error types with structs.
- **Wrap** errors to add context, **unwrap** them to access underlying errors, and combine multiple errors with `errors.Join`.
- Match a specific error with `errors.Is` and find an error of a particular type with `errors.As`.
- Understand how `panic` and `recover` behave when normal execution is interrupted.

## Syntax, logic, and runtime errors

| Error type | What happens? | Example |
| --- | --- | --- |
| Syntax error | The compiler rejects code that breaks the language's grammar. | A function call is missing a closing parenthesis. |
| Logic error | The program runs and produces the wrong result. | You use integer division for an average that needs a fractional result. `5 / 2` gives `2`. |
| Runtime error | The program compiles, but an invalid operation can cause a `panic` during execution. | A slice index is out of bounds at run time. |

In integer division, a constant zero divisor is a compile-time error. If the divisor's value is zero at run time, the division panics.

## Errors as values

In languages with exceptions, throwing an exception can transfer control to a handler. In Go, a function can report a failed operation by returning an `error` value, and the caller decides how to handle it where the function was called. The built-in `error` interface has one method.

```go
type error interface {
	Error() string
}
```

Any type that implements `Error() string` can be returned as an `error`.

### Creating errors with `errors.New` and `fmt.Errorf`

Use `errors.New("cannot divide by zero")` for a fixed message. When the message needs details such as an input value, `fmt.Errorf` formats them using the same rules as `fmt.Printf` and returns the resulting error.

```go
input := -5
err := fmt.Errorf("invalid input: %d is negative", input)
```

### Checking and logging errors

The `(int, error)` signature below returns the result first and the error last. The function returns `nil` on success and checks for a zero divisor before performing the division.

```go
package main

import (
	"errors"
	"fmt"
	"log"
)

func divide(a, b int) (int, error) {
	if b == 0 {
		return 0, errors.New("cannot divide by zero")
	}
	return a / b, nil
}

func main() {
	a, b := 10, 0
	result, err := divide(a, b)
	if err != nil {
		log.Printf("divide %d by %d: %v", a, b, err)
		return
	}
	fmt.Println("Result:", result)
}
```

Check `err != nil` immediately after the call. Here, `main` logs the error along with the inputs and returns before using the result. The standard logger in the `log` package adds the date and time and writes the message to standard error.

The expression `result, _ := divide(10, 0)` discards the error and places `0` in `result`. Treating it as a valid result loses the reason the division failed. When the caller should decide how to respond, return the error to the caller.

## Sentinel errors and custom error types

### A sentinel error for a known condition

When callers need to recognize a specific condition such as division by zero, define one error value and return that same value wherever the condition occurs. This is a **sentinel error**. Sentinel errors are usually package-level variables whose names start with `Err`. Each call to `errors.New` creates a distinct value, even when the text is identical.

```go
package main

import (
	"errors"
	"fmt"
)

var ErrDivideByZero = errors.New("division by zero")

func divide(a, b int) (int, error) {
	if b == 0 {
		return 0, ErrDivideByZero
	}
	return a / b, nil
}

func main() {
	result, err := divide(10, 0)
	if err == ErrDivideByZero {
		fmt.Println("Use a nonzero divisor.")
		return
	}
	if err != nil {
		fmt.Println(err)
		return
	}
	fmt.Println("Result:", result)
}
```

Here, `divide` returns `ErrDivideByZero` directly, so `==` matches that value. If the error is wrapped, use `errors.Is(err, ErrDivideByZero)` to find the sentinel in the returned error.

### A custom error for structured details

When a caller needs details such as an invalid value, a filename, or a status code, keep those details in struct fields. Implement `Error() string` to define how the error appears as text.

```go
package main

import "fmt"

type InputError struct {
	Value   int
	Message string
}

func (e InputError) Error() string {
	return fmt.Sprintf("invalid input %d: %s", e.Value, e.Message)
}

func checkNonNegative(n int) (int, error) {
	if n < 0 {
		return 0, InputError{
			Value:   n,
			Message: "number must be non-negative",
		}
	}
	return n, nil
}

func main() {
	_, err := checkNonNegative(-5)
	if err == nil {
		return
	}

	fmt.Println(err)
	if inputErr, ok := err.(InputError); ok {
		fmt.Println("Rejected value:", inputErr.Value)
	}
}
```

The `Error()` method formats a readable message. When the error is directly an `InputError`, use `err.(InputError)` and check `ok` to read the `Value` field for programmatic decisions.

### Choosing an error representation

| What the caller needs | Use |
| --- | --- |
| A message to log or display | `errors.New` for fixed text or `fmt.Errorf` for formatted text |
| A way to recognize a specific recurring condition | A sentinel error |
| Structured details to use in code | A custom type that implements `error` |

## Wrapping and inspecting errors

When you return an error to a higher layer, add the name of the operation that failed. For example, a file-opening error can include the filename and say that reading the configuration failed. In `fmt.Errorf("read config %q: %w", path, err)`, `%w` includes the underlying error's message and preserves the error itself for the caller to inspect.

### Accessing and matching underlying errors

| Tool | Purpose |
| --- | --- |
| `errors.Unwrap(err)` | Goes one layer down and returns the immediate underlying error. |
| `errors.Is(err, target)` | Checks the error and its underlying errors for a specific value such as a sentinel. |
| `errors.As(err, &target)` | Finds the first error compatible with the target type and assigns it to `target`. |

Below, the error from `os.ReadFile` is wrapped with the operation name. `Unwrap` returns the immediate file error. `Is` recognizes the missing-file condition and `As` exposes details such as the path from `*fs.PathError`.

```go
package main

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
)

func readConfig(path string) ([]byte, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read config %q: %w", path, err)
	}
	return data, nil
}

func main() {
	data, err := readConfig("config.json")
	if err == nil {
		fmt.Printf("Read %d bytes\n", len(data))
		return
	}

	fmt.Println(err)
	fmt.Println("Underlying error:", errors.Unwrap(err))

	if errors.Is(err, fs.ErrNotExist) {
		fmt.Println("Configuration file is missing")
	}

	var pathErr *fs.PathError
	if errors.As(err, &pathErr) {
		fmt.Println("File:", pathErr.Path)
	}
}
```

With `==`, the comparison uses only the outer error value. Use `Is` to check a wrapped error. In the `As` call, passing the address of `pathErr` lets the function assign the matching error to it.

## Combining errors with `errors.Join`

Validation can collect independent failures so the user sees all the issues at once. `errors.Join` combines non-`nil` errors into one error and puts each message on a separate line. With an empty list or only `nil` errors, the result is `nil`.

```go
package main

import (
	"errors"
	"fmt"
)

var (
	ErrUsernameRequired = errors.New("username is required")
	ErrPasswordTooShort = errors.New("password is too short")
)

func validateSignup(username, password string) error {
	var issues []error
	if username == "" {
		issues = append(issues, ErrUsernameRequired)
	}
	if len(password) < 8 {
		issues = append(issues, ErrPasswordTooShort)
	}
	return errors.Join(issues...)
}

func main() {
	if err := validateSignup("", "123"); err != nil {
		fmt.Println(err)
		fmt.Println("Missing username:", errors.Is(err, ErrUsernameRequired))
	}
}
```

You can still inspect the combined error with `errors.Is` and `errors.As`. `errors.Unwrap` only calls the `Unwrap() error` method. A joined error exposes its multiple underlying errors through `Unwrap() []error`.

## Panicking and recovering with `panic` and `recover`

A panic interrupts the normal execution of the current function. Go unwinds that goroutine's call stack, running each function's deferred calls in reverse order. If the panic reaches the top of the goroutine, the program exits and reports it.

### Runtime panics and `defer` order

In this example, accessing index zero of an empty slice causes a panic.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("First defer")
	defer fmt.Println("Second defer")

	fmt.Println("Start")
	numbers := []int{}
	fmt.Println(numbers[0])
}
```

After `Start`, the program prints `Second defer` and then `First defer`. The panic report includes an `index out of range` message and a stack trace. Use the function name, filename, and line number in the trace to locate the panic.

### Triggering a panic explicitly

The built-in `panic` accepts a value of any type. You can use it to report a violated precondition that makes further execution invalid. Here, startup depends on the database URL, and the code deliberately panics if it is empty.

```go
func requireDatabaseURL(url string) {
	if url == "" {
		panic("database URL is empty")
	}
}
```

### Recovering in the same goroutine

To stop a panic, call `recover()` directly inside a deferred function in the same goroutine. It returns the panic value in that case. During normal execution, or when called indirectly through a helper, it returns `nil`.

```go
package main

import "fmt"

func runJob(job func()) {
	defer func() {
		if value := recover(); value != nil {
			fmt.Println("Recovered from panic:", value)
		}
	}()

	job()
	fmt.Println("Job completed")
}

func main() {
	runJob(func() {
		panic("unexpected job state")
	})
	fmt.Println("Main continues")
}
```

Here, `runJob` reports the panic and returns to its caller. Execution resumes in `main` after the call to `runJob` and prints `Main continues`. The `Job completed` message prints only when `job()` returns normally.

### Choosing between `error` and `panic`

Return an `error` for expected failures such as invalid input, a file that cannot be opened, or a dropped connection, so the caller can decide how to respond. Reserve `panic` for situations where execution cannot validly continue, such as a violated program invariant. At the boundary of an independent request or job, `recover` can contain a panic in that goroutine so later work can continue.
