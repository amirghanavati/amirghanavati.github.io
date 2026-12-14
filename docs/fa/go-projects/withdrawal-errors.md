---
title: اعتبارسنجی برداشت و مدیریت خطا
---

## ساخت خطا

### آوردن مقدار ورودی در خطا { #dynamic-amount-error }

**چطور مبلغی را که فراخواننده وارد کرده در پیام خطای برداشت منفی می‌آوری؟**

مبلغ را به‌عنوان آرگومان قالب‌بندی به `fmt.Errorf` بده. برای `-500`، پیام دقیقاً `invalid amount: -500 is negative` می‌شود. برای `-2.5` هم همین قالب بخش اعشاری را حفظ می‌کند. [مستندات fmt.Errorf](https://pkg.go.dev/fmt#Errorf)

### استفادهٔ دوباره از یک خطای ثابت { #insufficient-funds-sentinel }

**فراخواننده چطور خطای موجودی ناکافی را حتی بعد از wrap شدن تشخیص می‌دهد؟**

`ErrInsufficientFunds` را یک‌بار با `errors.New("insufficient funds")` بساز و هر بار همان مقدار را برگردان. فراخواننده می‌تواند با `errors.Is(err, ErrInsufficientFunds)` آن را تشخیص بدهد، حتی اگر تابع دیگری خطا را با `%w` بسته‌بندی کند. هر فراخوانی تازهٔ `errors.New` مقدار متفاوتی می‌سازد. [مستندات errors در Go](https://pkg.go.dev/errors#Is)

## اعتبارسنجی و مقدارهای خروجی

### ترتیب اعتبارسنجی { #validation-order }

**اگر مبلغ درخواستی هم منفی باشد و هم از موجودی بیشتر باشد، کدام خطا برمی‌گردد؟**

اول شرط `amount < 0` را بررسی کن و همان‌جا برگرد. مثلاً `Withdraw(-1000, -500)` خطای مبلغ منفی می‌دهد، چون اجرا در همان شرط اول متوقف می‌شود.

### معنای خروجی صفر { #zero-balance-result }

**فراخواننده چطور برداشت موفقِ کل موجودی را از یک برداشت ناموفق تشخیص می‌دهد؟**

پیش از استفاده از موجودیِ برگردانده‌شده، `err` را بررسی کن. مثلاً `Withdraw(100, 100)` مقدار `(0, nil)` می‌دهد و `Withdraw(100, 101)` مقدار `(0, ErrInsufficientFunds)`.

## پیاده‌سازی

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

[نسخهٔ انگلیسی در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/intermediate/errors/withdrawal-errors)
