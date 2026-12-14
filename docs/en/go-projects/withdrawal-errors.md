---
title: Withdrawal validation and errors
---

## Constructing errors

### Including the input in the error { #dynamic-amount-error }

**How can the negative-amount error include the amount the caller passed in?**

Use `fmt.Errorf` with the amount as a formatting argument. For `-500`, the message is exactly `invalid amount: -500 is negative`. For `-2.5`, the same format keeps the fractional part. [Go documentation for fmt.Errorf](https://pkg.go.dev/fmt#Errorf)

### Reusing a fixed error value { #insufficient-funds-sentinel }

**How can the caller identify an insufficient-funds error after it has been wrapped?**

Create `ErrInsufficientFunds` once with `errors.New("insufficient funds")` and return that value each time. The caller can match it with `errors.Is(err, ErrInsufficientFunds)`, including when another function wraps it with `%w`. Each new call to `errors.New` creates a distinct value. [Go documentation for errors](https://pkg.go.dev/errors#Is)

## Validation and return values

### Choosing the validation order { #validation-order }

**Which error comes back if the requested amount is negative and also exceeds the balance?**

Check `amount < 0` first and return immediately. For example, `Withdraw(-1000, -500)` returns the negative-amount error because execution stops at the first guard.

### Interpreting a zero result { #zero-balance-result }

**How can the caller tell a successful withdrawal of the entire balance from a failed withdrawal?**

Check `err` before using the returned balance. For example, `Withdraw(100, 100)` returns `(0, nil)`, while `Withdraw(100, 101)` returns `(0, ErrInsufficientFunds)`.

## Implementation

```go
package main

import (
	"errors"
	"fmt"
)

var ErrInsufficientFunds = errors.New("insufficient funds")

func Withdraw(balance, amount float64) (float64, error) {
	if amount < 0 {
		return 0, fmt.Errorf("invalid amount: %v is negative", amount)
	}
	if amount > balance {
		return 0, ErrInsufficientFunds
	}
	return balance - amount, nil
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/errors/withdrawal-errors)
