---
title: Testing
---

Tests describe how code should behave and help you catch unintended changes early. Go provides the standard `testing` package for writing tests and the `go test` command for running them.

## What you'll learn

- Understand the role of tests in larger projects and the **test-driven development (TDD)** cycle.
- Write **unit tests** with the `testing` package and follow Go's naming conventions for test files and functions.
- Check different cases for the same behavior with **subtests** and **table-driven tests**.
- Use `go test` flags to measure code coverage, detect data races, and manage cached test results.
- Use `testify` for readable assertions and other testing utilities.

## What an automated test checks

An automated test runs a scenario and checks the **actual behavior** against the **expected behavior**. For a division function, you might check that `divide(10, 0)` returns an error. The test passes if the observed behavior matches the expectation. Each run can repeat the same scenario and check the same expectation.

### Why write tests?

- **Find edge cases.** Decide how the function should handle inputs such as `nil`, a negative number, or a boundary value. Writing down the expectation can reveal ambiguity in the function's behavior.
- **Improve design.** If testing a simple rule requires a database or network connection, separating the rule from those dependencies can make the code more modular and the test more focused.
- **Debug and catch regressions.** A unit test checks a small piece of code in isolation. Rerunning the test after a change helps narrow down the source of a failure.
- **Document behavior with runnable examples.** A test shows how to call a function and what result to expect in a given scenario.

## Test-driven development (TDD)

In **test-driven development**, start each small change by capturing the expected behavior in a test. Writing the test from the caller's perspective helps you decide on the inputs, outputs, and how the code will be used before you implement it.

### The Red–Green–Refactor cycle

```mermaid
flowchart LR
    red["Red"] --> green["Green"]
    green --> refactor["Refactor"]
    refactor --> red
```

1. **Red.** Write a test for a new behavior. Run it and confirm that it fails because that behavior is missing. For example, test that the division function returns an error for a zero divisor.
2. **Green.** Make the smallest change that passes the test. In the division example, check for a zero divisor and return an error before calculating the result.
3. **Refactor.** Simplify the code while preserving its observable behavior, then run the tests again. Repeat the cycle for the next behavior.

Code coverage shows which parts of the code the tests executed. To assess test quality, check whether the tests exercise the important cases and verify the right outcome in each one.

## Unit test structure in Go

Put tests in files ending in `_test.go`. A test function has a signature like `func TestAdd(t *testing.T)` and returns no value. Its name starts with `Test`, and the part after `Test` cannot start with a lowercase letter. Use `t.Errorf` to report a failure and continue checking other outcomes. When later checks depend on a prerequisite, `t.Fatalf` stops the current test.

## Subtests and table-driven tests

### Grouping scenarios with `t.Run`

When a function has several cases, use `t.Run(name, fn)` to run each scenario as a named subtest under one parent test. Each subtest function gets its own `*testing.T`. A failing subtest marks the parent test as failed, and subsequent subtests still run.

For this example, put the `Add` function in `add.go` in a Go module directory.

```go
package add

func Add(a, b int) int {
	return a + b
}
```

In the same directory, create `add_test.go` to test addition with positive and negative inputs.

```go
package add

import "testing"

func TestAdd(t *testing.T) {
	t.Run("positive", func(t *testing.T) {
		got, want := Add(2, 3), 5
		if got != want {
			t.Errorf("Add(2, 3) = %d, want %d", got, want)
		}
	})

	t.Run("negative", func(t *testing.T) {
		got, want := Add(-1, -2), -3
		if got != want {
			t.Errorf("Add(-1, -2) = %d, want %d", got, want)
		}
	})
}
```

Run `go test -v` to see each scenario by its full name, such as `TestAdd/positive`. If `Add` mistakenly multiplies its inputs, both subtests fail. The positive case, for example, reports that it got `6` and wanted `5`.

### Separating test data from the check

In a table-driven test, each row of a slice describes the scenario, inputs, and expected result. The loop runs one subtest per row and applies the same check to every case. Replace the contents of `add_test.go` with this version.

```go
package add

import "testing"

func TestAdd(t *testing.T) {
	tests := []struct {
		name string
		a, b int
		want int
	}{
		{name: "positive", a: 2, b: 2, want: 4},
		{name: "negative", a: -1, b: -5, want: -6},
		{name: "mixed", a: 5, b: -3, want: 2},
		{name: "zeros", a: 0, b: 0, want: 0},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := Add(tc.a, tc.b)
			if got != tc.want {
				t.Errorf("Add(%d, %d) = %d, want %d", tc.a, tc.b, got, tc.want)
			}
		})
	}
}
```

To add a case, add a row to `tests`. If `Add` mistakenly multiplies, `negative` and `mixed` fail. The `positive` and `zeros` cases pass because addition and multiplication give the same result for those inputs. The `Add(2, 3)` case from the first example catches the mistake with positive inputs too.

## Running tests with `go test`

`go test` compiles each package's source along with its `_test.go` files and runs the tests. In the default output, `ok` marks a passing package and `FAIL` marks a failing one. The output also includes the details of failures.

### Selecting packages and using the cache

| Command | Packages tested | Test result cache |
| --- | --- | --- |
| `go test` | The package in the current directory | Disabled |
| `go test .` | The current package, specified explicitly | Available |
| `go test ./...` | Packages in the current directory and its subdirectories | Available |
| `go test ./mypackage` | Only the `mypackage` package | Available |

Go ignores files whose names begin with `_` or `.`, even if they end in `_test.go`.

With an explicit package argument, Go can reuse a previous successful result. Reuse depends on the test binary, cacheable flags, and tracked inputs such as files read within the module or environment variables. A cached result shows `(cached)` in place of elapsed time. Use `-count=1` to rerun the selected tests, for example when they depend on data outside the program.

```bash
go test -count=1 ./...
```

### Common flags

| Command | Use |
| --- | --- |
| `go test -v ./...` | Shows test names and logs, including those from passing tests. |
| `go test -failfast ./...` | Stops the affected package from starting new tests after the first failure. Tests already running can finish. |
| `go test -race ./...` | Checks for data races on executed paths. The report identifies conflicting accesses and where the involved goroutines were created. |
| `go test -cover ./...` | Reports the percentage of statements executed in each package. |
| `go test -json ./...` | Streams test events as JSON lines for tools such as CI. |
| `go test -c -o add.test .` | Builds the current package's test binary as `add.test` for you to run separately. |

`go help test` describes how to run tests, and `go help testflag` lists the test flags.

### Static analysis with `go vet`

`go vet` finds suspicious code, such as invalid `Printf` formatting, copied locks, and malformed struct tags. Before running a test binary, `go test` runs a subset of the `vet` checks. Use `-vet=all` to enable all default checks or `-vet=off` to disable the checks before testing.

In the example below, `fmt.Printf` accepts the `string` argument and the program compiles. Running `go vet main.go` flags a mismatch because `%d` expects an integer and `name` is a string.

```go
package main

import "fmt"

func main() {
	name := "Ali"
	fmt.Printf("Hello %d\n", name)
}
```

Use `%s` to print `name`.

## Checking test results with `testify`

The `testify` library works with the standard `testing` package and provides functions for common checks. For example, the equality check in the `Add` test can be written as `assert.Equal(t, 5, Add(2, 3))`. From the module directory, add the dependency.

```bash
go get github.com/stretchr/testify
```

After adding the test file and its imports, run `go mod tidy` to record the module's dependencies. `testify` also provides `mock` for simulating dependencies. This section covers `assert` and `require`.

### Choosing between `assert` and `require`

| Package | Behavior on failure | Use |
| --- | --- | --- |
| `assert` | Marks the test as failed and continues execution. | Independent checks, such as comparing the sum and average |
| `require` | Stops the current test or subtest. | A prerequisite, such as checking that an operation succeeded before using its result |

Common functions in both packages take `t` first and accept an optional message at the end. In `Equal`, the expected value comes before the actual value. Type matters too. For example, `Equal` treats `int(123)` and `int64(123)` as unequal.

| Check | Use | Example |
| --- | --- | --- |
| `Equal` and `NotEqual` | Check whether two values are equal or unequal | `assert.Equal(t, 60, sum)` |
| `Nil` and `NotNil` | Check for a nil or non-nil value, such as a pointer | `require.NotNil(t, user)` |
| `Error` and `NoError` | Check whether an error occurred | `require.NoError(t, err)` |
| `Contains` | Check for a substring or an element in a collection | `assert.Contains(t, "Hello World", "World")` |
| `ElementsMatch` | Compare elements in any order, including their counts | `assert.ElementsMatch(t, []int{1, 2}, []int{2, 1})` |

### Testing a sum and an average

Put this function in `stats.go`. It returns an error for empty input and a sum and fractional average for valid input.

```go
package stats

import "errors"

func CalculateStats(values []int) (int, float64, error) {
	if len(values) == 0 {
		return 0, 0, errors.New("empty input")
	}

	sum := 0
	for _, value := range values {
		sum += value
	}
	return sum, float64(sum) / float64(len(values)), nil
}
```

Test both cases in `stats_test.go`. For valid input, first check that the calculation succeeded. For empty input, `require.Error` makes sure the subtest reaches `err.Error()` only when an error exists.

```go
package stats

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCalculateStats(t *testing.T) {
	t.Run("valid input", func(t *testing.T) {
		sum, avg, err := CalculateStats([]int{10, 20, 30})

		require.NoError(t, err)
		assert.Equal(t, 60, sum)
		assert.Equal(t, 20.0, avg)
	})

	t.Run("empty input", func(t *testing.T) {
		sum, avg, err := CalculateStats(nil)

		require.Error(t, err)
		assert.Contains(t, err.Error(), "empty input")
		assert.Zero(t, sum)
		assert.Zero(t, avg)
	})
}
```

Use `go test -v` to see the result of each subtest. The sum and average use separate `assert.Equal` checks so a single run can report both failures.
