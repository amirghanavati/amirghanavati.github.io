---
title: تبدیل پنیک به خطا با SafeExecutor
---

## بازیابی از پنیک

### فراخوانی مستقیم recover { #direct-recover }

**`SafeExecutor` باید `recover()` را کجا صدا بزند؟**

پیش از اجرای `task()` یک تابع را با `defer` ثبت کن. `recover()` را مستقیم داخل همان تابع صدا بزن تا هنگام باز شدن پشته بتواند پنیک را بگیرد. پس از بازیابی، `SafeExecutor` به فراخواننده برمی‌گردد. [مشخصات Go دربارهٔ پنیک](https://go.dev/ref/spec#Handling_panics)

### گرفتن پنیک در گوروتین worker { #goroutine-boundary }

**اگر کار در یک گوروتین تازه اجرا شود، گارد را کجا می‌گذاری؟**

`SafeExecutor` را داخل همان گوروتینی صدا بزن که کار را اجرا می‌کند. هر گوروتین پنیک خودش را مدیریت می‌کند. اگر worker نتیجه‌ای می‌فرستد، می‌تواند خطای برگشتی از فراخوانی `SafeExecutor` خودش را ارسال کند. [مشخصات Go دربارهٔ پنیک](https://go.dev/ref/spec#Handling_panics)

## برگرداندن خطا

### مقداردهی به خروجی نام‌دار { #named-error-result }

**تابعِ ثبت‌شده با `defer` چطور خطا را به فراخواننده می‌رساند؟**

در امضای تابع، اسم خروجی `err` است. تابعِ ثبت‌شده با `defer` بعد از گرفتن پنیک، همین متغیر خروجی را مقداردهی می‌کند. اگر `task()` عادی تمام شود، `recover()` مقدار `nil` می‌دهد و خروجی تابع هم `nil` است. [مشخصات defer در Go](https://go.dev/ref/spec#Defer_statements)

### قالب‌بندی مقدار پنیک { #formatting-panic-values }

**گارد چطور رشته یا عدد دریافتی از `panic` را به `error` تبدیل می‌کند؟**

روی مقدار بازیابی‌شدهٔ `r` از `fmt.Errorf("%v", r)` استفاده کن. مثلاً `panic("task failed")` خطایی با متن `task failed` می‌دهد و `panic(42)` خطایی با متن `42`. تابع از متن قالب‌بندی‌شده یک خطای تازه می‌سازد. [مستندات fmt.Errorf](https://pkg.go.dev/fmt#Errorf)

## پیاده‌سازی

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

[نسخهٔ انگلیسی در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/intermediate/errors/safe-executor)
